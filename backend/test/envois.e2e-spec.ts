import { randomBytes } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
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

describe('Envois et sceaux (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let cookie: string;
  let dossier: string;
  let smtp: FauxSmtp;
  let port: number;

  const http = () => request(app.getHttpServer());
  const appel = (
    methode: 'get' | 'post' | 'put' | 'patch' | 'delete',
    chemin: string,
    corps?: object,
  ) => http()[methode](chemin).set('Cookie', cookie).send(corps);
  const membre = async (corps: object) =>
    (await appel('post', '/membres', { Actif: true, ...corps }).expect(201))
      .body.PK_UUID as string;
  const ligne = (corps: object = {}) => ({
    MotifTVA: '',
    CodeActivite: 'YOGA',
    Description: 'Yoga',
    Quantite: 3,
    MontantHT: 33.33,
    TauxTVA: 20,
    ...corps,
  });
  const LIVRE = ligne({
    CodeActivite: '',
    Description: 'Recueil',
    Quantite: 7,
    MontantHT: 12.95,
    TauxTVA: 5.5,
  });
  const saisie = (corps: object = {}) => ({
    ValidTo: '2099-12-31',
    Lignes: [ligne(), LIVRE],
    Remise: 7.5,
    RemiseCalculee: 0,
    Remarque: '',
    ...corps,
  });
  const creer = async (genre: 'factures' | 'devis', MembreUUID: string) => {
    const { ValidTo, ...commun } = saisie();
    return (
      await appel('post', `/${genre}`, {
        MembreUUID,
        ...commun,
        ...(genre === 'devis' ? { ValidTo } : { Type: 380 }),
      }).expect(201)
    ).body.PK_UUID as string;
  };

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    dossier = await mkdtemp(join(tmpdir(), 'envois-'));
    process.env.DOSSIER_FICHIERS = dossier;
    process.env.CLE_CHIFFREMENT = randomBytes(32).toString('base64');
    smtp = new FauxSmtp();
    port = await smtp.demarrer();
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    configurerApplication(app);
    await app.init();
    prisma = app.get(PrismaService);
  });

  const vider = async () => {
    await prisma.xSessions.deleteMany();
    await prisma.xTentatives.deleteMany();
    await prisma.xUtilisateurs.deleteMany();
    await prisma.caisse.deleteMany();
    await prisma.reglements.deleteMany();
    await prisma.lignesFacture.deleteMany();
    await prisma.factures.updateMany({ data: { FactureOrigineUUID: null } });
    await prisma.factures.deleteMany();
    await prisma.lignesDevis.deleteMany();
    await prisma.devis.deleteMany();
    await prisma.documents.deleteMany();
    await prisma.destinataires.deleteMany();
    await prisma.messages.deleteMany();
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
        MotDePasse: 'secret',
        Confirmation: 'secret',
      })
      .expect(201);
    const reponse = await http()
      .post('/connexion')
      .send({ Initiales: 'JD', MotDePasse: 'secret' })
      .expect(200);
    cookie = reponse.headers['set-cookie'][0].split(';')[0];
  });

  afterAll(async () => {
    // Les autres fichiers de tests ne vident pas ces tables
    if (prisma) await vider();
    await app?.close();
    await smtp?.arreter();
    if (dossier) await rm(dossier, { recursive: true });
  });

  const AN = new Date().getFullYear();
  /** Association en règle et client avec adresse. */
  const preparer = async () => {
    await appel('put', '/parametres/association', {
      Nom: 'Club Test',
      Adresse1: '1 rue du Test',
      Adresse2: '',
      CP: '67000',
      Ville: 'Strasbourg',
      Email: 'club@exemple.fr',
      SIRET: '73282932000074',
      APE: '',
    }).expect(200);
    const id = await membre({ Nom: 'Éloi', Prenom: 'Marc' });
    await appel('post', `/membres/${id}/adresses`, {
      Adresse1: '2 rue Haute',
      Adresse2: '',
      CP: '67000',
      Ville: 'Strasbourg',
      Pays: 'France',
    }).expect(201);
    return id;
  };
  /** Document émis, prêt à envoyer. */
  const emettre = async (genre: 'factures' | 'devis', client: string) => {
    const id = await creer(genre, client);
    await appel('post', `/${genre}/${id}/emission`, {
      TTC: 199.45,
      ...(genre === 'factures' && { SansEmail: true }),
    }).expect(200);
    return id;
  };
  const reglerMessagerie = () =>
    appel('put', '/parametres/messagerie', {
      Hote: '127.0.0.1',
      Port: port,
      Utilisateur: 'asso',
      MotDePasse: 'mdp-smtp',
      Expediteur: 'club@exemple.fr',
      NomExpediteur: 'Club Test',
    }).expect(200);
  const MESSAGE = {
    Destinataire: 'marc@exemple.fr',
    Objet: 'Votre document',
    Texte: 'Bonjour Marc Éloi',
  };

  it('exige une connexion', async () => {
    await http().get('/factures/sceaux').expect(401);
    await http().get('/factures/x/envoi').expect(401);
    await http().post('/devis/x/envoi').send(MESSAGE).expect(401);
  });

  it('propose un message selon le document et les lettres types', async () => {
    const marc = await preparer();
    const devis = await emettre('devis', marc);
    const facture = await emettre('factures', marc);
    const proposer = async (chemin: string) =>
      (await appel('get', `${chemin}/envoi`).expect(200)).body;
    expect(await proposer(`/devis/${devis}`)).toEqual({
      MessagerieReglee: false,
      Destinataire: '',
      Objet: `Devis D${AN}-00001 - Club Test`,
      Texte: `Bonjour,\n\nVeuillez trouver ci-joint le devis D${AN}-00001.\n\nCordialement,\nClub Test`,
      PieceJointe: `Devis D${AN}-00001.pdf`,
      Envois: [],
    });
    await appel('post', `/devis/${devis}/envoi`, MESSAGE).expect(503);
    expect(await prisma.messages.count()).toBe(0);

    await reglerMessagerie();
    await appel('put', '/parametres/lettres-types', {
      MailFacture: 'Votre facture est jointe.',
      MailDevis: '',
      ConditionsSpecifiques: '',
    }).expect(200);
    await appel('post', `/membres/${marc}/contacts`, {
      Nature: 'Mail perso',
      Coordonnee: 'marc@exemple.fr',
      Principal: true,
    }).expect(201);
    expect(await proposer(`/factures/${facture}`)).toMatchObject({
      MessagerieReglee: true,
      Destinataire: 'marc@exemple.fr',
      Objet: `Facture ${AN}-00001 - Club Test`,
      Texte: 'Votre facture est jointe.',
    });

    // La lettre type parle d'une facture : l'avoir a son propre texte
    const avoir = (
      await appel('post', `/factures/${facture}/avoir`, {
        Motif: 'Essai',
        ARembourser: 0,
        SansEmail: false,
      }).expect(201)
    ).body.PK_UUID;
    expect((await proposer(`/factures/${avoir}`)).Texte).toContain(
      `l'avoir ${AN}-00002`,
    );
  });

  it('envoie le PDF enregistré et garde la trace de l’envoi', async () => {
    const marc = await preparer();
    await reglerMessagerie();

    for (const genre of ['factures', 'devis'] as const) {
      const chemin = `/${genre}/${await emettre(genre, marc)}`;
      const { body } = await appel('post', `${chemin}/envoi`, MESSAGE).expect(
        200,
      );
      expect(body).toEqual([
        expect.objectContaining({
          Destinataire: 'marc@exemple.fr',
          Objet: 'Votre document',
        }),
      ]);
      const recu = smtp.messages.at(-1)!;
      expect(recu.destinataires).toEqual(['marc@exemple.fr']);
      expect(recu.contenu).toContain('application/pdf');
      const pdf = await appel('get', `${chemin}/pdf`).expect(200);
      expect(recu.contenu.replace(/\s/g, '')).toContain(
        (pdf.body as Buffer).toString('base64'),
      );
      expect((await appel('get', `${chemin}/envoi`)).body.Envois).toHaveLength(
        1,
      );
    }

    // L'adresse et le texte disparaissent avec la fiche du client
    await appel('delete', `/membres/${marc}`).expect(204);
    expect(await prisma.destinataires.count()).toBe(0);
    expect((await prisma.messages.findMany()).map((m) => m.Texte)).toEqual([
      null,
      null,
    ]);
  });

  it('refuse un brouillon, une saisie incorrecte ou un client supprimé', async () => {
    const marc = await preparer();
    await reglerMessagerie();
    const brouillon = await creer('factures', marc);
    await appel('get', `/factures/${brouillon}/envoi`).expect(409);
    await appel('post', `/factures/${brouillon}/envoi`, MESSAGE).expect(409);
    await appel('delete', `/factures/${brouillon}`).expect(204);

    const chemin = `/devis/${await emettre('devis', marc)}/envoi`;
    for (const faux of [
      { Destinataire: 'marc' },
      { Destinataire: 'a@b.fr, c@d.fr' },
      { Objet: ' ' },
      { Objet: undefined },
      { Texte: '' },
    ]) {
      await appel('post', chemin, { ...MESSAGE, ...faux }).expect(400);
    }

    await appel('delete', `/membres/${marc}`).expect(204);
    await appel('post', chemin, MESSAGE).expect(409);
    expect(smtp.messages).toHaveLength(0);
  });

  it('serveur de messagerie en échec : erreur rendue, aucune trace', async () => {
    const chemin = `/devis/${await emettre('devis', await preparer())}/envoi`;
    await reglerMessagerie();
    smtp.refuserAuth = true;
    const { body } = await appel('post', chemin, MESSAGE).expect(502);
    expect(body.message).toContain("Échec de l'envoi");
    expect(JSON.stringify(body)).not.toContain('mdp-smtp');
    expect(await prisma.messages.count()).toBe(0);
    expect(await prisma.destinataires.count()).toBe(0);
  });

  describe('sceaux', () => {
    const controler = async () =>
      (await appel('get', '/factures/sceaux').expect(200)).body as {
        Controlees: number;
        NonVerifiables: number;
        Anomalies: { IDFacture: string; Problemes: string[] }[];
      };
    const signalees = async () =>
      (await controler()).Anomalies.map((a) => a.IDFacture.slice(5));

    it('ne signale rien si tout est intact, règlement et avoir compris', async () => {
      expect(await controler()).toEqual({
        Controlees: 0,
        NonVerifiables: 0,
        Anomalies: [],
      });
      const marc = await preparer();
      const a = await emettre('factures', marc);
      await emettre('factures', marc);
      await creer('factures', marc);
      await appel('post', `/factures/${a}/reglements`, {
        Montant: 10,
        DateEmission: `${AN}-01-01`,
        TypePaiement: 'Espèce',
        NumeroCheque: '',
        Banque: '',
        CodeImputation: '',
        CotisationSociale: false,
      }).expect(201);
      await appel('post', `/factures/${a}/avoir`, {
        Motif: 'Essai',
        ARembourser: 10,
        SansEmail: true,
      }).expect(201);
      expect(await controler()).toEqual({
        Controlees: 3,
        NonVerifiables: 0,
        Anomalies: [],
      });
      await prisma.factures.create({
        data: {
          PK_UUID: 'E'.repeat(32),
          IDFacture: '2019-00001',
          Statut: 4,
          Checksum: 'ancien',
        },
      });
      // Reprise de 4D : non vérifiable, sans être une anomalie
      expect(await controler()).toMatchObject({
        Controlees: 3,
        NonVerifiables: 1,
        Anomalies: [],
      });
    });

    it('signale une donnée, une ligne ou un PDF modifié, et une facture retirée', async () => {
      const marc = await preparer();
      const ids: string[] = [];
      for (let i = 0; i < 6; i++) ids.push(await emettre('factures', marc));
      expect(await signalees()).toEqual([]);

      await prisma.factures.update({
        where: { PK_UUID: ids[0] },
        data: { TotalHT: 1 },
      });
      expect(await signalees()).toEqual(['00001']);
      await prisma.lignesFacture.updateMany({
        where: { FactureUUID: ids[1], CodeActivite: 'YOGA' },
        data: { Quantite: 30 },
      });
      expect(await signalees()).toEqual(['00001', '00002']);
      const { Doc } = await prisma.documents.findFirstOrThrow({
        where: { RefUUID: ids[2] },
      });
      await writeFile(join(dossier, Doc!), 'autre');
      expect(await signalees()).toEqual(['00001', '00002', '00003']);
      await rm(join(dossier, Doc!));
      expect((await controler()).Anomalies[2].Problemes).toEqual([
        'PDF enregistré introuvable',
      ]);

      // Au milieu : le numéro manque et la suivante ne correspond plus
      await prisma.lignesFacture.deleteMany({ where: { FactureUUID: ids[3] } });
      await prisma.factures.delete({ where: { PK_UUID: ids[3] } });
      const { Anomalies } = await controler();
      expect(Anomalies.map((a) => a.IDFacture.slice(5))).toEqual([
        '00001',
        '00002',
        '00003',
        '00005',
        '00004',
      ]);
      expect(Anomalies[3].Problemes[0]).toBe(`Le numéro ${AN}-00004 manque`);

      // La dernière : seule trace, son PDF
      await prisma.lignesFacture.deleteMany({ where: { FactureUUID: ids[5] } });
      await prisma.factures.delete({ where: { PK_UUID: ids[5] } });
      expect(await signalees()).toContain('00006');
    });
  });
});
