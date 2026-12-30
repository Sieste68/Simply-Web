import { randomBytes } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { JETON_RYTHME } from '../src/bureau/convocation.regles';
import { configurerApplication } from '../src/configurer-application';
import { PrismaService } from '../src/prisma/prisma.service';
import { FauxSmtp } from './faux-smtp';

// Ces tests VIDENT des tables : base dédiée obligatoire, dont le nom finit par _test
const url = process.env.DATABASE_URL_TEST ?? '';

if (!url || !new URL(url).pathname.endsWith('_test')) {
  throw new Error(
    'DATABASE_URL_TEST doit désigner une base dont le nom finit par _test',
  );
}

describe('Convocation par e-mail (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let cookie: string;
  let smtp: FauxSmtp;
  let port: number;

  const http = () => request(app.getHttpServer());
  const appel = (
    methode: 'get' | 'post' | 'put' | 'delete',
    chemin: string,
    corps?: object,
  ) => http()[methode](chemin).set('Cookie', cookie).send(corps);
  const membre = async (corps: object, email?: string) => {
    const id = (
      await appel('post', '/membres', { Actif: true, ...corps }).expect(201)
    ).body.PK_UUID as string;

    if (email) {
      await appel('post', `/membres/${id}/contacts`, {
        Nature: 'Mail perso',
        Coordonnee: email,
        Principal: true,
      }).expect(201);
    }

    return id;
  };
  /** Envoi multipart, comme l'interface. */
  const envoyer = (
    id: string,
    champs: Record<string, string>,
    pieces: [string, Buffer][] = [],
  ) => {
    let requete = http()
      .post(`/bureau/${id}/convocation`)
      .set('Cookie', cookie);

    for (const [nom, valeur] of Object.entries(champs)) {
      requete = requete.field(nom, valeur);
    }

    for (const [nom, contenu] of pieces) {
      requete = requete.attach('pieces', contenu, nom);
    }

    return requete;
  };
  /** Attend la fin de l'envoi en arrière-plan. */
  const attendreFin = async (id: string) => {
    for (let i = 0; i < 100; i++) {
      const { body } = await appel(
        'get',
        `/bureau/${id}/convocation/etat`,
      ).expect(200);

      if (body.Etape !== 'envoi') {
        return body;
      }

      await new Promise((ok) => setTimeout(ok, 50));
    }

    throw new Error('Envoi jamais terminé');
  };

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    process.env.CLE_CHIFFREMENT = randomBytes(32).toString('base64');
    smtp = new FauxSmtp();
    port = await smtp.demarrer();
    const module = await Test.createTestingModule({ imports: [AppModule] })
      // Rythme accéléré : 20 ms entre deux messages, 100 ms après chaque lot de 2 ; une adresse par message
      .overrideProvider(JETON_RYTHME)
      .useValue({ pause: 20, lot: 2, pauseLot: 100, adresses: 1 })
      .compile();
    app = module.createNestApplication();
    configurerApplication(app);
    await app.init();
    prisma = app.get(PrismaService);
  });

  const vider = async () => {
    await prisma.xSessions.deleteMany();
    await prisma.xTentatives.deleteMany();
    await prisma.xUtilisateurs.deleteMany();
    await prisma.destinataires.deleteMany();
    await prisma.messages.deleteMany();
    await prisma.cA_Membres.deleteMany();
    await prisma.cA.deleteMany();
    await prisma.contacts.deleteMany();
    await prisma.adresses.deleteMany();
    // Les membres se référencent entre eux : liens retirés avant la suppression
    await prisma.membres.updateMany({
      data: { Regroupement: null, Famille: null },
    });
    await prisma.membres.deleteMany();
    await prisma.xData.deleteMany();
  };

  beforeEach(async () => {
    await vider();
    smtp.messages.length = 0;
    smtp.refuserAuth = false;
    await http()
      .post('/premier-utilisateur')
      .send({
        Initiales: 'JD',
        Nom: 'Dupont',
        Prenom: 'Jean',
        Email: 'jd@exemple.fr',
        MotDePasse: 'Secret-2026!x',
        Confirmation: 'Secret-2026!x',
        ConditionsAcceptees: true,
      })
      .expect(201);
    const reponse = await http()
      .post('/connexion')
      .send({ Initiales: 'JD', MotDePasse: 'Secret-2026!x' })
      .expect(200);
    cookie = reponse.headers['set-cookie'][0].split(';')[0];
  });

  afterAll(async () => {
    if (prisma) await vider();
    await app?.close();
    await smtp?.arreter();
  });

  const reglerMessagerie = () =>
    appel('put', '/parametres/messagerie', {
      Hote: '127.0.0.1',
      Port: port,
      Utilisateur: 'asso',
      MotDePasse: 'mdp-smtp',
      Expediteur: 'club@exemple.fr',
      NomExpediteur: 'Club Test',
    }).expect(200);

  /** Adresse de l'association : destinataire « À » de chaque message groupé. */
  const reglerAssociation = (Email = 'club@exemple.fr') =>
    appel('put', '/parametres/association', {
      Nom: 'Club Test',
      Adresse1: '',
      Adresse2: '',
      CP: '',
      Ville: '',
      Email,
      SIRET: '',
      APE: '',
    }).expect(200);

  /**
   * Mandat avec une présidente (adresse propre) et un trésorier sans adresse ;
   * membres : un enfant qui emprunte l'adresse de sa mère, un inactif, un prospect, un ancien.
   */
  const preparer = async () => {
    const anne = await membre(
      { Nom: 'Martin', Prenom: 'Anne', Civilite: false },
      'anne@exemple.fr',
    );
    const luc = await membre({ Nom: 'Durand', Prenom: 'Luc' });
    const leo = await membre({
      Nom: 'Martin',
      Prenom: 'Léo',
      Regroupement: anne,
    });
    const ines = await membre(
      { Nom: 'Petit', Prenom: 'Inès', Actif: false },
      'ines@exemple.fr',
    );
    await membre(
      { Nom: 'Prospect', Prenom: 'Paul', EstUnProspect: true },
      'paul@exemple.fr',
    );
    await membre(
      { Nom: 'Ancien', Prenom: 'Alain', DateSortie: '2020-01-01' },
      'alain@exemple.fr',
    );
    const mandat = (
      await appel('post', '/bureau', { DateDebut: '2026-01-01' }).expect(201)
    ).body.PK_UUID as string;
    await appel('post', `/bureau/${mandat}/personnes`, {
      MembreUUID: anne,
      Fonction: 'Président',
    }).expect(201);
    await appel('post', `/bureau/${mandat}/personnes`, {
      MembreUUID: luc,
      Fonction: 'Trésorier',
    }).expect(201);
    return { mandat, anne, luc, leo, ines };
  };

  it('exige une connexion', async () => {
    await http().get('/bureau/x/convocation?population=bureau').expect(401);
    await http().post('/bureau/x/convocation').expect(401);
  });

  it('donne les personnes à convoquer selon la population', async () => {
    const { mandat, anne, luc, leo, ines } = await preparer();
    const bureau = (
      await appel(
        'get',
        `/bureau/${mandat}/convocation?population=bureau`,
      ).expect(200)
    ).body;
    expect(bureau).toMatchObject({
      MessagerieReglee: false,
      Messages: 1,
      Signature: expect.stringMatching(/^Cordialement,/),
      Historique: [],
      Etat: { Etape: 'aucun' },
    });
    expect(bureau.Convoques).toEqual([
      {
        MembreUUID: anne,
        Nom: 'MARTIN Anne',
        Fonction: 'Présidente',
        Email: 'anne@exemple.fr',
        EmailDe: null,
      },
      {
        MembreUUID: luc,
        Nom: 'DURAND Luc',
        Fonction: 'Trésorier',
        Email: '',
        EmailDe: null,
      },
    ]);

    const assemblee = (
      await appel(
        'get',
        `/bureau/${mandat}/convocation?population=assemblee`,
      ).expect(200)
    ).body;
    // Ni prospect, ni ancien, ni inactif ; Léo prend l'adresse de sa mère : un seul message pour eux deux
    expect(
      assemblee.Convoques.map((c: { MembreUUID: string }) => c.MembreUUID),
    ).toEqual([luc, anne, leo]);
    expect(assemblee.Convoques[2]).toMatchObject({
      Email: 'anne@exemple.fr',
      EmailDe: 'MARTIN Anne',
      Fonction: '',
    });
    expect(assemblee.Messages).toBe(1);

    const avecInactifs = (
      await appel(
        'get',
        `/bureau/${mandat}/convocation?population=assemblee&inactifs=oui`,
      ).expect(200)
    ).body;
    expect(
      avecInactifs.Convoques.map((c: { MembreUUID: string }) => c.MembreUUID),
    ).toContain(ines);
    expect(avecInactifs.Messages).toBe(2);

    await appel('get', `/bureau/${mandat}/convocation?population=tous`).expect(
      400,
    );
    await appel(
      'get',
      `/bureau/${'0'.repeat(32)}/convocation?population=bureau`,
    ).expect(404);
  });

  it('envoie un message par adresse, avec les pièces jointes, et garde la trace', async () => {
    const { mandat, anne, leo, ines } = await preparer();
    const champs = {
      Population: 'assemblee',
      Inactifs: 'oui',
      Objet: 'Convocation à l’assemblée générale',
      Texte: 'Bonjour,\n\nVous êtes convoqués.',
    };
    // Messagerie non réglée : rien ne part
    await envoyer(mandat, champs).expect(409);
    await reglerMessagerie();
    await reglerAssociation();

    const lance = await envoyer(mandat, champs, [
      ['ordre du jour.pdf', Buffer.from('%PDF-1.4 essai')],
      ['pouvoir.txt', Buffer.from('Pouvoir')],
    ]).expect(202);
    expect(lance.body).toMatchObject({
      Etape: 'envoi',
      Total: 2,
      MandatUUID: mandat,
    });
    // Un seul envoi à la fois
    await envoyer(mandat, champs).expect(409);

    expect(await attendreFin(mandat)).toMatchObject({
      Etape: 'termine',
      Fait: 2,
      Reussis: 2,
      Echecs: [],
    });
    // Chaque message part à l'association, les personnes en copie cachée (une adresse par message pour l'essai)
    expect(smtp.messages.map((m) => m.destinataires)).toEqual([
      ['club@exemple.fr', 'anne@exemple.fr'],
      ['club@exemple.fr', 'ines@exemple.fr'],
    ]);
    expect(smtp.messages[0].contenu).not.toMatch(/^(cc|bcc):/im);
    expect(smtp.messages[0].contenu).not.toContain('anne@exemple.fr');
    expect(smtp.messages[0].contenu).toContain('ordre du jour.pdf');
    expect(smtp.messages[0].contenu).toContain('pouvoir.txt');

    const { body } = await appel(
      'get',
      `/bureau/${mandat}/convocation?population=bureau`,
    ).expect(200);
    expect(body.Historique).toEqual([
      expect.objectContaining({
        Objet: champs.Objet,
        PiecesJointes: 2,
        Envoyes: 3,
        Echecs: 0,
      }),
    ]);
    const destinataires = await prisma.destinataires.findMany({
      select: { MembreUUID: true, Adresse: true, onError: true },
    });
    expect(destinataires).toHaveLength(3);
    expect(destinataires).toEqual(
      expect.arrayContaining([
        { MembreUUID: anne, Adresse: 'anne@exemple.fr', onError: false },
        { MembreUUID: leo, Adresse: 'anne@exemple.fr', onError: false },
        { MembreUUID: ines, Adresse: 'ines@exemple.fr', onError: false },
      ]),
    );

    // Personnes choisies : seules celles-là
    smtp.messages.length = 0;
    await envoyer(mandat, {
      ...champs,
      Membres: JSON.stringify([ines]),
    }).expect(202);
    await attendreFin(mandat);
    expect(smtp.messages.map((m) => m.destinataires)).toEqual([
      ['club@exemple.fr', 'ines@exemple.fr'],
    ]);
    await envoyer(mandat, { ...champs, Membres: 'pas une liste' }).expect(400);
    // Personne retenue sans adresse
    const { luc } = {
      luc: (await prisma.membres.findFirst({ where: { Nom: 'DURAND' } }))!
        .PK_UUID,
    };
    await envoyer(mandat, { ...champs, Membres: JSON.stringify([luc]) }).expect(
      400,
    );

    // Le mandat supprimé emporte la trace de ses convocations
    await prisma.cA_Membres.deleteMany();
    await appel('delete', `/bureau/${mandat}`).expect(204);
    expect(await prisma.messages.count()).toBe(0);
    expect(await prisma.destinataires.count()).toBe(0);
  });

  it("s'arrête après trois échecs de suite, ou à la demande", async () => {
    const { mandat } = await preparer();
    for (const n of [1, 2, 3, 4]) {
      await membre({ Nom: `Membre${n}` }, `m${n}@exemple.fr`);
    }
    await reglerMessagerie();
    await reglerAssociation();
    const champs = { Population: 'assemblee', Objet: 'AG', Texte: 'Venez' };

    smtp.refuserAuth = true;
    await envoyer(mandat, champs).expect(202);
    const interrompu = await attendreFin(mandat);
    expect(interrompu).toMatchObject({
      Etape: 'interrompu',
      Total: 5,
      Fait: 3,
      Reussis: 0,
    });
    expect(interrompu.Echecs).toHaveLength(3);
    expect(interrompu.Echecs[0].Message).not.toContain('Détail technique');
    // Trois messages refusés, dont celui de l'adresse partagée par Anne et Léo : quatre personnes
    expect(await prisma.destinataires.count({ where: { onError: true } })).toBe(
      4,
    );

    smtp.refuserAuth = false;
    await envoyer(mandat, champs).expect(202);
    await appel('post', `/bureau/${mandat}/convocation/arret`).expect(200);
    const arrete = await attendreFin(mandat);
    expect(arrete.Etape).toBe('arrete');
    expect(arrete.Fait).toBeLessThan(5);
  });

  it('refuse des pièces jointes trop lourdes', async () => {
    const { mandat } = await preparer();
    await reglerMessagerie();
    await reglerAssociation();
    const champs = { Population: 'bureau', Objet: 'Réunion', Texte: 'Venez' };
    const six = Buffer.alloc(6 * 1024 * 1024);
    await envoyer(mandat, champs, [
      ['a.pdf', six],
      ['b.pdf', six],
    ]).expect(413);
    expect(smtp.messages).toHaveLength(0);
  });
});
