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

describe('Activités (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let cookie: string;

  const http = () => request(app.getHttpServer());
  const agir = (
    methode: 'get' | 'post' | 'put' | 'delete',
    chemin = '',
    corps?: object,
  ) => http()[methode](`/activites${chemin}`).set('Cookie', cookie).send(corps);
  const codes = async (requete = '') =>
    ((await agir('get', requete).expect(200)).body as { Code: string }[]).map(
      (a) => a.Code,
    );

  const jour = (decalage: number) => {
    const d = new Date();
    d.setDate(d.getDate() + decalage);
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
      .map((n) => String(n).padStart(2, '0'))
      .join('-');
  };
  const activite = {
    Code: 'YOGA',
    Description: 'cours  de yoga',
    Tarif: 12.5,
    TauxTVA: 5.5,
    Prestation: false,
    DateDebut: '2026-01-10',
    DateFin: '2026-06-30',
    Duree: 10,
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
    await prisma.participations.deleteMany();
    await prisma.activites.deleteMany();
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

  afterAll(() => app?.close());

  it('exige une connexion', () => http().get('/activites').expect(401));

  it('crée, relit et modifie une activité', async () => {
    const { body } = await agir('post', '', activite).expect(201);
    expect(body).toEqual({
      MotifTVA: '',
      ...activite,
      PK_UUID: expect.stringMatching(/^[0-9A-F]{32}$/),
      Description: 'Cours De Yoga',
      // Absente de la requête : faux à la création
      CotisationRecu: false,
      NbParticipations: 0,
    });
    const chemin = `/${body.PK_UUID}`;
    await agir('put', chemin, { ...activite, Tarif: -3 }).expect(200);
    expect((await agir('get', chemin).expect(200)).body.Tarif).toBe(-3);
    await agir('put', '/INCONNU', activite).expect(404);
    await agir('get', '/INCONNU').expect(404);
  });

  it("force un taux à 0 quand l'association est exonérée de TVA", async () => {
    const { body } = await agir('post', '', activite).expect(201);
    expect(body.TauxTVA).toBe(5.5);
    const facturation = (
      await http().get('/parametres/facturation').set('Cookie', cookie)
    ).body as object;
    await http()
      .put('/parametres/facturation')
      .set('Cookie', cookie)
      .send({ ...facturation, ExonerationTVA: '293B' })
      .expect(200);
    const creee = await agir('post', '', { ...activite, Code: 'B' });
    expect(creee.body.TauxTVA).toBe(0);
    const modifiee = await agir('put', `/${body.PK_UUID}`, activite);
    expect(modifiee.body.TauxTVA).toBe(0);
  });

  it('une prestation perd ses dates, une activité sans date devient une prestation', async () => {
    const presta = await agir('post', '', {
      ...activite,
      Prestation: true,
    }).expect(201);
    expect(presta.body).toMatchObject({
      Prestation: true,
      DateDebut: null,
      DateFin: null,
    });
    const sansDate = await agir('post', '', {
      ...activite,
      Code: 'B',
      DateDebut: null,
      DateFin: null,
    }).expect(201);
    expect(sansDate.body.Prestation).toBe(true);
  });

  it('refuse un code déjà pris, sans tenir compte de la casse ni des accents', async () => {
    await agir('post', '', { ...activite, Code: 'ÉTÉ' }).expect(201);
    await agir('post', '', { ...activite, Code: 'ete' }).expect(409);
    const { body } = await agir('post', '', activite).expect(201);
    await agir('put', `/${body.PK_UUID}`, {
      ...activite,
      Code: 'Été',
    }).expect(409);
  });

  it.each([
    { Code: ' ' },
    { Code: 'TROP-LONG-11' },
    { Tarif: 1.234 },
    { TauxTVA: 101 },
    { TauxTVA: -1 },
    { Duree: 1.5 },
    { DateFin: '2026-01-09' },
    { DateDebut: '2026-02-30' },
    { Inconnu: 1 },
  ])('refuse %j', async (erreur) => {
    await agir('post', '', { ...activite, ...erreur }).expect(400);
    expect(await prisma.activites.count()).toBe(0);
  });

  it('filtre, cherche et trie', async () => {
    const creer = (Code: string, debut: string | null, fin: string | null) =>
      agir('post', '', {
        ...activite,
        Code,
        Description: `Élan ${Code}`,
        DateDebut: debut,
        DateFin: fin,
      }).expect(201);
    await creer('PASSEE', jour(-20), jour(-1));
    await creer('ENCOURS', jour(-10), jour(0));
    await creer('FUTURE', jour(5), null);
    await creer('PRESTA', null, null);
    expect(await codes()).toEqual(['FUTURE', 'ENCOURS', 'PASSEE', 'PRESTA']);
    expect(await codes('?filtre=avenir')).toEqual(['FUTURE', 'ENCOURS']);
    expect(await codes('?recherche=elan%20f')).toEqual(['FUTURE']);
    expect(await codes('?filtre=avenir&recherche=passee')).toEqual([]);
    await agir('get', '?filtre=autre').expect(400);
  });

  it('ne supprime des participations que si leur nombre est confirmé', async () => {
    const { body } = await agir('post', '', activite).expect(201);
    const ActiviteUUID = body.PK_UUID as string;
    await prisma.participations.createMany({
      data: ['A', 'B'].map((l) => ({ PK_UUID: l.repeat(32), ActiviteUUID })),
    });
    expect((await agir('get')).body[0].NbParticipations).toBe(2);
    const refus = await agir('delete', `/${ActiviteUUID}`).expect(409);
    expect(refus.body.NbParticipations).toBe(2);
    expect(await prisma.participations.count()).toBe(2);
    await agir('delete', `/${ActiviteUUID}?participations=2`).expect(204);
    expect(await prisma.participations.count()).toBe(0);
    await agir('delete', `/${ActiviteUUID}`).expect(404);
  });
});
