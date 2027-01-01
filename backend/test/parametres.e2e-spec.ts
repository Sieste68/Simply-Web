import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configurerApplication } from '../src/configurer-application';
import { FichesXDataService } from '../src/parametres/fiches-xdata.service';
import { PrismaService } from '../src/prisma/prisma.service';

// Ces tests VIDENT des tables : base dédiée obligatoire, dont le nom finit par _test
const url = process.env.DATABASE_URL_TEST ?? '';

if (!url || !new URL(url).pathname.endsWith('_test')) {
  throw new Error(
    'DATABASE_URL_TEST doit désigner une base dont le nom finit par _test',
  );
}

describe('Paramètres (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  /** Fiches XData, hors acceptation des conditions d'utilisation (créée avec le premier utilisateur). */
  const fichesHorsConditions = () =>
    prisma.xData.count({
      where: { NOT: { XNom: "Conditions d'utilisation" } },
    });
  let cookie: string;
  let dossier: string;

  const http = () => request(app.getHttpServer());
  const lire = (nom: string) =>
    http().get(`/parametres/${nom}`).set('Cookie', cookie).expect(200);
  const ecrire = (nom: string, valeurs: object) =>
    http().put(`/parametres/${nom}`).set('Cookie', cookie).send(valeurs);

  const association = {
    Nom: ' Simply  Club ',
    Adresse1: '12 rue de la République',
    Adresse2: 'ZA Nord',
    CP: '69004',
    Ville: 'Lyon',
    Email: 'contact@asso.fr',
    SIRET: '732 829 320 00074',
    APE: '94.99z',
  };
  const facturation = {
    Banque: 'BNP paribas',
    IBAN: 'fr76 3000 6000 0112 3456 7890 189',
    BIC: 'bnpafrpp',
    MoyenPaiement: '30',
    Penalite: '',
    Assureur: 'MAIF',
    PoliceAssurance: 'n° 123',
    ExonerationTVA: '293B',
    MotifExoneration: '261-7',
    TauxTVA: [20, 10],
    TauxTVADefaut: 10,
  };

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    dossier = await mkdtemp(join(tmpdir(), 'simplyweb-'));
    process.env.DOSSIER_FICHIERS = dossier;
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    configurerApplication(app);
    await app.init();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.xSessions.deleteMany();
    await prisma.xTentatives.deleteMany();
    await prisma.xUtilisateurs.deleteMany();
    await prisma.xData.deleteMany();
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
    await app?.close();
    await rm(dossier, { recursive: true, force: true });
  });

  it.each([
    'association',
    'facturation',
    'lettres-types',
    'options',
    'inactivite',
  ])('exige une connexion pour %s', async (nom) => {
    await http().get(`/parametres/${nom}`).expect(401);
    await http().put(`/parametres/${nom}`).send({}).expect(401);
  });

  it('propose des valeurs par défaut sans créer de fiche', async () => {
    expect((await lire('association')).body.Nom).toBe('');
    expect((await lire('facturation')).body).toMatchObject({
      MoyenPaiement: '1',
      ExonerationTVA: 'aucune',
      MotifExoneration: '261-7',
      TauxTVA: [20, 10, 5.5, 2.1, 0],
      TauxTVADefaut: 20,
    });
    expect((await lire('options')).body).toEqual({
      DonActif: true,
      BureauActif: true,
      DevisActif: true,
      DebutSaison: 1,
      DevisValiditeMois: 3,
      DonSansCaisse: false,
      PostItActifs: true,
      PostItAuDemarrage: true,
      PostItDelaiJours: 30,
      DocumentsMembres: false,
    });
    expect((await lire('inactivite')).body).toEqual({ Minutes: 15 });
    expect((await lire('moyens-paiement')).body).toHaveLength(12);
    expect(await fichesHorsConditions()).toBe(0);
  });

  it("met en forme l'association et calcule SIREN et n° de TVA", async () => {
    await ecrire('association', association).expect(200);
    expect((await lire('association')).body).toEqual({
      Nom: 'Simply Club',
      Adresse1: '12 Rue De La République',
      Adresse2: 'ZA Nord',
      CP: '69004',
      Ville: 'LYON',
      Email: 'contact@asso.fr',
      SIRET: '73282932000074',
      SIREN: '732829320',
      APE: '94.99Z',
      NumTVA: 'FR44732829320',
      NumeroRNA: '',
      DroitLocal: false,
    });
  });

  describe('numéro RNA (dans Association depuis le 24/12/2026)', () => {
    const RECUS = { XNom: 'Reçus fiscaux', XType: 'Configuration' };
    const rnaRecus = async () =>
      (await lire('recus-fiscaux')).body.NumeroRNA as string;

    it('le met en forme, le garde s’il est absent, l’efface s’il est vide', async () => {
      const { body } = await ecrire('association', {
        ...association,
        NumeroRNA: 'w 671 234 567',
      }).expect(200);
      expect(body.NumeroRNA).toBe('W671234567');
      expect(await rnaRecus()).toBe('W671234567');
      await ecrire('association', association).expect(200);
      expect((await lire('association')).body.NumeroRNA).toBe('W671234567');
      await ecrire('association', { ...association, NumeroRNA: '' }).expect(
        200,
      );
      expect((await lire('association')).body.NumeroRNA).toBe('');
      await ecrire('association', { ...association, NumeroRNA: 'W12' }).expect(
        400,
      );
    });

    it('reprend celui saisi avant dans les reçus fiscaux, jusqu’à ce que l’Association en ait un', async () => {
      const fiches = app.get(FichesXDataService);
      await fiches.ecrireObjet(RECUS, {
        NumeroRNA: 'W671234567',
        Pays: 'France',
      });
      await ecrire('association', association).expect(200);
      expect((await lire('association')).body.NumeroRNA).toBe('W671234567');
      expect(await rnaRecus()).toBe('W671234567');
      // Effacé dans l'Association : l'ancien ne revient pas
      await ecrire('association', { ...association, NumeroRNA: '' }).expect(
        200,
      );
      expect((await lire('association')).body.NumeroRNA).toBe('');
      expect(await rnaRecus()).toBe('');
    });

    it('ignore le RNA envoyé aux reçus fiscaux et garde l’ancien tel quel', async () => {
      const fiches = app.get(FichesXDataService);
      await fiches.ecrireObjet(RECUS, { NumeroRNA: 'W671234567' });
      const reglages = {
        NumeroRNA: 'W999999999',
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
        SignataireNom: '',
        SignataireQualite: '',
        DroitConfirme: false,
      };
      const { body } = await ecrire('recus-fiscaux', reglages).expect(200);
      expect(body.NumeroRNA).toBe('W671234567');
      const { NumeroRNA: _, ...sans } = reglages;
      await ecrire('recus-fiscaux', sans).expect(200);
      expect(
        (await fiches.lireObjet<{ NumeroRNA: string }>(RECUS))?.NumeroRNA,
      ).toBe('W671234567');
    });
  });

  it('accepte une association sans SIRET ni TVA', async () => {
    const { body } = await ecrire('association', {
      ...association,
      SIRET: '',
      Email: '',
    }).expect(200);
    expect(body).toMatchObject({ SIRET: '', SIREN: '', NumTVA: '' });
    const vide = await ecrire('association', {
      ...association,
      NumTVA: '',
    }).expect(200);
    expect(vide.body.NumTVA).toBe('');
  });

  it.each([
    { Nom: ' ' },
    { SIRET: '73282932000075' },
    { Email: 'faux' },
    { NumTVA: 'FR39356000000' },
    { Inconnu: 1 },
  ])('refuse une association avec %j', async (erreur) => {
    await ecrire('association', { ...association, ...erreur }).expect(400);
    expect(await fichesHorsConditions()).toBe(0);
  });

  it('enregistre la facturation, IBAN français compris', async () => {
    await ecrire('facturation', facturation).expect(200);
    expect((await lire('facturation')).body).toEqual({
      ...facturation,
      Banque: 'BNP Paribas',
      IBAN: 'FR7630006000011234567890189',
      BIC: 'BNPAFRPP',
      // Solde de départ de la caisse : absent de la requête, valeurs par défaut
      SoldeDepart: 0,
      DateSoldeDepart: '',
    });
  });

  it.each([
    { IBAN: 'FR7630006000011234567890188' },
    { BIC: 'ABC' },
    { MoyenPaiement: '99' },
    { ExonerationTVA: 'toutes' },
    { MotifExoneration: '261-9' },
    { TauxTVA: [] },
    { TauxTVA: [101] },
    { TauxTVA: [5.555] },
    { TauxTVA: ['20'] },
    { TauxTVADefaut: 5.5 },
    { TauxTVADefaut: undefined },
  ])('refuse une facturation avec %j', (erreur) =>
    ecrire('facturation', { ...facturation, ...erreur }).expect(400),
  );

  it('trie les taux de TVA et retire les doublons', async () => {
    const { body } = await ecrire('facturation', {
      ...facturation,
      TauxTVA: [5.5, 20, 0, 5.5],
      TauxTVADefaut: 0,
    }).expect(200);
    expect(body).toMatchObject({ TauxTVA: [20, 5.5, 0], TauxTVADefaut: 0 });
  });

  it("n'affiche pas les Post-it au démarrage s'ils sont désactivés", async () => {
    const options = (await lire('options')).body;
    const { body } = await ecrire('options', {
      ...options,
      DonSansCaisse: true,
      PostItActifs: false,
    }).expect(200);
    expect(body).toMatchObject({
      DonSansCaisse: true,
      PostItActifs: false,
      PostItAuDemarrage: false,
    });
    await ecrire('options', { ...options, PostItDelaiJours: 0 }).expect(400);
  });

  it("garde l'onglet Documents des membres quand la requête ne le donne pas", async () => {
    const { DocumentsMembres, ...sansDocuments } = (await lire('options')).body;
    expect(DocumentsMembres).toBe(false);
    await ecrire('options', {
      ...sansDocuments,
      DocumentsMembres: true,
    }).expect(200);
    const { body } = await ecrire('options', sansDocuments).expect(200);
    expect(body.DocumentsMembres).toBe(true);
    await ecrire('options', {
      ...sansDocuments,
      DocumentsMembres: 'oui',
    }).expect(400);
  });

  it("applique le délai d'inactivité enregistré", async () => {
    await ecrire('inactivite', { Minutes: -1 }).expect(400);
    await ecrire('inactivite', { Minutes: 5 }).expect(200);
    await prisma.xSessions.updateMany({
      data: { DerniereActivite: new Date(Date.now() - 6 * 60_000) },
    });
    await http().get('/utilisateurs').set('Cookie', cookie).expect(401);
  });

  it('garde les lettres types et leurs retours à la ligne', async () => {
    expect((await lire('lettres-types')).body).toEqual({
      MailFacture: '',
      MailDevis: '',
      MailRecu: '',
      ConditionsSpecifiques: '',
      MailInformation: '',
    });
    const textes = {
      MailFacture: 'Bonjour,\n\nVotre facture est jointe.\n',
      MailDevis: '',
      MailRecu: '',
      ConditionsSpecifiques: '',
    };
    await ecrire('lettres-types', {
      ...textes,
      MailInformation: 'Bonjour,\n\nAssemblée générale le 12 mars.',
    }).expect(200);
    // Information générale absente de la demande : gardée
    await ecrire('lettres-types', textes).expect(200);
    expect((await lire('lettres-types')).body).toEqual({
      ...textes,
      MailInformation: 'Bonjour,\n\nAssemblée générale le 12 mars.',
    });
    await ecrire('lettres-types', { MailFacture: 'seul' }).expect(400);
  });

  describe('images', () => {
    const PNG = Buffer.from('\x89PNG\r\n\x1a\nimage', 'latin1');
    const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1]);
    const url = (nom: string) => `/parametres/images/${nom}`;
    const envoyer = (nom: string, contenu: Buffer) =>
      http()
        .put(url(nom))
        .set('Cookie', cookie)
        .attach('fichier', contenu, 'x');
    const fichiers = async () =>
      (await readdir(dossier, { recursive: true, withFileTypes: true })).filter(
        (f) => f.isFile(),
      ).length;

    it('enregistre, remplace et supprime le logo, sans toucher au RIB', async () => {
      const avant = await fichiers();
      await http().get(url('logo')).expect(401);
      await http().get(url('logo')).set('Cookie', cookie).expect(404);
      await envoyer('rib', JPEG).expect(204);
      await envoyer('logo', JPEG).expect(204);
      await envoyer('logo', PNG).expect(204);
      expect(await fichiers()).toBe(avant + 2);
      const lu = await http()
        .get(url('logo'))
        .set('Cookie', cookie)
        .expect(200);
      expect(lu.headers['content-type']).toBe('image/png');
      expect(lu.body).toEqual(PNG);
      expect((await lire('images')).body).toEqual({
        logo: true,
        rib: true,
        signature: false,
      });
      await http().delete(url('logo')).set('Cookie', cookie).expect(204);
      expect((await lire('images')).body).toEqual({
        logo: false,
        rib: true,
        signature: false,
      });
      expect(await fichiers()).toBe(avant + 1);
    });

    it('refuse un autre format et un autre nom', async () => {
      const avant = await fichiers();
      await envoyer('logo', Buffer.from('<svg/>')).expect(400);
      await envoyer('logo', Buffer.from('RIFF0000WEBP')).expect(400);
      await envoyer('autre', PNG).expect(404);
      await envoyer('constructor', PNG).expect(404);
      await http().put(url('logo')).set('Cookie', cookie).expect(400);
      expect(await fichiers()).toBe(avant);
    });
  });

  it('ne crée qu’une fiche, même sur des écritures simultanées', async () => {
    const reponses = await Promise.all(
      Array.from({ length: 5 }, () => ecrire('association', association)),
    );
    expect(reponses.every((r) => r.status === 200)).toBe(true);
    expect(await fichesHorsConditions()).toBe(1);
  });
});
