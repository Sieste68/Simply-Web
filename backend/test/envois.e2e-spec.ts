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
    // SQL direct : Prisma ne remet pas à vide deux liens de Factures en un seul updateMany
    await prisma.$executeRaw`UPDATE "Factures" SET "FactureOrigineUUID" = NULL, "DeduiteDansUUID" = NULL`;
    await prisma.factures.deleteMany();
    await prisma.lignesDevis.deleteMany();
    await prisma.devis.deleteMany();
    await prisma.recusFiscaux.deleteMany();
    await prisma.donateurs.deleteMany();
    await prisma.documents.deleteMany();
    await prisma.destinataires.deleteMany();
    await prisma.messages.deleteMany();
    await prisma.interactions.deleteMany();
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
      CopieAssociation: false,
      EmailAssociation: 'club@exemple.fr',
    });
    await appel('post', `/devis/${devis}/envoi`, MESSAGE).expect(503);
    expect(await prisma.messages.count()).toBe(0);

    await reglerMessagerie();
    await appel('put', '/parametres/lettres-types', {
      MailFacture: 'Votre facture est jointe.',
      MailDevis: '',
      MailRecu: '',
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

    // Signature réglée : remplace « Cordialement, … » et suit la lettre type
    await appel('put', '/parametres/messagerie', {
      Hote: '127.0.0.1',
      Port: port,
      Utilisateur: 'asso',
      Expediteur: 'club@exemple.fr',
      NomExpediteur: 'Club Test',
      Signature: 'Bien à vous,\nLe trésorier',
    }).expect(200);
    expect((await proposer(`/factures/${facture}`)).Texte).toBe(
      'Votre facture est jointe.\n\nBien à vous,\nLe trésorier',
    );
    expect((await proposer(`/devis/${devis}`)).Texte).toBe(
      `Bonjour,\n\nVeuillez trouver ci-joint le devis D${AN}-00001.\n\nBien à vous,\nLe trésorier`,
    );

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

  it("copie cachée à l'association : réglage par défaut, choix à l'envoi", async () => {
    const marc = await preparer();
    await reglerMessagerie();
    const chemin = `/factures/${await emettre('factures', marc)}`;
    expect((await appel('get', `${chemin}/envoi`)).body).toMatchObject({
      CopieAssociation: false,
      EmailAssociation: 'club@exemple.fr',
    });
    // Sans réglage : pas de copie
    await appel('post', `${chemin}/envoi`, MESSAGE).expect(200);
    expect(smtp.messages.at(-1)!.destinataires).toEqual(['marc@exemple.fr']);
    // Demandée à l'envoi : copie cachée
    await appel('post', `${chemin}/envoi`, {
      ...MESSAGE,
      CopieAssociation: true,
    }).expect(200);
    const copie = smtp.messages.at(-1)!;
    expect(copie.destinataires).toEqual(['marc@exemple.fr', 'club@exemple.fr']);
    expect(copie.contenu).not.toMatch(/^(cc|bcc):/im);
    // Réglage par défaut, puis refusée à l'envoi
    await appel('put', '/parametres/messagerie', {
      Hote: '127.0.0.1',
      Port: port,
      Utilisateur: 'asso',
      Expediteur: 'club@exemple.fr',
      NomExpediteur: 'Club Test',
      CopieAssociation: true,
    }).expect(200);
    expect((await appel('get', `${chemin}/envoi`)).body.CopieAssociation).toBe(
      true,
    );
    await appel('post', `${chemin}/envoi`, MESSAGE).expect(200);
    expect(smtp.messages.at(-1)!.destinataires).toContain('club@exemple.fr');
    await appel('post', `${chemin}/envoi`, {
      ...MESSAGE,
      CopieAssociation: false,
    }).expect(200);
    expect(smtp.messages.at(-1)!.destinataires).toEqual(['marc@exemple.fr']);
    // Sans adresse de l'association : refusée, rien n'est noté
    await prisma.xData.updateMany({
      where: { XNom: 'Association', XType: 'Configuration' },
      data: { XObjet: { Nom: 'Club Test', Email: '' } },
    });
    const avant = await prisma.messages.count();
    await appel('post', `${chemin}/envoi`, MESSAGE).expect(400);
    expect(await prisma.messages.count()).toBe(avant);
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

  it('envoie un e-mail depuis une interaction, pièces jointes cochées et déposées', async () => {
    const id = await preparer();
    await reglerMessagerie();
    await appel('post', `/membres/${id}/contacts`, {
      Nature: 'Mail perso',
      Coordonnee: 'marc@exemple.fr',
      Principal: true,
    }).expect(201);
    const nouvelle = async (Sujet: string) =>
      (
        await appel('post', `/membres/${id}/interactions`, {
          Quand: '2026-12-01',
          Nature: 'Rendez-vous',
          Sujet,
          Commentaire: 'Premier échange',
        }).expect(201)
      ).body.PK_UUID as string;
    const inter = await nouvelle('Adhésion');
    const autre = await nouvelle('Autre');
    const joindre = (idInter: string, nom: string) =>
      http()
        .post(`/membres/${id}/interactions/${idInter}/documents`)
        .set('Cookie', cookie)
        .attach('fichier', Buffer.from(`contenu ${nom}`), nom)
        .expect(201)
        .then((r) => r.body.PK_UUID as string);
    const plan = await joindre(inter, 'plan.pdf');
    const ailleurs = await joindre(autre, 'ailleurs.pdf');
    const chemin = `/membres/${id}/interactions/${inter}/envoi`;

    const { body: prep } = await appel('get', chemin).expect(200);
    expect(prep).toMatchObject({
      MessagerieReglee: true,
      Destinataire: 'marc@exemple.fr',
      Adresses: [{ Adresse: 'marc@exemple.fr', De: 'ÉLOI Marc' }],
      Objet: 'Adhésion',
      Documents: [expect.objectContaining({ PK_UUID: plan, Nom: 'plan' })],
      EmailAssociation: 'club@exemple.fr',
      Envois: [],
    });
    expect(prep.Texte).toMatch(/^Bonjour,\n[\s\S]*Club Test$/);

    const envoyer = (documents: string[], fichier?: string) => {
      const requete = http()
        .post(chemin)
        .set('Cookie', cookie)
        .field('Destinataire', 'marc@exemple.fr')
        .field('Objet', 'Votre adhésion')
        .field('Texte', 'Bonjour Marc')
        .field('Documents', JSON.stringify(documents))
        .field('CopieAssociation', 'oui');
      return fichier
        ? requete.attach('pieces', Buffer.from('devis'), fichier)
        : requete;
    };

    const { body: envois } = await envoyer([plan], 'devis été.txt').expect(201);
    expect(envois).toMatchObject([
      { Destinataire: 'marc@exemple.fr', Objet: 'Votre adhésion', NbPJ: 2 },
    ]);
    expect(smtp.messages).toHaveLength(1);
    expect(smtp.messages[0].destinataires.sort()).toEqual([
      'club@exemple.fr',
      'marc@exemple.fr',
    ]);
    expect(smtp.messages[0].contenu).toContain('plan.pdf');
    // Le fichier déposé est enregistré dans l'interaction ; l'envoi est noté dans son commentaire
    const joints = await prisma.documents.findMany({
      where: { RefUUID: inter },
    });
    expect(joints.map((d) => d.Nom + d.Extension).sort()).toEqual([
      'devis été.txt',
      'plan.pdf',
    ]);
    const { Commentaire } = await prisma.interactions.findUniqueOrThrow({
      where: { PK_UUID: inter },
    });
    expect(Commentaire).toMatch(
      /^Premier échange\n\nE-mail envoyé le \d{2}\/\d{2}\/\d{4} à \d{2}:\d{2} à marc@exemple\.fr : « Votre adhésion » \(pièces jointes : plan\.pdf, devis été\.txt\)$/,
    );
    expect((await appel('get', chemin).expect(200)).body.Envois).toHaveLength(
      1,
    );
    // Visible aussi dans la liste des e-mails du Suivi contact
    expect(
      (await appel('get', `/membres/${id}/emails`).expect(200)).body,
    ).toEqual([
      expect.objectContaining({
        Objet: 'Votre adhésion',
        Origine: 'Interaction',
        Adresse: 'marc@exemple.fr',
        PiecesJointes: 2,
      }),
    ]);

    // Même nom déposé de nouveau, pièce d'une autre interaction : refus, rien ne part
    await envoyer([], 'Devis été.txt').expect(409);
    await envoyer([ailleurs]).expect(400);
    smtp.refuserAuth = true;
    await envoyer([plan]).expect(502);
    expect(smtp.messages).toHaveLength(1);
    expect(await prisma.messages.count({ where: { RefUUID: inter } })).toBe(1);
  });

  describe('reçus fiscaux', () => {
    /** Don d'un particulier qui n'est pas membre ; frais de bénévole : rien à vérifier en caisse. */
    const don = async (corps: object = {}) =>
      (
        await appel('post', '/dons', {
          MembreUUID: null,
          Entreprise: false,
          Civilite: 'Monsieur',
          Nom: 'Martin',
          Prenom: 'Paul',
          FormeJuridique: '',
          SIREN: '',
          Email: 'paul@exemple.fr',
          Adresse1: '3 rue Basse',
          Adresse2: '',
          CP: '67000',
          Ville: 'Strasbourg',
          Pays: 'France',
          DateDuDon: '2026-02-01',
          Montant: 80,
          Nature: 'frais',
          Forme: 'manuel',
          Detail: '',
          TypePaiement: '',
          NumeroCheque: '',
          CodeImputation: '',
          ...corps,
        }).expect(201)
      ).body as { PK_UUID: string; ID_Don: string };
    const reglerRecus = async () => {
      await preparer();
      await appel('put', '/parametres/recus-fiscaux', {
        NumeroRNA: '',
        Pays: 'France',
        Objet: 'Yoga',
        TypeOrganisme: 'loi1901',
        TypeAutre: '',
        DateDecret: '',
        DatePublication: '',
        DateArrete: '',
        DateAgrement: '',
        Article200: true,
        Article978: false,
        Article238: false,
        SignataireNom: 'Jean Dupont',
        SignataireQualite: 'Président',
        DroitConfirme: true,
      }).expect(200);
    };

    it('envoie le reçu au donateur, même non membre, avec la trace sur le reçu', async () => {
      await reglerRecus();
      await reglerMessagerie();
      const d = await don();
      await appel('get', `/dons/${d.PK_UUID}/recu/envoi`).expect(409);
      await appel('post', `/dons/${d.PK_UUID}/recu`).expect(200);
      const chemin = `/dons/${d.PK_UUID}/recu/envoi`;
      expect((await appel('get', chemin).expect(200)).body).toEqual({
        MessagerieReglee: true,
        Destinataire: 'paul@exemple.fr',
        Objet: `Reçu fiscal ${AN}-00001 - Club Test`,
        Texte: `Bonjour,\n\nVeuillez trouver ci-joint votre reçu fiscal n° ${AN}-00001, pour vos dons à Club Test.\n\nNous vous remercions de votre soutien.\n\nCordialement,\nClub Test`,
        PieceJointe: `Reçu fiscal ${AN}-00001.pdf`,
        Envois: [],
        CopieAssociation: false,
        EmailAssociation: 'club@exemple.fr',
      });
      await appel('post', chemin, {
        ...MESSAGE,
        Destinataire: 'paul@exemple.fr',
      }).expect(200);
      const parti = smtp.messages.at(-1)!;
      expect(parti.destinataires).toEqual(['paul@exemple.fr']);
      const pdf = await appel('get', `/dons/${d.PK_UUID}/recu`).expect(200);
      expect(parti.contenu.replace(/\s/g, '')).toContain(
        (pdf.body as Buffer).toString('base64'),
      );
      const recu = await prisma.recusFiscaux.findFirstOrThrow();
      expect(await prisma.messages.findMany()).toEqual([
        expect.objectContaining({
          MembreUUID: null,
          RefUUID: recu.PK_UUID,
          EnvoiRealise: true,
        }),
      ]);

      // Lettre type des reçus
      await appel('put', '/parametres/lettres-types', {
        MailFacture: '',
        MailDevis: '',
        MailRecu: 'Merci pour votre don, voici votre reçu.',
        ConditionsSpecifiques: '',
      }).expect(200);
      expect((await appel('get', chemin)).body).toMatchObject({
        Texte: 'Merci pour votre don, voici votre reçu.',
        Envois: [expect.objectContaining({ Destinataire: 'paul@exemple.fr' })],
      });

      // Reçu annulé : plus d'envoi
      await appel('post', `/dons/${d.PK_UUID}/recu/annulation`, {
        Motif: 'Erreur',
      }).expect(200);
      await appel('get', chemin).expect(409);
      await appel('post', chemin, MESSAGE).expect(409);
      expect(smtp.messages).toHaveLength(1);
    });

    it('liste les reçus en vigueur à envoyer, avec adresse et dernier envoi', async () => {
      await reglerRecus();
      const periode = `du=${AN}-01-01&au=${AN}-12-31`;
      expect(
        (await appel('get', `/dons/recus/envois?${periode}`).expect(200)).body,
      ).toEqual({
        MessagerieReglee: false,
        Recus: [],
        CopieAssociation: false,
        EmailAssociation: 'club@exemple.fr',
      });
      await reglerMessagerie();
      const d1 = await don();
      const d2 = await don({
        DateDuDon: '2026-05-01',
        Email: 'paul.martin@exemple.fr',
      });
      const sans = await don({ Nom: 'Durand', Email: '' });
      const annule = await don({ Nom: 'Leroy' });
      await appel('post', '/dons/recus-periode', {
        Dons: [d1.PK_UUID, d2.PK_UUID],
      }).expect(200);
      for (const d of [sans, annule]) {
        await appel('post', `/dons/${d.PK_UUID}/recu`).expect(200);
      }
      await appel('post', `/dons/${annule.PK_UUID}/recu/annulation`, {
        Motif: 'Erreur',
      }).expect(200);
      const lire = async () =>
        (await appel('get', `/dons/recus/envois?${periode}`).expect(200))
          .body as {
          MessagerieReglee: boolean;
          Recus: { Numero: string; Don: string; Email: string }[];
        };
      const avant = await lire();
      expect(avant.MessagerieReglee).toBe(true);
      // Reçu annulé absent ; adresse du don le plus récent
      expect(avant.Recus).toEqual([
        expect.objectContaining({
          Numero: `${AN}-00001`,
          Donateur: 'MARTIN Paul',
          Montant: 160,
          Don: d2.PK_UUID,
          Email: 'paul.martin@exemple.fr',
          DernierEnvoi: null,
        }),
        expect.objectContaining({
          Numero: `${AN}-00002`,
          Don: sans.PK_UUID,
          Email: '',
        }),
      ]);
      await appel('post', `/dons/${d2.PK_UUID}/recu/envoi`, {
        ...MESSAGE,
        Destinataire: 'paul.martin@exemple.fr',
      }).expect(200);
      expect((await lire()).Recus[0]).toMatchObject({
        DernierEnvoi: expect.stringMatching(/^\d{4}-\d\d-\d\d$/),
      });
      await appel(
        'get',
        `/dons/recus/envois?du=${AN}-12-31&au=${AN}-01-01`,
      ).expect(400);
    });

    it('un reçu annuel garde un seul historique, quel que soit le don choisi', async () => {
      await reglerRecus();
      await reglerMessagerie();
      const d1 = await don();
      const d2 = await don({ DateDuDon: '2026-05-01' });
      await appel('post', '/dons/recus-periode', {
        Dons: [d1.PK_UUID, d2.PK_UUID],
      }).expect(200);
      await appel('post', `/dons/${d1.PK_UUID}/recu/envoi`, MESSAGE).expect(
        200,
      );
      expect(
        (await appel('get', `/dons/${d2.PK_UUID}/recu/envoi`)).body.Envois,
      ).toHaveLength(1);
    });
  });

  describe('clé des sceaux', () => {
    const etat = async () =>
      (await appel('get', '/parametres/cle-sceaux').expect(200)).body;
    const anomaliesFactures = async () =>
      (await appel('get', '/factures/sceaux').expect(200)).body.Anomalies as {
        IDFacture: string;
        Problemes: string[];
      }[];
    const mouvement = async () =>
      (
        await appel('post', '/caisse', {
          Recette: false,
          // Aujourd'hui : un mouvement de caisse n'est jamais daté dans le futur
          DateEmission: new Date().toLocaleDateString('sv-SE'),
          Description: 'Ballons',
          MontantTTC: 120,
          MontantTVA: 20,
          TypePaiement: 'CB',
          NumeroCheque: '',
          CodeImputation: 'MATERIEL',
          PieceNumero: '',
          CotisationSociale: false,
        }).expect(201)
      ).body.PK_UUID as string;
    const verifier = (id: string) =>
      appel('post', '/caisse/verification', {
        Mouvements: [id],
        Total: -120,
      });

    it('se crée une fois, scelle ensuite avec la clé, la chaîne reste continue', async () => {
      expect(await etat()).toEqual({
        Active: false,
        Date: null,
        Par: '',
        Probleme: '',
      });
      const marc = await preparer();
      const avant = await emettre('factures', marc);
      const m1 = await mouvement();
      await verifier(m1).expect(204);

      const active = (await appel('post', '/parametres/cle-sceaux').expect(201))
        .body;
      expect(active).toMatchObject({ Active: true, Par: 'JD', Probleme: '' });
      await appel('post', '/parametres/cle-sceaux').expect(409);
      // Jamais en clair dans la base ni dans la réponse
      const fiche = await prisma.xData.findFirstOrThrow({
        where: { XNom: 'Clé des sceaux' },
      });
      expect(fiche.XTexte).toMatch(/^v1:[^:]+:[^:]+:[^:]+$/);
      expect(JSON.stringify(active)).not.toContain(fiche.XTexte);

      const apres = await emettre('factures', marc);
      const m2 = await mouvement();
      await verifier(m2).expect(204);
      const sceau = async (id: string) =>
        (await prisma.factures.findUniqueOrThrow({ where: { PK_UUID: id } }))
          .Checksum;
      expect(await sceau(avant)).toMatch(/^v1:/);
      expect(await sceau(apres)).toMatch(/^v2:/);
      expect(
        (await prisma.caisse.findUniqueOrThrow({ where: { PK_UUID: m2 } }))
          .Checksum,
      ).toMatch(/^v2:/);
      expect(await anomaliesFactures()).toEqual([]);
      expect(
        (await appel('get', '/caisse/sceaux').expect(200)).body.Anomalies,
      ).toEqual([]);

      // Resceller sans la clé (calcul public) se voit
      await prisma.factures.update({
        where: { PK_UUID: apres },
        data: { Checksum: `v1:${'0'.repeat(64)}` },
      });
      expect((await anomaliesFactures())[0].Problemes).toEqual([
        expect.stringContaining('Scellée sans la clé'),
      ]);
    });

    it('donne l’empreinte des factures, sans les factures de 4D', async () => {
      const marc = await preparer();
      await emettre('factures', marc);
      const b = await emettre('factures', marc);
      await appel('post', `/factures/${b}/avoir`, {
        Motif: 'Essai',
        ARembourser: 0,
        SansEmail: true,
      }).expect(201);
      // Facture de 4D, numéro plus grand : son sceau n'est pas de Simply Web
      await prisma.factures.create({
        data: {
          PK_UUID: 'E'.repeat(32),
          IDFacture: '2099-00001',
          Statut: 4,
          Checksum: 'ancien',
        },
      });
      const avoir = await prisma.factures.findFirstOrThrow({
        where: { Type: 381 },
      });
      const { Factures } = (
        await appel('get', '/sceaux/empreintes').expect(200)
      ).body;
      expect(Factures).toMatchObject({
        Suite: 'factures',
        Piece: avoir.IDFacture,
        Avoir: true,
        Sceau: avoir.Checksum,
      });
      expect(
        (
          await appel(
            'get',
            `/sceaux/empreintes/recherche?code=${Factures.Code}`,
          ).expect(200)
        ).body,
      ).toEqual([Factures]);
    });

    it('clé illisible ou effacée : signalée, plus rien n’est scellé, pas de nouvelle clé', async () => {
      const marc = await preparer();
      await appel('post', '/parametres/cle-sceaux').expect(201);
      await emettre('factures', marc);

      await prisma.xData.updateMany({
        where: { XNom: 'Clé des sceaux' },
        data: { XTexte: 'v1:AAAA:AAAA:AAAA' },
      });
      expect((await etat()).Probleme).toContain('illisible');
      const brouillon = await creer('factures', marc);
      const refus = await appel('post', `/factures/${brouillon}/emission`, {
        TTC: 199.45,
        SansEmail: true,
      }).expect(503);
      expect(refus.body.message).toContain('Rien n');

      await prisma.xData.deleteMany({ where: { XNom: 'Clé des sceaux' } });
      expect(await etat()).toMatchObject({
        Active: false,
        Probleme: expect.stringContaining('introuvable'),
      });
      await appel('post', '/parametres/cle-sceaux').expect(409);
      const anomalies = await anomaliesFactures();
      expect(anomalies).toEqual(
        expect.arrayContaining([
          {
            IDFacture: 'Clé des sceaux',
            Problemes: [expect.stringContaining('introuvable')],
          },
        ]),
      );
      const m = await mouvement();
      await verifier(m).expect(503);
    });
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
