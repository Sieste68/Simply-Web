import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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

const MOT_DE_PASSE = 'Secret-2026!x';
/** Image PNG de 1 × 1 point. */
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);
const NOM_LOGO = `${'D'.repeat(32)}-XImage.png`;

/** Export 4D réduit : configuration, logo, un post-it, un sceau, une préférence d'écran. */
const fiche = (champs: object) => ({
  PK_UUID: '',
  XNom: '',
  XType: '',
  XDate: null,
  XHeure: 0,
  XEntier: 0,
  XValeur: 0,
  XAlpha: '',
  XTexte: '',
  XTexteSup: '',
  XBool: false,
  XBoolSup: false,
  XDateSup: null,
  TailleBlob: 0,
  XObjet: null,
  XImage: null,
  XImageSup: null,
  XBlob: null,
  ...champs,
});
const FICHES = [
  fiche({
    PK_UUID: 'C'.repeat(32),
    XNom: 'Configuration',
    XType: 'Configuration',
    XObjet: {
      nom: 'Club Repris',
      Adresse1: '1 rue haute',
      CP: '68000',
      Ville: 'Colmar',
      emailAdress: 'club@exemple.fr',
      siret: '73282932000074',
      Windependant: false,
      horsChampTVA: true,
      moyenPaiement: '30',
      news_delais: '60',
      option_news_actifs: true,
      smtp: {
        host: 'smtp.exemple.fr',
        port: 465,
        user: 'club',
        password: 'secret',
      },
    },
  }),
  fiche({
    PK_UUID: 'D'.repeat(32),
    XNom: 'Logo',
    XType: 'Configuration',
    XImage: `images/${NOM_LOGO}`,
  }),
  fiche({
    PK_UUID: 'E'.repeat(32),
    XNom: 'News de Anne',
    XType: 'MsgNews',
    XAlpha: 'Anne',
    XDate: '2026-12-20',
    XTexte: '<b>Réunion</b> jeudi',
    XTexteSup: '20/12/2026 à 18:00:00',
  }),
  fiche({ PK_UUID: 'F'.repeat(32), XNom: 'Checksum', XDate: '2025-01-02' }),
  fiche({
    PK_UUID: '1'.repeat(32),
    XNom: 'LB XUtilisateursPE',
    XType: 'LBXUtilisateurs',
  }),
];
const XDATA = Buffer.from(
  JSON.stringify({
    Format: 'simplyasso-xdata',
    Version: 1,
    Le: '2026-12-25T09:41:39Z',
    Nombre: FICHES.length,
    Anomalies: [],
    Fiches: FICHES,
  }),
);

