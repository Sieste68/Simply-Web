import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configurerApplication } from '../src/configurer-application';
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
  let cookie: string;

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
  };

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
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

  afterAll(() => app?.close());

  it.each(['association', 'facturation', 'options', 'inactivite'])(
    'exige une connexion pour %s',
    async (nom) => {
      await http().get(`/parametres/${nom}`).expect(401);
      await http().put(`/parametres/${nom}`).send({}).expect(401);
    },
  );

  it('propose des valeurs par défaut sans créer de fiche', async () => {
    expect((await lire('association')).body.Nom).toBe('');
    expect((await lire('facturation')).body).toMatchObject({
      MoyenPaiement: '1',
      ExonerationTVA: 'aucune',
    });
    expect((await lire('options')).body).toEqual({
      DonActif: true,
      BureauActif: true,
      DevisActif: true,
      DonSansCaisse: false,
      PostItActifs: true,
      PostItAuDemarrage: true,
      PostItDelaiJours: 30,
    });
    expect((await lire('inactivite')).body).toEqual({ Minutes: 15 });
    expect((await lire('moyens-paiement')).body).toHaveLength(12);
    expect(await prisma.xData.count()).toBe(0);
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
    expect(await prisma.xData.count()).toBe(0);
  });

  it('enregistre la facturation, IBAN français compris', async () => {
    await ecrire('facturation', facturation).expect(200);
    expect((await lire('facturation')).body).toEqual({
      ...facturation,
      Banque: 'BNP Paribas',
      IBAN: 'FR7630006000011234567890189',
      BIC: 'BNPAFRPP',
    });
  });

  it.each([
    { IBAN: 'FR7630006000011234567890188' },
    { BIC: 'ABC' },
    { MoyenPaiement: '99' },
    { ExonerationTVA: 'toutes' },
  ])('refuse une facturation avec %j', (erreur) =>
    ecrire('facturation', { ...facturation, ...erreur }).expect(400));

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

  it("applique le délai d'inactivité enregistré", async () => {
    await ecrire('inactivite', { Minutes: -1 }).expect(400);
    await ecrire('inactivite', { Minutes: 5 }).expect(200);
    await prisma.xSessions.updateMany({
      data: { DerniereActivite: new Date(Date.now() - 6 * 60_000) },
    });
    await http().get('/utilisateurs').set('Cookie', cookie).expect(401);
  });

  it('ne crée qu’une fiche, même sur des écritures simultanées', async () => {
    const reponses = await Promise.all(
      Array.from({ length: 5 }, () => ecrire('association', association)),
    );
    expect(reponses.every((r) => r.status === 200)).toBe(true);
    expect(await prisma.xData.count()).toBe(1);
  });
});
