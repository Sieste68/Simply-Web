import { randomBytes } from 'node:crypto';
import { mkdtemp, readdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configurerApplication } from '../src/configurer-application';
import { PrismaService } from '../src/prisma/prisma.service';
import { pause } from '../src/sauvegardes/pause';
import { MIGRATIONS_AJOUT_SEUL } from '../src/sauvegardes/restauration';

// Ces tests VIDENT des tables : base dédiée obligatoire, dont le nom finit par _test
const url = process.env.DATABASE_URL_TEST ?? '';

if (!url || !new URL(url).pathname.endsWith('_test')) {
  throw new Error(
    'DATABASE_URL_TEST doit désigner une base dont le nom finit par _test',
  );
}

const PHRASE = 'la pluie tombe sur le toit';
const ETAT = '/parametres/sauvegardes/restauration';

/** Restauration depuis l'écran (23/12/2026). */
describe('Restauration par l’écran (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let config: ConfigService;
  let racine: string;
  let sauvegardes: string;
  let fichierEnv: string;
  let cleOrigine: string;
  let admin: string;
  let simple: string;
  let nomSauvegarde: string;

  const http = () => request(app.getHttpServer());
  const connecter = async (Initiales: string) => {
    const reponse = await http()
      .post('/connexion')
      .send({ Initiales, MotDePasse: 'Secret-2026!x' })
      .expect(200);
    return reponse.headers['set-cookie'][0].split(';')[0];
  };
  const fiche = (Initiales: string) => ({
    Initiales,
    Nom: 'Dupont',
    Prenom: 'Jean',
    Email: 'jd@exemple.fr',
    MotDePasse: 'Secret-2026!x',
    Confirmation: 'Secret-2026!x',
  });
  const membres = async () =>
    (
      await prisma.membres.findMany({
        where: { DateSuppression: null },
        select: { Nom: true },
        orderBy: { Nom: 'asc' },
      })
    ).map((m) => m.Nom);
  /** Attend la fin de la restauration, lue sans connexion (sessions effacées). */
  const attendreFin = async () => {
    for (let i = 0; i < 300; i++) {
      const { body } = await http().get(ETAT).expect(200);
      if (body.Etape === 'terminee' || body.Etape === 'erreur') return body;
      await new Promise((ok) => setTimeout(ok, 100));
    }

    throw new Error('Restauration trop longue');
  };

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    cleOrigine = randomBytes(32).toString('base64');
    process.env.CLE_CHIFFREMENT = cleOrigine;
    process.env.SAUVEGARDE_AUTO = 'non';
    racine = await mkdtemp(join(tmpdir(), 'simplyweb-restauration-'));
    sauvegardes = join(racine, 'sauvegardes');
    process.env.DOSSIER_FICHIERS = join(racine, 'fichiers');
    process.env.DOSSIER_SAUVEGARDES = sauvegardes;
    // Jamais le .env du projet : la clé pourrait y être remplacée
    fichierEnv = join(racine, 'simplyasso.env');
    process.env.FICHIER_ENV = fichierEnv;
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    configurerApplication(app);
    await app.init();
    prisma = app.get(PrismaService);
    config = app.get(ConfigService);

    await prisma.xSessions.deleteMany();
    await prisma.xTentatives.deleteMany();
    await prisma.xUtilisateurs.deleteMany();
    await prisma.xData.deleteMany();
    await prisma.membres.updateMany({
      data: { Regroupement: null, Famille: null },
    });
    await prisma.membres.deleteMany();
    await http()
      .post('/premier-utilisateur')
      .send({ ...fiche('AD'), ConditionsAcceptees: true })
      .expect(201);
    admin = await connecter('AD');
    await http()
      .post('/utilisateurs')
      .set('Cookie', admin)
      .send(fiche('US'))
      .expect(201);
    simple = await connecter('US');
    await http()
      .post('/parametres/sauvegardes/cle')
      .set('Cookie', admin)
      .send({ Phrase: PHRASE, Confirmation: PHRASE })
      .expect(201);
    await http()
      .post('/membres')
      .set('Cookie', admin)
      .send({ Actif: true, Nom: 'Avant', Prenom: 'Essai' })
      .expect(201);
    await http()
      .post('/parametres/sauvegardes/maintenant')
      .set('Cookie', admin)
      .expect(200);
    [nomSauvegarde] = (await readdir(sauvegardes)).filter((n) =>
      n.endsWith('.sauvegarde'),
    );
  });

  afterAll(async () => {
    pause.active = false;
    await app?.close();
    delete process.env.FICHIER_ENV;
  });

  it('réserve le contrôle, le dépôt et le lancement aux administrateurs', async () => {
    const corps = { Nom: nomSauvegarde, Phrase: PHRASE };
    await http()
      .post(`${ETAT}/controle`)
      .set('Cookie', simple)
      .send(corps)
      .expect(403);
    await http()
      .post(ETAT)
      .set('Cookie', simple)
      .send({ ...corps, Confirmation: 'REMPLACER' })
      .expect(403);
    await http()
      .post(`${ETAT}/depot`)
      .set('Cookie', simple)
      .attach('fichier', Buffer.from('x'), 'x.sauvegarde')
      .expect(403);
    await http().post(`${ETAT}/controle`).send(corps).expect(401);
  });

  it('contrôle la phrase et donne la date avant de confirmer', async () => {
    await http()
      .post(`${ETAT}/controle`)
      .set('Cookie', admin)
      .send({ Nom: nomSauvegarde, Phrase: 'pas la bonne phrase' })
      .expect(400);
    const { body } = await http()
      .post(`${ETAT}/controle`)
      .set('Cookie', admin)
      .send({ Nom: nomSauvegarde, Phrase: PHRASE })
      .expect(200);
    expect(Number.isNaN(Date.parse(body.Date))).toBe(false);
    expect(body.Securite).toBe(true);
    await http()
      .post(`${ETAT}/controle`)
      .set('Cookie', admin)
      .send({ Nom: '../.env', Phrase: PHRASE })
      .expect(400);
  });

  it('accepte une sauvegarde envoyée, refuse un autre fichier', async () => {
    const contenu = await readFile(join(sauvegardes, nomSauvegarde));
    const { body } = await http()
      .post(`${ETAT}/depot`)
      .set('Cookie', admin)
      .attach('fichier', contenu, 'ma sauvegarde.sauvegarde')
      .expect(201);
    expect(body.Nom).toMatch(/^depot-\d{4}-\d{2}-\d{2}-\d{6}\.sauvegarde$/);
    expect(await readFile(join(sauvegardes, body.Nom))).toEqual(contenu);
    await http()
      .post(`${ETAT}/depot`)
      .set('Cookie', admin)
      .attach('fichier', Buffer.from('pas une sauvegarde'), 'x.sauvegarde')
      .expect(400);
  });

  it('met le logiciel en pause : seules les données refusent, l’état répond', async () => {
    pause.active = true;

    try {
      const refus = await http()
        .get('/membres')
        .set('Cookie', admin)
        .expect(503);
      expect(refus.body.restauration).toBe(true);
      await http().get(ETAT).expect(200);
    } finally {
      pause.active = false;
    }
  });

  it('exige REMPLACER, puis restaure : données, sessions, sauvegarde de sécurité, trace', async () => {
    await http()
      .post('/membres')
      .set('Cookie', admin)
      .send({ Actif: true, Nom: 'Apres', Prenom: 'Essai' })
      .expect(201);
    expect(await membres()).toEqual(['APRES', 'AVANT']);

    await http()
      .post(ETAT)
      .set('Cookie', admin)
      .send({ Nom: nomSauvegarde, Phrase: PHRASE, Confirmation: 'oui' })
      .expect(400);
    const lance = await http()
      .post(ETAT)
      .set('Cookie', admin)
      .send({ Nom: nomSauvegarde, Phrase: PHRASE, Confirmation: 'REMPLACER' })
      .expect(202);
    expect(lance.body.Etape).toBe('verification');

    const fin = await attendreFin();
    expect(fin.Etape).toBe('terminee');
    expect(fin.Resultat.CleRemplacee).toBe(false);
    expect(fin.Resultat.Securite).toMatch(/^avant-restauration-/);
    expect(fin.Total).toBeGreaterThan(0);
    expect(fin.Fait).toBe(fin.Total);

    expect(await membres()).toEqual(['AVANT']);
    // Tout le monde est déconnecté
    await http().get('/membres').set('Cookie', admin).expect(401);
    expect(await readdir(sauvegardes)).toContain(fin.Resultat.Securite);
    const trace = await prisma.xData.findFirst({
      where: { XNom: 'Restauration' },
    });
    expect(trace?.XAlpha).toBe(nomSauvegarde);
    expect(trace?.XObjet).toMatchObject({ Par: 'AD', CleRemplacee: false });
    // La sauvegarde de sécurité contient l'état d'avant : elle se restaure à son tour
    admin = await connecter('AD');
    await http()
      .post(ETAT)
      .set('Cookie', admin)
      .send({
        Nom: fin.Resultat.Securite,
        Phrase: PHRASE,
        Confirmation: 'REMPLACER',
      })
      .expect(202);
    expect((await attendreFin()).Etape).toBe('terminee');
    expect(await membres()).toEqual(['APRES', 'AVANT']);
    admin = await connecter('AD');
  });

  it('reprend la clé de chiffrement de la sauvegarde si elle diffère', async () => {
    const autre = randomBytes(32).toString('base64');
    config.set('CLE_CHIFFREMENT', autre);
    await writeFile(fichierEnv, `AUTRE=1\nCLE_CHIFFREMENT=${autre}\n`);

    await http()
      .post(ETAT)
      .set('Cookie', admin)
      .send({ Nom: nomSauvegarde, Phrase: PHRASE, Confirmation: 'REMPLACER' })
      .expect(202);
    const fin = await attendreFin();
    expect(fin.Etape).toBe('terminee');
    expect(fin.Resultat.CleRemplacee).toBe(true);
    expect(config.get('CLE_CHIFFREMENT')).toBe(cleOrigine);
    expect(await readFile(fichierEnv, 'utf8')).toBe(
      `AUTRE=1\nCLE_CHIFFREMENT=${cleOrigine}\n`,
    );
    // L'ancien fichier est gardé à côté
    const copies = (await readdir(racine)).filter((n) =>
      n.startsWith('simplyasso.env.avant-restauration-'),
    );
    expect(copies).toHaveLength(1);
  });

  it('restaure une sauvegarde plus ancienne si les migrations en plus ne font qu’ajouter', async () => {
    const ESSAI = '29991231000000_essai_ajout';
    const ajoutSeul = MIGRATIONS_AJOUT_SEUL as Set<string>;
    admin = await connecter('AD');
    const avant = await readdir(sauvegardes);
    const etatAvant = await membres();
    await http()
      .post('/parametres/sauvegardes/maintenant')
      .set('Cookie', admin)
      .expect(200);
    const [ancienne] = (await readdir(sauvegardes)).filter(
      (n) => !avant.includes(n) && n.endsWith('.sauvegarde'),
    );
    expect(ancienne).toBeDefined();
    const lancer = async () => {
      admin = await connecter('AD');
      await http()
        .post(ETAT)
        .set('Cookie', admin)
        .send({ Nom: ancienne, Phrase: PHRASE, Confirmation: 'REMPLACER' })
        .expect(202);
      return attendreFin();
    };

    // La base « passe » à une version plus récente : une colonne obligatoire avec valeur par défaut
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "Membres" ADD COLUMN "EssaiAjout" VARCHAR(10) NOT NULL DEFAULT 'défaut'`,
    );
    await prisma.$executeRawUnsafe(
      `INSERT INTO "_prisma_migrations" (id, checksum, migration_name, started_at, finished_at, applied_steps_count)
       VALUES ('essai-ajout', '0', '${ESSAI}', now(), now(), 1)`,
    );

    try {
      // Migration non déclarée « ajout seul » : refus, rien de modifié
      const refus = await lancer();
      expect(refus.Etape).toBe('erreur');
      expect(refus.Message).toContain('plus ancienne');
      expect(refus.Message).toContain(ESSAI);
      expect(refus.RienModifie).toBe(true);

      ajoutSeul.add(ESSAI);
      const fin = await lancer();
      expect(fin.Etape).toBe('terminee');
      // Colonne absente de la sauvegarde : valeur par défaut
      const valeurs = await prisma.$queryRawUnsafe<{ v: string }[]>(
        `SELECT DISTINCT "EssaiAjout" AS v FROM "Membres"`,
      );
      expect(valeurs).toEqual([{ v: 'défaut' }]);
      expect(await membres()).toEqual(etatAvant);
    } finally {
      ajoutSeul.delete(ESSAI);
      await prisma.$executeRawUnsafe(
        `DELETE FROM "_prisma_migrations" WHERE migration_name = '${ESSAI}'`,
      );
      await prisma.$executeRawUnsafe(
        `ALTER TABLE "Membres" DROP COLUMN IF EXISTS "EssaiAjout"`,
      );
      admin = await connecter('AD');
    }
  });
});