describe('Reprise des fiches XData de 4D (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let cookie: string;
  let dossier: string;

  const http = () => request(app.getHttpServer());
  const utilisateur = (Initiales: string, Administrateur?: boolean) => ({
    Initiales,
    Nom: 'Dupont',
    Prenom: 'Jean',
    Email: 'jd@exemple.fr',
    MotDePasse: MOT_DE_PASSE,
    Confirmation: MOT_DE_PASSE,
    ...(Administrateur === undefined ? {} : { Administrateur }),
  });
  const connecter = async (Initiales: string) =>
    (
      await http()
        .post('/connexion')
        .send({ Initiales, MotDePasse: MOT_DE_PASSE })
        .expect(200)
    ).headers['set-cookie'][0].split(';')[0] as string;
  /** Envoi du dossier export-xdata (champ « fichiers »). */
  const envoyer = (
    chemin: string,
    fichiers: [string, Buffer][] = [
      ['xdata.json', XDATA],
      [NOM_LOGO, PNG],
    ],
    avec = cookie,
  ) => {
    const r = http().post(chemin).set('Cookie', avec);
    for (const [nom, contenu] of fichiers) r.attach('fichiers', contenu, nom);
    return r;
  };

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    dossier = await mkdtemp(join(tmpdir(), 'reprise-'));
    process.env.DOSSIER_FICHIERS = dossier;
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    configurerApplication(app);
    await app.init();
    prisma = app.get(PrismaService);
  });

  const vider = async () => {
    await prisma.xSessions.deleteMany();
    await prisma.xTentatives.deleteMany();
    await prisma.xUtilisateurs.deleteMany();
    await prisma.$executeRaw`DELETE FROM "Membres"`;
    await prisma.xData.deleteMany();
  };

  beforeEach(async () => {
    await vider();
    await http()
      .post('/premier-utilisateur')
      .send({ ...utilisateur('JD'), ConditionsAcceptees: true })
      .expect(201);
    cookie = await connecter('JD');
  });

  afterAll(async () => {
    if (prisma) await vider();
    await app?.close();
    if (dossier) await rm(dossier, { recursive: true });
  });

  it('réservée aux administrateurs', async () => {
    await http().post('/reprise/xdata/analyse').expect(401);
    await http()
      .post('/utilisateurs')
      .set('Cookie', cookie)
      .send(utilisateur('NA', false))
      .expect(201);
    const autre = await connecter('NA');
    await envoyer('/reprise/xdata/analyse', undefined, autre).expect(403);
  });

  it('refuse un dossier sans xdata.json ou un autre fichier', async () => {
    await envoyer('/reprise/xdata/analyse', [[NOM_LOGO, PNG]]).expect(400);
    await envoyer('/reprise/xdata/analyse', [
      ['xdata.json', Buffer.from('{"Format":"autre"}')],
    ]).expect(400);
  });

  it('montre l’aperçu sans rien écrire, et signale le logo manquant', async () => {
    const { body } = await envoyer('/reprise/xdata/analyse').expect(200);
    expect(body.Obstacles).toEqual([]);
    expect(body.Repris).toEqual(
      expect.arrayContaining([
        { Libelle: 'Post-it', Nombre: 1 },
        { Libelle: 'Logo', Nombre: 1 },
      ]),
    );
    expect(body.Ignores).toEqual([
      { Libelle: "Préférences d'affichage des listes de 4D", Nombre: 1 },
    ]);
    expect(await prisma.xData.count({ where: { XType: 'MsgNews' } })).toBe(0);

    const sansLogo = await envoyer('/reprise/xdata/analyse', [
      ['xdata.json', XDATA],
    ]).expect(200);
    expect(sansLogo.body.Obstacles.join(' ')).toContain('logo');
  });

  it('reprend les réglages, le logo et les fiches, une seule fois', async () => {
    await envoyer('/reprise/xdata').expect(200);

    const association = await http()
      .get('/parametres/association')
      .set('Cookie', cookie)
      .expect(200);
    expect(association.body).toMatchObject({
      Nom: 'Club Repris',
      SIRET: '73282932000074',
    });
    const facturation = await http()
      .get('/parametres/facturation')
      .set('Cookie', cookie)
      .expect(200);
    expect(facturation.body).toMatchObject({
      ExonerationTVA: '261',
      MoyenPaiement: '30',
    });
    const messagerie = await http()
      .get('/parametres/messagerie')
      .set('Cookie', cookie)
      .expect(200);
    expect(messagerie.body.reglages).toMatchObject({
      Hote: 'smtp.exemple.fr',
      MotDePasseDefini: false,
    });
    const logo = await http()
      .get('/parametres/images/logo')
      .set('Cookie', cookie)
      .expect(200);
    expect(Buffer.compare(logo.body as Buffer, PNG)).toBe(0);

    const postIt = await http()
      .get('/post-it?tous=oui')
      .set('Cookie', cookie)
      .expect(200);
    expect(JSON.stringify(postIt.body)).toContain('Réunion jeudi');
    expect(
      await prisma.xData.count({
        where: { XNom: 'Checksum', XType: 'Archive 4D' },
      }),
    ).toBe(1);
    expect(
      await prisma.xData.count({ where: { XNom: 'Reprise XData 4D' } }),
    ).toBe(1);

    const encore = await envoyer('/reprise/xdata').expect(409);
    expect(encore.body.message).toContain('déjà été faite');
  });

  it('refusée dans une base déjà utilisée', async () => {
    await http()
      .post('/membres')
      .set('Cookie', cookie)
      .send({ Nom: 'Martin', Actif: true })
      .expect(201);
    const { body } = await envoyer('/reprise/xdata/analyse').expect(200);
    expect(body.Obstacles.join(' ')).toContain("n'est pas neuve (1 membres)");
    await envoyer('/reprise/xdata').expect(409);
    expect(await prisma.xData.count({ where: { XType: 'MsgNews' } })).toBe(0);
  });
});
