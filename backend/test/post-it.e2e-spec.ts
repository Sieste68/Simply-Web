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

/** Post-it partagés (23/12/2026). */
describe('Post-it (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const ancienneUrl = process.env.DATABASE_URL;
  const http = () => request(app.getHttpServer());

  const fiche = (Initiales: string, Prenom: string) => ({
    Initiales,
    Nom: 'Martin',
    Prenom,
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

  /** Administrateur AD, utilisateurs simples US et UD. */
  const troisUtilisateurs = async () => {
    await http()
      .post('/premier-utilisateur')
      .send({ ...fiche('AD', 'Anne'), ConditionsAcceptees: true })
      .expect(201);
    const ad = await connecter('AD');
    for (const [i, p] of [
      ['US', 'Ugo'],
      ['UD', 'Ulla'],
    ]) {
      await http()
        .post('/utilisateurs')
        .set('Cookie', ad)
        .send(fiche(i, p))
        .expect(201);
    }
    return { ad, us: await connecter('US'), ud: await connecter('UD') };
  };

  const options = async (ad: string, changements: object) => {
    const actuelles = (
      await http().get('/parametres/options').set('Cookie', ad).expect(200)
    ).body as object;
    await http()
      .put('/parametres/options')
      .set('Cookie', ad)
      .send({ ...actuelles, ...changements })
      .expect(200);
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

  it('écrire, lire : auteur, date, droits de chacun', async () => {
    const { ad, us } = await troisUtilisateurs();
    await http().get('/post-it').expect(401);
    const cree = await http()
      .post('/post-it')
      .set('Cookie', us)
      .send({ Texte: '  Réunion jeudi\nSalle B  ' })
      .expect(201);
    expect(cree.body).toMatchObject({
      Auteur: 'Ugo MARTIN',
      Texte: 'Réunion jeudi\nSalle B',
      Caduc: false,
      Masquee: false,
      Modifiable: true,
      Supprimable: true,
      ModifieeLe: null,
    });
    expect(cree.body.Quand).toMatch(/^\d\d\/\d\d\/\d{4} à \d\d:\d\d:\d\d$/);
    const fiche4D = await prisma.xData.findUniqueOrThrow({
      where: { PK_UUID: cree.body.PK_UUID },
    });
    expect(fiche4D).toMatchObject({
      XType: 'MsgNews',
      XNom: 'News de Ugo MARTIN',
    });

    const vue = await http().get('/post-it').set('Cookie', ad).expect(200);
    expect(vue.body).toHaveLength(1);
    expect(vue.body[0]).toMatchObject({ Modifiable: false, Supprimable: true });
  });

  it('correction par l’auteur seul ; caduque par tous ; suppression par l’auteur ou un administrateur', async () => {
    const { ad, us, ud } = await troisUtilisateurs();
    const { body: note } = await http()
      .post('/post-it')
      .set('Cookie', us)
      .send({ Texte: 'Clé du local chez Ugo' })
      .expect(201);

    await http()
      .put(`/post-it/${note.PK_UUID}`)
      .set('Cookie', ad)
      .send({ Texte: 'autre' })
      .expect(403);
    const corrigee = await http()
      .put(`/post-it/${note.PK_UUID}`)
      .set('Cookie', us)
      .send({ Texte: 'Clé du local chez Anne' })
      .expect(200);
    expect(corrigee.body.Texte).toBe('Clé du local chez Anne');
    expect(corrigee.body.ModifieeLe).not.toBeNull();

    await http()
      .put(`/post-it/${note.PK_UUID}/caduc`)
      .set('Cookie', ud)
      .send({ Caduc: true })
      .expect(200);
    expect((await http().get('/post-it').set('Cookie', us)).body).toHaveLength(
      0,
    );
    const tous = await http().get('/post-it?tous=oui').set('Cookie', us);
    expect(tous.body).toMatchObject([{ Caduc: true }]);

    await http()
      .delete(`/post-it/${note.PK_UUID}`)
      .set('Cookie', ud)
      .expect(403);
    await http()
      .delete(`/post-it/${note.PK_UUID}`)
      .set('Cookie', ad)
      .expect(204);
    await http()
      .delete(`/post-it/${note.PK_UUID}`)
      .set('Cookie', ad)
      .expect(404);
    const autre = await http()
      .post('/post-it')
      .set('Cookie', ud)
      .send({ Texte: 'à moi' })
      .expect(201);
    await http()
      .delete(`/post-it/${autre.body.PK_UUID}`)
      .set('Cookie', ud)
      .expect(204);
  });

  it('note plus vieille que le délai : masquée, visible dans « Tout voir » ; délai allongé : revient', async () => {
    const { ad, us } = await troisUtilisateurs();
    const { body: note } = await http()
      .post('/post-it')
      .set('Cookie', us)
      .send({ Texte: 'Ancienne' })
      .expect(201);
    const ilYa40Jours = new Date(Date.now() - 40 * 86_400_000)
      .toISOString()
      .slice(0, 10);
    await prisma.xData.update({
      where: { PK_UUID: note.PK_UUID },
      data: { XDate: new Date(ilYa40Jours) },
    });

    expect((await http().get('/post-it').set('Cookie', us)).body).toHaveLength(
      0,
    );
    expect(
      (await http().get('/post-it?tous=oui').set('Cookie', us)).body,
    ).toMatchObject([{ Masquee: true, Caduc: false }]);

    await options(ad, { PostItDelaiJours: 60 });
    expect((await http().get('/post-it').set('Cookie', us)).body).toMatchObject(
      [{ Masquee: false }],
    );
  });

  it('module désactivé : écriture refusée, lecture permise ; texte vide refusé', async () => {
    const { ad, us } = await troisUtilisateurs();
    await http()
      .post('/post-it')
      .set('Cookie', us)
      .send({ Texte: '   ' })
      .expect(400);
    await http()
      .post('/post-it')
      .set('Cookie', us)
      .send({ Texte: 'x'.repeat(5001) })
      .expect(400);
    await options(ad, { PostItActifs: false });
    const refus = await http()
      .post('/post-it')
      .set('Cookie', us)
      .send({ Texte: 'Bonjour' })
      .expect(409);
    expect(refus.body.message).toContain('désactivés');
    await http().get('/post-it').set('Cookie', us).expect(200);
  });
});
