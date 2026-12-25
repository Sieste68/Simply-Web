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

/** Assistant de première ouverture (décisions A à D du 25/12/2026). */
describe('Assistant de première ouverture (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const ancienneUrl = process.env.DATABASE_URL;
  const http = () => request(app.getHttpServer());

  const fiche = (Initiales: string) => ({
    Initiales,
    Nom: 'Martin',
    Prenom: 'Anne',
    Email: 'm@exemple.fr',
    MotDePasse: 'Secret-2026!x',
    Confirmation: 'Secret-2026!x',
  });
  const connecter = async (Initiales: string) =>
    (
      await http()
        .post('/connexion')
        .send({ Initiales, MotDePasse: 'Secret-2026!x' })
        .expect(200)
    ).headers['set-cookie'][0].split(';')[0];
  const etat = async (cookie: string) =>
    (await http().get('/assistant').set('Cookie', cookie).expect(200)).body as {
      AOuvrir: boolean;
      Etat: string | null;
      Par: string;
    };
  const changer = (cookie: string, Etat: string) =>
    http().put('/assistant').set('Cookie', cookie).send({ Etat });
  const nommer = (cookie: string, Nom: string) =>
    http()
      .put('/parametres/association')
      .set('Cookie', cookie)
      .send({
        Nom,
        Adresse1: '',
        Adresse2: '',
        CP: '',
        Ville: '',
        Email: '',
        SIRET: '',
        APE: '',
      })
      .expect(200);

  /** Administrateur AD et utilisateur simple US. */
  const deuxUtilisateurs = async () => {
    await http()
      .post('/premier-utilisateur')
      .send({ ...fiche('AD'), ConditionsAcceptees: true })
      .expect(201);
    const ad = await connecter('AD');
    await http()
      .post('/utilisateurs')
      .set('Cookie', ad)
      .send(fiche('US'))
      .expect(201);
    return { ad, us: await connecter('US') };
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
    await prisma.xUtilisateurs.deleteMany();
    await prisma.xTentatives.deleteMany();
    await prisma.xData.deleteMany();
  });

  afterAll(async () => {
    await app?.close();
    process.env.DATABASE_URL = ancienneUrl;
  });

  it('exige une connexion', async () => {
    await http().get('/assistant').expect(401);
    await http().put('/assistant').send({ Etat: 'termine' }).expect(401);
  });

  it('s’ouvre pour l’administrateur d’une installation neuve, et revient tant qu’il est en cours', async () => {
    const { ad, us } = await deuxUtilisateurs();
    expect(await etat(us)).toMatchObject({ AOuvrir: false, Etat: null });
    expect(await etat(ad)).toMatchObject({
      AOuvrir: true,
      Etat: 'en-cours',
      Par: 'Anne MARTIN',
    });
    // Le nom saisi à l'étape Association ne le ferme pas
    await nommer(ad, 'Club du Lavoir');
    expect((await etat(ad)).AOuvrir).toBe(true);
    expect((await etat(us)).AOuvrir).toBe(false);
  });

  it('exige le nom de l’association pour terminer ou écarter', async () => {
    const { ad } = await deuxUtilisateurs();
    await etat(ad);
    for (const Etat of ['termine', 'ecarte']) {
      const { body } = await changer(ad, Etat).expect(409);
      expect(body.message).toContain('nom de l');
    }
    expect((await etat(ad)).Etat).toBe('en-cours');
    await changer(ad, 'en-cours').expect(200);
  });

  it('ne s’ouvre plus une fois terminé ou écarté ; se relance', async () => {
    const { ad, us } = await deuxUtilisateurs();
    await etat(ad);
    await nommer(ad, 'Club du Lavoir');
    expect((await changer(ad, 'termine').expect(200)).body).toMatchObject({
      AOuvrir: false,
      Etat: 'termine',
    });
    expect((await etat(ad)).AOuvrir).toBe(false);
    await changer(ad, 'en-cours').expect(200);
    expect((await etat(ad)).AOuvrir).toBe(true);
    await changer(ad, 'ecarte').expect(200);
    expect((await etat(ad)).AOuvrir).toBe(false);
    await changer(us, 'en-cours').expect(403);
    await changer(ad, 'autre').expect(400);
  });

  it('ne s’ouvre pas sur une installation existante (association déjà nommée)', async () => {
    const { ad } = await deuxUtilisateurs();
    await nommer(ad, 'Club du Lavoir');
    expect(await etat(ad)).toMatchObject({ AOuvrir: false, Etat: null });
    expect(await prisma.xData.count({ where: { XNom: 'Assistant' } })).toBe(0);
  });
});
