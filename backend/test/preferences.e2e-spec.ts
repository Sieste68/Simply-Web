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

describe('Préférences de colonnes (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const fiche = (Initiales: string) => ({
    Initiales,
    Nom: 'Dupont',
    Prenom: 'Jean',
    Email: 'jd@exemple.fr',
    MotDePasse: 'Secret-2026!x',
    Confirmation: 'Secret-2026!x',
  });
  const http = () => request(app.getHttpServer());
  const connecter = async (Initiales: string) => {
    const reponse = await http()
      .post('/connexion')
      .send({ Initiales, MotDePasse: 'Secret-2026!x' })
      .expect(200);
    return {
      cookie: reponse.headers['set-cookie'][0].split(';')[0] as string,
      id: reponse.body.PK_UUID as string,
    };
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
  });

  afterAll(async () => {
    await prisma?.xData.deleteMany();
    await app?.close();
  });

  it('garde les colonnes de chaque utilisateur, effacées avec lui', async () => {
    await http().get('/preferences/colonnes/membres').expect(401);
    await http()
      .post('/premier-utilisateur')
      .send({ ...fiche('AD'), ConditionsAcceptees: true })
      .expect(201);
    const admin = await connecter('AD');
    await http()
      .post('/utilisateurs')
      .set('Cookie', admin.cookie)
      .send(fiche('US'))
      .expect(201);
    const simple = await connecter('US');
    const lire = (cookie: string, liste = 'membres') =>
      http().get(`/preferences/colonnes/${liste}`).set('Cookie', cookie);
    const ecrire = (cookie: string, Colonnes: unknown) =>
      http()
        .put('/preferences/colonnes/membres')
        .set('Cookie', cookie)
        .send({ Colonnes });

    expect((await lire(admin.cookie).expect(200)).body).toEqual({
      Colonnes: null,
    });
    await lire(admin.cookie, 'inconnue').expect(404);
    await ecrire(admin.cookie, ['Nom', 'sans espace!']).expect(400);
    expect(
      (await ecrire(admin.cookie, ['Nom', 'Ville', 'Nom']).expect(200)).body,
    ).toEqual({ Colonnes: ['Nom', 'Ville'] });
    await ecrire(simple.cookie, ['Telephone']).expect(200);
    expect((await lire(admin.cookie)).body.Colonnes).toEqual(['Nom', 'Ville']);
    expect((await lire(simple.cookie)).body.Colonnes).toEqual(['Telephone']);
    // Chaque liste a son choix, dans la même fiche
    await http()
      .put('/preferences/colonnes/caisse')
      .set('Cookie', admin.cookie)
      .send({ Colonnes: ['Date', 'Recette'] })
      .expect(200);
    expect((await lire(admin.cookie, 'caisse')).body.Colonnes).toEqual([
      'Date',
      'Recette',
    ]);
    expect((await lire(admin.cookie)).body.Colonnes).toEqual(['Nom', 'Ville']);
    for (const liste of [
      'factures',
      'activites',
      'ecranMembres',
      'ecranProspects',
      'prospects',
      'ecranCaisse',
      'ecranUtilisateurs',
    ]) {
      expect((await lire(admin.cookie, liste).expect(200)).body).toEqual({
        Colonnes: null,
      });
    }
    // Liste vide : aucune colonne retenue, différent de « jamais choisi »
    await ecrire(simple.cookie, []).expect(200);
    expect((await lire(simple.cookie)).body.Colonnes).toEqual([]);

    await http()
      .delete(`/utilisateurs/${simple.id}`)
      .set('Cookie', admin.cookie)
      .expect(204);
    expect(await prisma.xData.count({ where: { XType: 'Préférences' } })).toBe(
      1,
    );
  });
});
