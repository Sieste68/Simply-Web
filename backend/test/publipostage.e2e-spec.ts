import { randomBytes } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configurerApplication } from '../src/configurer-application';
import { JETON_RYTHME } from '../src/messagerie/envoi-serie.regles';
import { PrismaService } from '../src/prisma/prisma.service';
import { FauxSmtp } from './faux-smtp';

// Ces tests VIDENT des tables : base dédiée obligatoire, dont le nom finit par _test
const url = process.env.DATABASE_URL_TEST ?? '';

if (!url || !new URL(url).pathname.endsWith('_test')) {
  throw new Error(
    'DATABASE_URL_TEST doit désigner une base dont le nom finit par _test',
  );
}

describe('Publipostage (e2e)', () => {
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
  const envoyer = (
    champs: Record<string, string>,
    pieces: [string, Buffer][] = [],
  ) => {
    let requete = http().post('/publipostage').set('Cookie', cookie);
    for (const [nom, valeur] of Object.entries(champs)) {
      requete = requete.field(nom, valeur);
    }
    for (const [nom, contenu] of pieces) {
      requete = requete.attach('pieces', contenu, nom);
    }
    return requete;
  };
  const attendreFin = async () => {
    for (let i = 0; i < 100; i++) {
      const { body } = await appel('get', '/publipostage/etat').expect(200);
      if (body.Etape !== 'envoi') return body;
      await new Promise((ok) => setTimeout(ok, 50));
    }
    throw new Error('Envoi jamais terminé');
  };

  const vider = async () => {
    await prisma.xSessions.deleteMany();
    await prisma.xTentatives.deleteMany();
    await prisma.xUtilisateurs.deleteMany();
    await prisma.destinataires.deleteMany();
    await prisma.messages.deleteMany();
    await prisma.associations.deleteMany();
    await prisma.groupes.deleteMany();
    await prisma.cA_Membres.deleteMany();
    await prisma.cA.deleteMany();
    await prisma.contacts.deleteMany();
    await prisma.adresses.deleteMany();
    await prisma.membres.updateMany({
      data: { Regroupement: null, Famille: null },
    });
    await prisma.membres.deleteMany();
    await prisma.xData.deleteMany();
  };

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    process.env.CLE_CHIFFREMENT = randomBytes(32).toString('base64');
    smtp = new FauxSmtp();
    port = await smtp.demarrer();
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(JETON_RYTHME)
      .useValue({ pause: 20, lot: 2, pauseLot: 100 })
      .compile();
    app = module.createNestApplication();
    configurerApplication(app);
    await app.init();
    prisma = app.get(PrismaService);
  });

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

  it('exige une connexion', async () => {
    await http().get('/publipostage').expect(401);
    await http().post('/publipostage').expect(401);
  });

  it('envoie à la liste affichée (groupe, recherche), un message par adresse', async () => {
    const anne = await membre(
      { Nom: 'Martin', Prenom: 'Anne' },
      'anne@exemple.fr',
    );
    const leo = await membre({
      Nom: 'Martin',
      Prenom: 'Léo',
      Regroupement: anne,
    });
    const luc = await membre({ Nom: 'Durand', Prenom: 'Luc' });
    const ines = await membre(
      { Nom: 'Petit', Prenom: 'Inès' },
      'ines@exemple.fr',
    );
    await membre(
      { Nom: 'Ancien', Prenom: 'Alain', DateSortie: '2020-01-01' },
      'alain@exemple.fr',
    );
    const groupe = (
      await appel('post', '/groupes', { Nom: 'Chorale' }).expect(201)
    ).body.PK_UUID as string;
    await appel('post', `/groupes/${groupe}/membres`, {
      Membres: [anne, leo, luc],
    }).expect(200);

    const { body: prep } = await appel(
      'get',
      `/publipostage?filtre=membres&groupe=${groupe}`,
    ).expect(200);
    expect(prep).toMatchObject({
      MessagerieReglee: false,
      TexteInformation: '',
      Messages: 1,
      Historique: [],
      Etat: { Etape: 'aucun' },
    });
    expect(prep.Destinataires).toEqual([
      { MembreUUID: luc, Nom: 'DURAND Luc', Email: '', EmailDe: null },
      {
        MembreUUID: anne,
        Nom: 'MARTIN Anne',
        Email: 'anne@exemple.fr',
        EmailDe: null,
      },
      {
        MembreUUID: leo,
        Nom: 'MARTIN Léo',
        Email: 'anne@exemple.fr',
        EmailDe: 'MARTIN Anne',
      },
    ]);

    const champs = {
      filtre: 'membres',
      Objet: 'Répétition',
      Texte: 'Bonjour,\nRépétition jeudi.',
    };
    await envoyer(champs).expect(409);
    await reglerMessagerie();
    await envoyer({ ...champs, groupe: 'pas-un-id' }).expect(400);

    const lance = await envoyer({ ...champs, groupe }, [
      ['partition.pdf', Buffer.from('%PDF-1.4 essai')],
    ]).expect(202);
    expect(lance.body).toMatchObject({
      Etape: 'envoi',
      Nature: 'publipostage',
      Total: 1,
    });
    // Un seul envoi à la fois, convocation comprise
    await envoyer(champs).expect(409);
    expect(await attendreFin()).toMatchObject({
      Etape: 'termine',
      Reussis: 1,
    });
    expect(smtp.messages.map((m) => m.destinataires)).toEqual([
      ['anne@exemple.fr'],
    ]);
    expect(smtp.messages[0].contenu).toContain('partition.pdf');

    // Liste entière (anciens exclus par le filtre), membres choisis
    smtp.messages.length = 0;
    await envoyer({
      ...champs,
      Membres: JSON.stringify([ines, luc]),
    }).expect(202);
    await attendreFin();
    expect(smtp.messages.map((m) => m.destinataires)).toEqual([
      ['ines@exemple.fr'],
    ]);
    await envoyer({ ...champs, recherche: 'durand' }).expect(400);

    const { body } = await appel('get', '/publipostage').expect(200);
    expect(body.Historique).toHaveLength(2);
    expect(body.Signature).toMatch(/^Cordialement,/);
    // Même seconde : ordre non garanti entre les deux
    const premier = body.Historique.find(
      (m: { PiecesJointes: number }) => m.PiecesJointes === 1,
    );
    expect(premier).toMatchObject({
      Objet: 'Répétition',
      PiecesJointes: 1,
      Envoye: true,
      Envoyes: 2,
      Echecs: 0,
    });
    const { body: detail } = await appel(
      'get',
      `/publipostage/${premier.PK_UUID}`,
    ).expect(200);
    expect(detail).toMatchObject({
      Texte: 'Bonjour,\nRépétition jeudi.',
      Destinataires: [
        { Nom: 'MARTIN Anne', Adresse: 'anne@exemple.fr', Echec: false },
        { Nom: 'MARTIN Léo', Adresse: 'anne@exemple.fr', Echec: false },
      ],
    });
    // Les messages d'un mandat ou d'une facture ne sont pas du publipostage
    const mandat = await prisma.messages.findFirstOrThrow();
    await prisma.messages.update({
      where: { PK_UUID: mandat.PK_UUID },
      data: { RefUUID: 'A'.repeat(32) },
    });
    await appel('get', `/publipostage/${mandat.PK_UUID}`).expect(404);
  });

  it('propose la lettre type « Information générale », signée', async () => {
    await appel('put', '/parametres/lettres-types', {
      MailFacture: '',
      MailDevis: '',
      MailRecu: '',
      ConditionsSpecifiques: '',
      MailInformation: 'Bonjour,\n\nAssemblée générale le 12 mars.',
    }).expect(200);
    await appel('put', '/parametres/messagerie', {
      Hote: '127.0.0.1',
      Port: port,
      Utilisateur: 'asso',
      MotDePasse: 'mdp-smtp',
      Expediteur: 'club@exemple.fr',
      NomExpediteur: 'Club Test',
      Signature: 'Le bureau',
    }).expect(200);
    const { body } = await appel('get', '/publipostage').expect(200);
    expect(body.TexteInformation).toBe(
      'Bonjour,\n\nAssemblée générale le 12 mars.\n\nLe bureau',
    );
  });

  it("une seule copie cachée à l'association pour toute la série", async () => {
    for (const n of [1, 2, 3]) {
      await membre({ Nom: `Membre${n}` }, `m${n}@exemple.fr`);
    }
    await reglerMessagerie();
    const prepa = (await appel('get', '/publipostage').expect(200)).body;
    expect(prepa).toMatchObject({
      CopieAssociation: false,
      EmailAssociation: '',
    });
    // Copie demandée sans adresse de l'association : refusée avant tout envoi
    await envoyer({
      Objet: 'Info',
      Texte: 'Texte',
      CopieAssociation: 'oui',
    }).expect(400);
    expect(smtp.messages).toHaveLength(0);
    await appel('put', '/parametres/association', {
      Nom: 'Club Test',
      Adresse1: '',
      Adresse2: '',
      CP: '',
      Ville: '',
      Email: 'club@exemple.fr',
      SIRET: '',
      APE: '',
    }).expect(200);
    await envoyer({
      Objet: 'Info',
      Texte: 'Texte',
      CopieAssociation: 'oui',
    }).expect(202);
    expect(await attendreFin()).toMatchObject({ Etape: 'termine', Reussis: 3 });
    const destinataires = smtp.messages.map((m) => m.destinataires);
    expect(destinataires).toHaveLength(3);
    expect(
      destinataires.flat().filter((d) => d === 'club@exemple.fr'),
    ).toHaveLength(1);
    expect(destinataires[0]).toContain('club@exemple.fr');
    // Cachée : jamais dans les en-têtes
    expect(smtp.messages[0].contenu).not.toMatch(/^(cc|bcc):/im);
  });

  it("s'arrête à la demande", async () => {
    for (const n of [1, 2, 3, 4, 5]) {
      await membre({ Nom: `Membre${n}` }, `m${n}@exemple.fr`);
    }
    await reglerMessagerie();
    await envoyer({ Objet: 'Info', Texte: 'Texte' }).expect(202);
    await appel('post', '/publipostage/arret').expect(200);
    const arrete = await attendreFin();
    expect(arrete.Etape).toBe('arrete');
    expect(arrete.Fait).toBeLessThan(5);
  });
});
