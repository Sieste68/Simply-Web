import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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

/** Rôle administrateur (23/12/2026). */
describe('Administrateur (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const ancienneUrl = process.env.DATABASE_URL;

  const fiche = (Initiales: string, Administrateur?: boolean) => ({
    Initiales,
    Nom: 'Dupont',
    Prenom: 'Jean',
    Email: 'jd@exemple.fr',
    MotDePasse: 'Secret-2026!x',
    Confirmation: 'Secret-2026!x',
    ...(Administrateur === undefined ? {} : { Administrateur }),
  });
  const http = () => request(app.getHttpServer());
  const connecter = async (Initiales: string) => {
    const reponse = await http()
      .post('/connexion')
      .send({ Initiales, MotDePasse: 'Secret-2026!x' })
      .expect(200);
    return {
      cookie: reponse.headers['set-cookie'][0].split(';')[0],
      id: reponse.body.PK_UUID as string,
    };
  };

  /** Premier utilisateur (administrateur) et un utilisateur simple, connectés. */
  const deuxUtilisateurs = async () => {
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
    return { admin, simple: await connecter('US') };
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

  it("réserve l'édition complète du guide aux administrateurs, sans chemin détourné", async () => {
    const dossier = mkdtempSync(join(tmpdir(), 'guide-complet-'));
    mkdirSync(join(dossier, 'images'));
    writeFileSync(join(dossier, 'index.html'), '<p>édition administrateur</p>');
    writeFileSync(join(dossier, 'guide.css'), 'body{}');
    writeFileSync(join(dossier, 'images', 'sauvegardes.png'), 'png');
    writeFileSync(join(tmpdir(), 'hors-guide.html'), 'secret');
    const ancien = process.env.DOSSIER_GUIDE_COMPLET;
    process.env.DOSSIER_GUIDE_COMPLET = dossier;
    try {
      const { admin, simple } = await deuxUtilisateurs();
      await http().get('/guide-complet/index.html').expect(401);
      await http()
        .get('/guide-complet/index.html')
        .set('Cookie', simple.cookie)
        .expect(403);
      await http()
        .get('/guide-complet/images/sauvegardes.png')
        .set('Cookie', simple.cookie)
        .expect(403);
      const page = await http()
        .get('/guide-complet/index.html')
        .set('Cookie', admin.cookie)
        .expect(200);
      expect(page.headers['content-type']).toMatch(/^text\/html/);
      expect(page.headers['cache-control']).toBe('private, no-cache');
      expect(page.headers['content-security-policy']).toMatch(
        /default-src 'none'/,
      );
      expect(page.text).toContain('édition administrateur');
      await http()
        .get('/guide-complet/guide.css')
        .set('Cookie', admin.cookie)
        .expect(200)
        .expect('Content-Type', /^text\/css/);
      await http()
        .get('/guide-complet/images/sauvegardes.png')
        .set('Cookie', admin.cookie)
        .expect(200)
        .expect('Content-Type', 'image/png');
      // Noms hors de la liste admise ou fichier absent : 404, jamais un fichier hors du dossier
      for (const chemin of [
        '/guide-complet/..%2Fhors-guide.html',
        '/guide-complet/images/..%2F..%2Fhors-guide.html',
        '/guide-complet/absente.html',
        '/guide-complet/index.js',
        '/guide-complet/Index.html',
      ]) {
        await http().get(chemin).set('Cookie', admin.cookie).expect(404);
      }
    } finally {
      process.env.DOSSIER_GUIDE_COMPLET = ancien;
      rmSync(dossier, { recursive: true, force: true });
      rmSync(join(tmpdir(), 'hors-guide.html'), { force: true });
    }
  });

  it('le premier utilisateur est administrateur, les suivants non par défaut', async () => {
    const { admin, simple } = await deuxUtilisateurs();
    const lu = await http()
      .get('/utilisateur-courant')
      .set('Cookie', admin.cookie)
      .expect(200);
    expect(lu.body.Administrateur).toBe(true);
    const autre = await http()
      .get('/utilisateur-courant')
      .set('Cookie', simple.cookie)
      .expect(200);
    expect(autre.body.Administrateur).toBe(false);
    // Le premier utilisateur ne peut pas être créé non administrateur
    await prisma.xSessions.deleteMany();
    await prisma.xUtilisateurs.deleteMany();
    const premier = await http()
      .post('/premier-utilisateur')
      .send({ ...fiche('P1', false), ConditionsAcceptees: true })
      .expect(201);
    expect(premier.body.Administrateur).toBe(true);
  });

  it('réserve les réglages sensibles aux administrateurs, la lecture reste ouverte', async () => {
    const { admin, simple } = await deuxUtilisateurs();
    const options = await http()
      .get('/parametres/options')
      .set('Cookie', simple.cookie)
      .expect(200);

    for (const [methode, chemin, corps] of [
      ['put', '/parametres/options', options.body],
      ['put', '/parametres/inactivite', { Minutes: 15 }],
      ['put', '/parametres/messagerie', {}],
      ['post', '/parametres/messagerie/test', {}],
      ['put', '/parametres/plateforme', {}],
      ['post', '/parametres/plateforme/test', {}],
      ['put', '/parametres/recus-fiscaux', {}],
      ['delete', '/parametres/images/logo', undefined],
      ['post', '/parametres/sauvegardes/maintenant', {}],
      ['get', '/parametres/sauvegardes/telechargement', undefined],
      ['post', '/parametres/cle-sceaux', {}],
      ['post', '/utilisateurs', fiche('ZZ')],
    ] as const) {
      const requete = http()[methode](chemin).set('Cookie', simple.cookie);
      await (corps === undefined ? requete : requete.send(corps)).expect(403);
    }

    await http()
      .get('/parametres/association')
      .set('Cookie', simple.cookie)
      .expect(200);
    await http().get('/membres').set('Cookie', simple.cookie).expect(200);
    await http()
      .put('/parametres/options')
      .set('Cookie', admin.cookie)
      .send(options.body)
      .expect(200);
  });

  it('chacun gère sa fiche et son mot de passe, pas ceux des autres', async () => {
    const { admin, simple } = await deuxUtilisateurs();
    await http()
      .patch(`/utilisateurs/${simple.id}`)
      .set('Cookie', simple.cookie)
      .send({ Prenom: 'paul' })
      .expect(200);
    await http()
      .patch(`/utilisateurs/${simple.id}/mot-de-passe`)
      .set('Cookie', simple.cookie)
      .send({ MotDePasse: 'Secret-2026!x', Confirmation: 'Secret-2026!x' })
      .expect(204);
    await http()
      .patch(`/utilisateurs/${admin.id}`)
      .set('Cookie', simple.cookie)
      .send({ Prenom: 'pirate' })
      .expect(403);
    await http()
      .patch(`/utilisateurs/${admin.id}/mot-de-passe`)
      .set('Cookie', simple.cookie)
      .send({ MotDePasse: 'Pirate-2026!x', Confirmation: 'Pirate-2026!x' })
      .expect(403);
    await http()
      .delete(`/utilisateurs/${admin.id}`)
      .set('Cookie', simple.cookie)
      .expect(403);
    // Se donner le rôle soi-même : refusé
    await http()
      .patch(`/utilisateurs/${simple.id}`)
      .set('Cookie', simple.cookie)
      .send({ Administrateur: true })
      .expect(403);
  });

  it('donne et retire le rôle ; il reste toujours un administrateur', async () => {
    const { admin, simple } = await deuxUtilisateurs();
    // Dernier administrateur : ne peut se retirer le rôle
    await http()
      .patch(`/utilisateurs/${admin.id}`)
      .set('Cookie', admin.cookie)
      .send({ Administrateur: false })
      .expect(409);

    await http()
      .patch(`/utilisateurs/${simple.id}`)
      .set('Cookie', admin.cookie)
      .send({ Administrateur: true })
      .expect(200);
    // Le rôle vaut aussitôt, sans se reconnecter
    await http()
      .put('/parametres/inactivite')
      .set('Cookie', simple.cookie)
      .send({ Minutes: 20 })
      .expect(200);

    // Deux administrateurs : l'un peut retirer le rôle à l'autre
    await http()
      .patch(`/utilisateurs/${admin.id}`)
      .set('Cookie', simple.cookie)
      .send({ Administrateur: false })
      .expect(200);
    await http()
      .put('/parametres/inactivite')
      .set('Cookie', admin.cookie)
      .send({ Minutes: 15 })
      .expect(403);
    // Le seul administrateur restant ne peut être supprimé (ni par lui-même)
    await http()
      .delete(`/utilisateurs/${simple.id}`)
      .set('Cookie', simple.cookie)
      .expect(409);
  });

  it('un administrateur supprime un utilisateur simple', async () => {
    const { admin, simple } = await deuxUtilisateurs();
    await http()
      .delete(`/utilisateurs/${simple.id}`)
      .set('Cookie', admin.cookie)
      .expect(204);
  });

  it('version : lue par tous, recherche d’une nouvelle version réservée aux administrateurs', async () => {
    const { admin, simple } = await deuxUtilisateurs();
    await http().get('/version').expect(401);
    const etat = await http()
      .get('/version')
      .set('Cookie', simple.cookie)
      .expect(200);
    // Hors de l'image Docker ; jamais de lecture du registre pendant les tests
    expect(etat.body).toMatchObject({
      Installee: 'dev',
      Derniere: null,
      Nouvelle: false,
      Coupee: true,
    });
    await http()
      .get('/version/nouvelle')
      .set('Cookie', simple.cookie)
      .expect(403);
    await http()
      .get('/version/nouvelle?forcer=oui')
      .set('Cookie', admin.cookie)
      .expect(200);
  });
});
