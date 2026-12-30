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

describe('Groupes (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let cookie: string;

  const http = () => request(app.getHttpServer());
  const get = (chemin: string) => http().get(chemin).set('Cookie', cookie);
  const post = (chemin: string, corps: object = {}) =>
    http().post(chemin).set('Cookie', cookie).send(corps);
  const put = (chemin: string, corps: object) =>
    http().put(chemin).set('Cookie', cookie).send(corps);
  const membre = async (Nom: string, autres: object = {}) =>
    (await post('/membres', { Actif: true, Nom, ...autres }).expect(201)).body
      .PK_UUID as string;
  const noms = async (chemin: string) =>
    (await get(chemin).expect(200)).body.map(
      (m: { NomComplet: string }) => m.NomComplet,
    );

  const vider = async () => {
    await prisma.associations.deleteMany();
    await prisma.groupes.deleteMany();
    await prisma.adresses.deleteMany();
    await prisma.contacts.deleteMany();
    await prisma.infoBancaire.deleteMany();
    await prisma.interactions.deleteMany();
    await prisma.documents.deleteMany();
    await prisma.reglements.deleteMany();
    await prisma.lignesFacture.deleteMany();
    await prisma.lignesDevis.deleteMany();
    await prisma.$executeRaw`UPDATE "Factures" SET "FactureOrigineUUID" = NULL, "DeduiteDansUUID" = NULL`;
    await prisma.factures.deleteMany();
    await prisma.devis.deleteMany();
    await prisma.participations.deleteMany();
    await prisma.destinataires.deleteMany();
    await prisma.messages.deleteMany();
    await prisma.cA_Membres.deleteMany();
    await prisma.membres.updateMany({
      data: { Regroupement: null, Famille: null },
    });
    await prisma.membres.deleteMany();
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
    await vider();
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
    await vider();
    await app?.close();
  });

  it('exige une connexion', async () => {
    await http().get('/groupes').expect(401);
    await http().post('/groupes').send({ Nom: 'A' }).expect(401);
  });

  it('crée, renomme, duplique et supprime un groupe ; nom unique', async () => {
    const { body: g } = await post('/groupes', { Nom: '  Bénévoles ' }).expect(
      201,
    );
    expect(g).toMatchObject({ Nom: 'Bénévoles', NbMembres: 0 });
    await post('/groupes', { Nom: 'BENEVOLES' }).expect(409);
    await post('/groupes', { Nom: '   ' }).expect(400);

    const a = await membre('Alpha');
    const b = await membre('Beta');
    expect(
      (
        await post(`/groupes/${g.PK_UUID}/membres`, {
          Membres: [a, b, a],
        }).expect(200)
      ).body,
    ).toEqual({ Ajoutes: 2 });
    expect(
      (
        await post(`/groupes/${g.PK_UUID}/membres`, { Membres: [a] }).expect(
          200,
        )
      ).body,
    ).toEqual({ Ajoutes: 0 });

    const { body: copie } = await post(`/groupes/${g.PK_UUID}/duplication`, {
      Nom: 'Équipe A',
    }).expect(201);
    expect(copie.NbMembres).toBe(2);
    await put(`/groupes/${copie.PK_UUID}`, { Nom: 'bénévoles' }).expect(409);
    await put(`/groupes/${copie.PK_UUID}`, { Nom: 'Équipe B' }).expect(200);

    expect(
      (await get('/groupes').expect(200)).body.map(
        (x: { Nom: string; NbMembres: number }) => `${x.Nom}:${x.NbMembres}`,
      ),
    ).toEqual(['Bénévoles:2', 'Équipe B:2']);

    await http()
      .delete(`/groupes/${g.PK_UUID}`)
      .set('Cookie', cookie)
      .expect(204);
    expect(await prisma.associations.count()).toBe(2);
    expect(await prisma.membres.count()).toBe(2);
    await get(`/groupes/${g.PK_UUID}/membres`).expect(404);
  });

  it('liste, retire, filtre la liste des membres ; membre supprimé retiré', async () => {
    const { body: g } = await post('/groupes', { Nom: 'Chorale' }).expect(201);
    const a = await membre('Alpha');
    const b = await membre('Beta');
    await membre('Gamma');
    await post(`/groupes/${g.PK_UUID}/membres`, { Membres: [a, b] }).expect(
      200,
    );
    expect(await noms(`/groupes/${g.PK_UUID}/membres`)).toEqual([
      'ALPHA',
      'BETA',
    ]);
    expect(await noms(`/membres?groupe=${g.PK_UUID}`)).toEqual([
      'ALPHA',
      'BETA',
    ]);
    expect(
      await noms(`/membres/details?groupe=${g.PK_UUID}&recherche=bet`),
    ).toEqual(['BETA']);
    await get('/membres?groupe=pas-un-id').expect(400);
    // Colonne Groupes de la liste, de l'impression et de l'export
    const { body: g2 } = await post('/groupes', { Nom: 'Bureau' }).expect(201);
    await post(`/groupes/${g2.PK_UUID}/membres`, { Membres: [a] }).expect(200);
    const groupesDe = async (url: string) =>
      Object.fromEntries(
        (
          (await get(url).expect(200)).body as {
            NomComplet: string;
            Groupes: string[];
          }[]
        ).map((m) => [m.NomComplet, m.Groupes]),
      );
    for (const url of ['/membres', '/membres/details'])
      expect(await groupesDe(url)).toEqual({
        ALPHA: ['Bureau', 'Chorale'],
        BETA: ['Chorale'],
        GAMMA: [],
      });
    await http()
      .delete(`/groupes/${g2.PK_UUID}`)
      .set('Cookie', cookie)
      .expect(204);

    expect(
      (
        await post(`/groupes/${g.PK_UUID}/membres/retrait`, {
          Membres: [a],
        }).expect(200)
      ).body,
    ).toEqual({ Retires: 1 });

    await http().delete(`/membres/${b}`).set('Cookie', cookie).expect(204);
    expect(await noms(`/groupes/${g.PK_UUID}/membres`)).toEqual([]);
    expect((await get('/groupes')).body[0].NbMembres).toBe(0);
    await post(`/groupes/${g.PK_UUID}/membres`, { Membres: [b] }).expect(200);
    expect((await get('/groupes')).body[0].NbMembres).toBe(0);
  });
});
