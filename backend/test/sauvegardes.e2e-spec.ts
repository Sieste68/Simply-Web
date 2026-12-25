import { randomBytes } from 'node:crypto';
import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configurerApplication } from '../src/configurer-application';
import { PrismaService } from '../src/prisma/prisma.service';
import { ouvrirPrivee } from '../src/sauvegardes/cles';
import { nomAuto } from '../src/sauvegardes/conservation';
import { lireEnTete } from '../src/sauvegardes/format';
import {
  incompatibilite,
  RestaurationImpossible,
  restaurer,
  verifierSauvegarde,
} from '../src/sauvegardes/restauration';
import { SauvegardesService } from '../src/sauvegardes/sauvegardes.service';

// Ces tests VIDENT des tables : base dédiée obligatoire, dont le nom finit par _test
const url = process.env.DATABASE_URL_TEST ?? '';

if (!url || !new URL(url).pathname.endsWith('_test')) {
  throw new Error(
    'DATABASE_URL_TEST doit désigner une base dont le nom finit par _test',
  );
}

const PHRASE = 'le chat dort sur le clavier';

describe('Sauvegardes (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let service: SauvegardesService;
  let cookie: string;
  let racine: string;
  let fichiers: string;
  let sauvegardes: string;

  const http = () => request(app.getHttpServer());
  const binaire = (r: request.Test) =>
    r.buffer(true).parse((res, fin) => {
      const morceaux: Buffer[] = [];
      res.on('data', (m: Buffer) => morceaux.push(m));
      res.on('end', () => fin(null, Buffer.concat(morceaux)));
    });

  const connecter = async () => {
    const reponse = await http()
      .post('/connexion')
      .send({ Initiales: 'JD', MotDePasse: 'Secret-2026!x' })
      .expect(200);
    cookie = reponse.headers['set-cookie'][0].split(';')[0];
  };

  /** Empreinte de tout le contenu de chaque table (ordre des lignes indifférent). */
  const empreinteBase = async () => {
    const tables = await prisma.$queryRaw<{ nom: string }[]>`
      SELECT table_name::text AS nom FROM information_schema.tables
      WHERE table_schema = current_schema() AND table_type = 'BASE TABLE'
        AND table_name NOT IN ('_prisma_migrations', 'XSessions', 'XTentatives', 'XCodes')
      ORDER BY 1`;
    const resultat: Record<string, string> = {};

    for (const { nom } of tables) {
      const [{ e }] = await prisma.$queryRawUnsafe<{ e: string | null }[]>(
        `SELECT md5(string_agg(t::text, '|' ORDER BY t::text)) AS e FROM "${nom}" t`,
      );
      resultat[nom] = e ?? '';
    }

    return resultat;
  };

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    process.env.CLE_CHIFFREMENT = randomBytes(32).toString('base64');
    process.env.SAUVEGARDE_AUTO = 'non';
    racine = await mkdtemp(join(tmpdir(), 'simplyweb-sauvegardes-'));
    fichiers = join(racine, 'fichiers');
    sauvegardes = join(racine, 'partage', 'sauvegardes');
    process.env.DOSSIER_FICHIERS = fichiers;
    process.env.DOSSIER_SAUVEGARDES = sauvegardes;
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    configurerApplication(app);
    await app.init();
    prisma = app.get(PrismaService);
    service = app.get(SauvegardesService);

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
    await connecter();
  });

  afterAll(async () => {
    await app?.close();
    await rm(racine, { recursive: true, force: true });
  });

  it('exige une connexion', async () => {
    await http().get('/parametres/sauvegardes').expect(401);
    await http().get('/parametres/sauvegardes/telechargement').expect(401);
    await http().post('/parametres/sauvegardes/cle').send({}).expect(401);
  });

  it('ne sauvegarde rien tant que la phrase n’est pas choisie', async () => {
    const etat = await http()
      .get('/parametres/sauvegardes')
      .set('Cookie', cookie)
      .expect(200);
    expect(etat.body).toMatchObject({
      Cle: { Active: false },
      Dossier: sauvegardes,
      Auto: false,
      Fichiers: [],
      Regle: { Jours: 7, Semaines: 4, Mois: 12 },
    });
    await http()
      .get('/parametres/sauvegardes/telechargement')
      .set('Cookie', cookie)
      .expect(409);
    const auto = await http()
      .post('/parametres/sauvegardes/maintenant')
      .set('Cookie', cookie)
      .expect(200);
    expect(auto.body.Resultat).toBe('sans-cle');
  });

  it('choisit la phrase une seule fois, sans la garder', async () => {
    const creer = (Phrase: string, Confirmation = Phrase) =>
      http()
        .post('/parametres/sauvegardes/cle')
        .set('Cookie', cookie)
        .send({ Phrase, Confirmation });
    await creer('trop courte').expect(400);
    await creer(PHRASE, `${PHRASE}!`).expect(400);
    const cle = await creer(PHRASE).expect(201);
    expect(cle.body).toMatchObject({ Active: true, Par: 'JD' });
    expect(cle.body.Empreinte).toMatch(/^[0-9A-F]{16}$/);
    await creer('une autre phrase bien longue').expect(409);

    const fiche = await prisma.xData.findFirstOrThrow({
      where: { XNom: 'Sauvegardes' },
    });
    expect(JSON.stringify(fiche)).not.toContain('chat');

    const verifier = (Phrase: string) =>
      http()
        .post('/parametres/sauvegardes/cle/verification')
        .set('Cookie', cookie)
        .send({ Phrase })
        .expect(200);
    expect((await verifier(PHRASE)).body.Correcte).toBe(true);
    expect((await verifier('le chien dort sur le clavier')).body.Correcte).toBe(
      false,
    );
  });

  it('télécharge une sauvegarde chiffrée et la restaure à l’identique', async () => {
    // Données de chaque sorte : json, réel, date, booléen, nul, bytea, montant, texte accentué
    await prisma.xData.create({
      data: {
        PK_UUID: 'A'.repeat(32),
        XNom: 'Essai « sauvegarde » é',
        XType: 'Essai',
        XValeur: 0.1 + 0.2,
        XDate: new Date('2026-02-28'),
        XBool: true,
        XObjet: { Liste: [1, 'deux', null], Imbrique: { Vrai: true } },
      },
    });
    await prisma.$executeRaw`INSERT INTO "InfoBancaire" ("PK_UUID", "Infos")
      VALUES (${'B'.repeat(32)}, ${Buffer.from([0, 1, 2, 255, 92, 39])})`;
    await prisma.$executeRaw`INSERT INTO "Caisse" ("PK_UUID", "MontantTTC", "MontantHT", "Recette", "DateEmission")
      VALUES (${'C'.repeat(32)}, 1234.56, 1234.5, true, DATE '2026-12-01')`;
    await mkdir(join(fichiers, 'photos', 'AB'), { recursive: true });
    await writeFile(join(fichiers, 'photos', 'AB', 'PHOTO'), 'image-avant');
    await writeFile(join(fichiers, 'racine.pdf'), randomBytes(5000));
    const avant = await empreinteBase();

    const reponse = await binaire(
      http()
        .get('/parametres/sauvegardes/telechargement')
        .set('Cookie', cookie)
        .expect(200),
    );
    expect(reponse.headers['content-disposition']).toMatch(
      /attachment; filename="simply-asso-\d{4}-\d{2}-\d{2}-\d{6}\.sauvegarde"/,
    );
    const contenu = reponse.body as Buffer;
    // Rien en clair : ni données, ni CLE_CHIFFREMENT
    expect(contenu.includes(Buffer.from('Essai'))).toBe(false);
    expect(
      contenu.includes(Buffer.from(process.env.CLE_CHIFFREMENT ?? '')),
    ).toBe(false);
    const fichier = join(racine, 'telechargee.sauvegarde');
    await writeFile(fichier, contenu);

    // Fichier temporaire effacé du serveur après l'envoi
    await new Promise((r) => setTimeout(r, 200));
    expect(
      (await readdir(tmpdir())).filter((n) => n.startsWith('simply-asso-')),
    ).toEqual([]);

    // Modifications après la sauvegarde
    await prisma.xData.delete({ where: { PK_UUID: 'A'.repeat(32) } });
    await prisma.xData.create({
      data: { PK_UUID: 'D'.repeat(32), XNom: 'Après', XType: 'Essai' },
    });
    await writeFile(join(fichiers, 'photos', 'AB', 'PHOTO'), 'image-apres');
    await writeFile(join(fichiers, 'nouveau.txt'), 'en trop');
    expect(await empreinteBase()).not.toEqual(avant);

    const { enTete } = await lireEnTete(fichier);
    const privee = await ouvrirPrivee(enTete.Privee, PHRASE);
    const lecture = await verifierSauvegarde(fichier, privee);
    expect(lecture.cle).toBe(process.env.CLE_CHIFFREMENT);
    expect(lecture.manifeste.Fichiers).toBe(2);

    // Base non vide : refusée sans --remplacer, rien de modifié
    await expect(
      restaurer({
        fichier,
        privee,
        prisma,
        lecture,
        dossierFichiers: fichiers,
        remplacer: false,
      }),
    ).rejects.toThrow(RestaurationImpossible);

    const resultat = await restaurer({
      fichier,
      privee,
      prisma,
      lecture,
      dossierFichiers: fichiers,
      remplacer: true,
    });
    expect(resultat.fichiers).toBe(2);
    expect(await empreinteBase()).toEqual(avant);
    expect(
      await readFile(join(fichiers, 'photos', 'AB', 'PHOTO'), 'utf8'),
    ).toBe('image-avant');
    expect(await readdir(fichiers)).toEqual(['photos', 'racine.pdf']);
    // Ancien dossier mis de côté, jamais effacé
    expect(resultat.ancienDossier).toMatch(/fichiers\.avant-restauration-/);
    expect(
      await readFile(join(resultat.ancienDossier ?? '', 'nouveau.txt'), 'utf8'),
    ).toBe('en trop');
    const [{ infos }] = await prisma.$queryRaw<{ infos: Buffer }[]>`
      SELECT "Infos" AS infos FROM "InfoBancaire" WHERE "PK_UUID" = ${'B'.repeat(32)}`;
    expect([...infos]).toEqual([0, 1, 2, 255, 92, 39]);
    const xdata = await prisma.xData.findUniqueOrThrow({
      where: { PK_UUID: 'A'.repeat(32) },
    });
    expect(xdata.XValeur).toBe(0.1 + 0.2);

    // Sessions vidées : il faut se reconnecter
    expect(await prisma.xSessions.count()).toBe(0);
    await connecter();
  });

  it('refuse un fichier modifié sans toucher à la base', async () => {
    const reponse = await binaire(
      http()
        .get('/parametres/sauvegardes/telechargement')
        .set('Cookie', cookie)
        .expect(200),
    );
    const contenu = Buffer.from(reponse.body as Buffer);
    const fichier = join(racine, 'abimee.sauvegarde');
    contenu[contenu.length - 100] ^= 1;
    await writeFile(fichier, contenu);
    const { enTete } = await lireEnTete(fichier);
    const privee = await ouvrirPrivee(enTete.Privee, PHRASE);
    await expect(verifierSauvegarde(fichier, privee)).rejects.toThrow(
      /abîmée ou modifiée/,
    );
  });

  it('refuse une sauvegarde d’une autre version du schéma', () => {
    const manifeste = {
      Application: 'Simply Asso Web' as const,
      Format: 1 as const,
      Date: '',
      Migrations: ['a', 'b'],
      Tables: { XData: 0 },
      Fichiers: 0,
    };
    expect(
      incompatibilite({ migrations: ['a'], tables: ['XData'] }, manifeste),
    ).toMatch(/plus récente/);
    expect(
      incompatibilite(
        { migrations: ['a', 'b', 'c'], tables: ['XData'] },
        manifeste,
      ),
    ).toMatch(/plus ancienne/);
    expect(
      incompatibilite({ migrations: null, tables: [] }, manifeste),
    ).toMatch(/migrate deploy/);
    expect(
      incompatibilite({ migrations: ['a', 'b'], tables: ['XData'] }, manifeste),
    ).toBeNull();
  });

  it('sauvegarde dans le dossier seulement si la base a changé, et applique la conservation', async () => {
    // Dix sauvegardes d'un même jour passé : seule la plus récente reste
    await mkdir(sauvegardes, { recursive: true });
    const anciennes = Array.from({ length: 10 }, (_, i) =>
      nomAuto(new Date(2026, 0, 10, 1, i)),
    );
    for (const n of anciennes) await writeFile(join(sauvegardes, n), '');
    await writeFile(join(sauvegardes, 'copie-manuelle.sauvegarde'), '');

    const maintenant = await http()
      .post('/parametres/sauvegardes/maintenant')
      .set('Cookie', cookie)
      .expect(200);
    expect(maintenant.body.Resultat).toBe('faite');
    const ordre = (a?: string, b?: string) =>
      String(a).localeCompare(String(b));
    const noms = (await readdir(sauvegardes)).sort(ordre);
    const faite = noms.find(
      (n) => n.startsWith('auto-') && !anciennes.includes(n),
    );
    expect(noms).toEqual(
      [
        anciennes[9],
        faite,
        'copie-manuelle.sauvegarde',
        '.etat-sauvegardes.json',
      ].sort(ordre),
    );
    expect(
      maintenant.body.Etat.Fichiers.map((f: { Nom: string }) => f.Nom),
    ).toContain(faite);
    expect(maintenant.body.Etat.Derniere).not.toBeNull();

    // Téléchargement d'une sauvegarde du dossier ; noms douteux refusés
    const telechargee = await binaire(
      http()
        .get(`/parametres/sauvegardes/fichiers/${faite}`)
        .set('Cookie', cookie)
        .expect(200),
    );
    expect((telechargee.body as Buffer).subarray(0, 10).toString()).toBe(
      'SIMPLYASSO',
    );
    await http()
      .get('/parametres/sauvegardes/fichiers/..%2F.env')
      .set('Cookie', cookie)
      .expect(404);

    // Le même jour : pas de seconde sauvegarde automatique
    expect(await service.auto()).toBe('deja-faite');

    // Le lendemain sans modification : rien (statistiques de PostgreSQL mises à jour en 10 s au plus)
    await new Promise((r) => setTimeout(r, 11_000));
    await service.auto(true);
    const etatFichier = join(sauvegardes, '.etat-sauvegardes.json');
    const etat = JSON.parse(await readFile(etatFichier, 'utf8')) as {
      Derniere: string;
    };
    const hier = (decalage: number) =>
      writeFile(
        etatFichier,
        JSON.stringify({
          ...etat,
          Derniere: new Date(Date.now() - decalage).toISOString(),
        }),
      );
    await hier(86_400_000);
    expect(await service.auto()).toBe('inchangee');

    // Modification : sauvegarde
    await prisma.xData.create({
      data: { PK_UUID: 'E'.repeat(32), XNom: 'Nouveau', XType: 'Essai' },
    });
    await new Promise((r) => setTimeout(r, 11_000));
    await hier(86_400_000);
    expect(await service.auto()).toBe('faite');
  }, 60_000);
});
