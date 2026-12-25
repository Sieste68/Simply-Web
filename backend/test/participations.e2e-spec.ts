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

describe('Participations (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let cookie: string;

  const http = () => request(app.getHttpServer());
  const appel = (
    methode: 'get' | 'post' | 'put' | 'delete',
    chemin: string,
    corps?: object,
  ) => http()[methode](chemin).set('Cookie', cookie).send(corps);
  const activite = async (corps: object = {}) =>
    (
      await appel('post', '/activites', {
        Code: 'YOGA',
        Description: 'Yoga',
        Tarif: 10,
        TauxTVA: 0,
        Prestation: false,
        DateDebut: '2026-01-10',
        DateFin: '2026-06-30',
        Duree: 1,
        ...corps,
      }).expect(201)
    ).body.PK_UUID as string;
  const membre = async (corps: object) =>
    (await appel('post', '/membres', { Actif: true, ...corps }).expect(201))
      .body.PK_UUID as string;
  const noms = async (chemin: string) =>
    (
      (await appel('get', chemin).expect(200)).body as { NomComplet: string }[]
    ).map((m) => m.NomComplet);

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
    // Les membres se référencent entre eux : liens retirés avant la suppression
    await prisma.membres.updateMany({
      data: { Regroupement: null, Famille: null },
    });
    await prisma.membres.deleteMany();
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

  it('exige une connexion', async () => {
    await http()
      .get(`/activites/${'A'.repeat(32)}/participations`)
      .expect(401);
    await http()
      .get(`/membres/${'A'.repeat(32)}/participations`)
      .expect(401);
  });

  it('inscrit en masse sans doublon, puis marque et retire', async () => {
    const id = await activite();
    const anne = await membre({ Nom: 'Martin', Prenom: 'Anne' });
    const paul = await membre({ Nom: 'Durand', Prenom: 'Paul' });
    const club = await membre({ Entreprise: 'Club Éole' });
    expect(await noms(`/activites/${id}/candidats`)).toEqual([
      'Club Éole',
      'DURAND Paul',
      'MARTIN Anne',
    ]);
    expect(
      await noms(
        `/activites/${id}/candidats?sansEntreprises=true&recherche=eole`,
      ),
    ).toEqual([]);
    expect(await noms(`/activites/${id}/candidats?recherche=eole`)).toEqual([
      'Club Éole',
    ]);
    const ajout = await appel('post', `/activites/${id}/participations`, {
      Membres: [anne, paul, anne],
    }).expect(201);
    expect(ajout.body).toEqual({ Inscrits: 2 });
    const encore = await appel('post', `/activites/${id}/participations`, {
      Membres: [anne, club],
    }).expect(201);
    expect(encore.body).toEqual({ Inscrits: 1 });
    expect(await noms(`/activites/${id}/candidats`)).toEqual([]);

    const liste = (await appel('get', `/activites/${id}/participations`)).body;
    expect(liste.map((p: { NomComplet: string }) => p.NomComplet)).toEqual([
      'Club Éole',
      'DURAND Paul',
      'MARTIN Anne',
    ]);
    const ids = liste.map((p: { PK_UUID: string }) => p.PK_UUID);
    await appel('put', `/activites/${id}/participations/presence`, {
      Participations: ids.slice(1),
      Present: true,
    }).expect(204);
    const presents = (await appel('get', `/activites/${id}/participations`))
      .body;
    expect(presents.map((p: { Present: boolean }) => p.Present)).toEqual([
      false,
      true,
      true,
    ]);
    await appel('post', `/activites/${id}/participations/retirer`, {
      Participations: [ids[0]],
    }).expect(204);
    expect(await noms(`/activites/${id}/candidats`)).toEqual(['Club Éole']);
    expect((await appel('get', '/activites')).body[0].NbParticipations).toBe(2);
  });

  it('refuse un membre inconnu ou supprimé, une liste vide, une activité inconnue', async () => {
    const id = await activite();
    const parti = await membre({ Nom: 'Parti' });
    await appel('delete', `/membres/${parti}`).expect(204);
    await appel('post', `/activites/${id}/participations`, {
      Membres: [parti],
    }).expect(400);
    await appel('post', `/activites/${id}/participations`, {
      Membres: [],
    }).expect(400);
    await appel('post', `/activites/${id}/participations`, {
      Membres: ['pas-un-id'],
    }).expect(400);
    await appel('get', `/activites/${'F'.repeat(32)}/candidats`).expect(404);
    expect(await prisma.participations.count()).toBe(0);
  });

  it('gère les participations depuis la fiche du membre', async () => {
    const yoga = await activite({ DateDebut: '2026-01-10' });
    const futur = await activite({
      Code: 'FUTUR',
      DateDebut: '2999-01-01',
      DateFin: null,
    });
    const cours = await activite({ Code: 'COURS', Prestation: true, Duree: 2 });
    const anne = await membre({ Nom: 'Martin', Prenom: 'Anne' });
    const url = `/membres/${anne}/participations`;
    await appel('post', url, { ActiviteUUID: yoga }).expect(204);
    await appel('post', url, { ActiviteUUID: yoga }).expect(409);
    await appel('post', url, { ActiviteUUID: futur }).expect(204);
    await appel('post', url, {
      ActiviteUUID: cours,
      DatePresta: '2026-03-01',
      Detail: '  cours  particulier ',
      Present: true,
    }).expect(204);
    await appel('post', url, {
      ActiviteUUID: cours,
      DatePresta: '2026-03-08',
    }).expect(204);
    await appel('post', url, { ActiviteUUID: 'A'.repeat(32) }).expect(404);
    await appel('post', url, {
      ActiviteUUID: cours,
      DatePresta: '2026-02-30',
    }).expect(400);

    const { body } = await appel('get', url).expect(200);
    expect(body.NbAbsences).toBe(1); // YOGA commencé, non présent ; FUTUR pas encore commencé
    expect(
      body.Participations.map(
        (p: { Code: string; DatePresta: string | null }) =>
          `${p.Code} ${p.DatePresta}`,
      ),
    ).toEqual([
      'FUTUR 2999-01-01',
      'COURS 2026-03-08',
      'COURS 2026-03-01',
      'YOGA 2026-01-10',
    ]);
    expect(body.Participations[2]).toMatchObject({
      Detail: 'cours particulier',
      Present: true,
      Prestation: true,
      Duree: 2,
    });

    const idYoga = body.Participations[3].PK_UUID as string;
    await appel('put', `${url}/${idYoga}`, { Present: true }).expect(204);
    expect((await appel('get', url)).body.NbAbsences).toBe(0);
    const autre = await membre({ Nom: 'Autre' });
    await appel('put', `/membres/${autre}/participations/${idYoga}`, {
      Present: false,
    }).expect(404);
    await appel('delete', `/membres/${autre}/participations/${idYoga}`).expect(
      404,
    );
    await appel('delete', `${url}/${idYoga}`).expect(204);
    expect((await appel('get', url)).body.Participations).toHaveLength(3);
    await appel('delete', `/membres/${anne}`).expect(204);
    expect(await prisma.participations.count()).toBe(0);
  });
});
