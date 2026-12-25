import { mkdtemp, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configurerApplication } from '../src/configurer-application';
import { PrismaService } from '../src/prisma/prisma.service';
import { TABLES_4D } from '../src/reprise/tables-4d';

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
const PDF_4D = Buffer.from('%PDF-1.4\n% facture de 4D\n%%EOF\n');
const id = (n: string) =>
  Buffer.from(n).toString('hex').toUpperCase().padEnd(32, '0').slice(0, 32);
const SCEAU_4D = 'B'.repeat(64);

/** Export XData réduit : configuration (franchise 293 B), logo, un post-it, une préférence d'écran. */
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
const NOM_LOGO = `${'D'.repeat(32)}-XImage.png`;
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
      Windependant: true,
      moyenPaiement: '30',
      smtp: { host: 'smtp.exemple.fr', port: 465, user: 'club', password: 'x' },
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
  fiche({ PK_UUID: '1'.repeat(32), XNom: 'LB X', XType: 'LBXUtilisateurs' }),
];

const facture = (
  n: string,
  IDFacture: string,
  Statut: number,
  Checksum = '',
) => ({
  PK_UUID: id(n),
  MembreUUID: id('m1'),
  DateEmission: IDFacture.includes('2026') ? '2026-01-10' : '2025-03-01',
  Statut,
  IDinterne: 0,
  IDFacture,
  QuittanceNumero: 0,
  dateQuittance: null,
  TotalHT: 50,
  Remarque: '',
  Checksum,
  TotalTVA: 0,
  RemiseCalculee: 0,
  Acompte: 0,
  Remise: 0,
  Reouverture: null,
  Reouv_commentaire: '',
  Type: 0,
});
const ligne = (n: string, f: string) => ({
  PK_UUID: id(n),
  FactureUUID: id(f),
  CodeActivite: 'GYM',
  Description: 'Gymnastique',
  Quantite: 1,
  MontantHT: 50,
  TauxTVA: 0,
});

/** Tables de l'export (les autres vides). */
const TABLES: Record<string, object[]> = {
  XUtilisateurs: [
    {
      PK_UUID: id('u1'),
      Initiales: 'PB',
      Nom: 'BERNARD',
      Prenom: 'Paul',
      Passoire: 'mdp-de-4D',
      AccesStructure: true,
      Email: 'pb@exemple.fr',
      Anniversaire: '',
      Mec: true,
      NomJeuneFille: '',
      MotsClefs: '',
      ID4DUtilisateur: 3,
    },
    {
      PK_UUID: id('u2'),
      Initiales: 'JD',
      Nom: 'DOUBLE',
      Prenom: 'Jean',
      Passoire: 'x',
      AccesStructure: false,
      Email: '',
    },
  ],
  Membres: [
    {
      PK_UUID: id('m1'),
      Regroupement: id('m1'),
      Famille: id('m1'),
      Nom: 'DUPONT',
      Prenom: 'Jeanne',
      Civilite: false,
      Actif: true,
      DatedeNaissance: null,
      DateInscription: '2020-09-01',
      DateSortie: null,
      EstUnProspect: false,
      TypeProspect: '',
      Notes: '',
      Photo: `fichiers/Membres-${id('m1')}-Photo.png`,
      Entreprise: '',
      Licence: '',
      DroitImage: false,
      Assurance: false,
      CM: false,
    },
  ],
  Adresses: [
    {
      PK_UUID: id('a1'),
      MembreUUID: id('m1'),
      Adresse1: '2 rue basse',
      Adresse2: '',
      CP: '68000',
      Ville: 'Colmar',
      Pays: 'France',
    },
    {
      PK_UUID: id('a2'),
      MembreUUID: id('supprime'),
      Adresse1: 'x',
      CP: '1',
      Ville: 'y',
      Pays: '',
    },
  ],
  Contacts: [
    {
      PK_UUID: id('c1'),
      MembreUUID: id('m1'),
      Nature: 'Mail perso',
      Coordonnee: 'jeanne@exemple.fr',
      Principal: true,
    },
  ],
  InfoBancaire: [
    {
      PK_UUID: id('m1'),
      Infos: {
        Banque: 'Banque Essai',
        IBAN: 'FR76 3000 6000 0112 3456 7890 189',
        BIC: 'AGRIFRPP',
      },
    },
  ],
  Activites: [
    {
      PK_UUID: id('act'),
      Code: 'GYM',
      Description: 'Gymnastique',
      Tarif: 50,
      TauxTVA: 0,
      Prestation: false,
      DateDebut: '2025-09-01',
      DateFin: '2026-06-30',
      Duree: 1,
    },
  ],
  Participations: [
    {
      PK_UUID: id('p1'),
      MembreUUID: id('m1'),
      ActiviteUUID: id('act'),
      Present: false,
      Detail: '',
      DatePresta: '2025-09-01',
    },
  ],
  Factures: [
    facture('f1', 'DUPONT Je - 2025-1', 4, 'A'.repeat(64)),
    facture('f2', 'DUPONT Je - 2025-2', 4, 'C'.repeat(64)),
    facture('f3', '2026-00001', 2),
    facture('f4', '2026-00002', 4, SCEAU_4D),
    facture('f5', '2026-00003', 2),
  ],
  LignesFacture: ['f1', 'f2', 'f3', 'f4', 'f5'].map((f) => ligne(`l${f}`, f)),
  Reglements: [
    {
      PK_UUID: id('r1'),
      FactureUUID: id('f1'),
      DateCloture: null,
      TypePaiement: 'Chèque',
      Montant: 50,
      RecuEspece: '',
      NumeroCheque: '',
      Banque: '',
      CotisationSociale: false,
      CodeImputation: '',
      DateEmission: '2025-03-02',
    },
    {
      PK_UUID: id('r2'),
      FactureUUID: id('disparue'),
      TypePaiement: 'Espèce',
      Montant: 20,
      CodeImputation: 'GYM',
      DateEmission: '2018-10-01',
    },
  ],
  Caisse: [
    {
      PK_UUID: id('k1'),
      ReglementUUID: id('r1'),
      DateEmission: '2025-03-02',
      Description: 'Facture',
      MontantHT: 50,
      MontantTVA: 0,
      MontantTTC: 50,
      CodeImputation: 'GYM',
      Recette: true,
      DateCloture: null,
      Verifie: false,
      Checksum: '',
      PieceNumero: '',
      CotisationSociale: false,
      TypePaiement: 'Chèque',
      NumeroCheque: '',
    },
  ],
  Donateurs: [
    {
      PK_UUID: id('d1'),
      Civilite: 'Madame',
      Nom: 'Dupont',
      Prenom: 'Jeanne',
      DateDuDon: '2025-05-01',
      Montant: 30,
      ImpressionCERFA: null,
      Checksum: '',
      ID_Don: '1',
      cerfaDon: {
        Adresse: '2 rue basse',
        CP: '68000',
        Commune: 'Colmar',
        Espece: 1,
        donManuel: 1,
        natureNumeraire: 1,
      },
    },
  ],
  Documents: [
    {
      PK_UUID: id('doc1'),
      RefTable: 16,
      RefUUID: id('f1'),
      Nom: 'DUPONT Je - 2025-1',
      Doc: `fichiers/${id('doc1')}.pdf`,
      Extension: '.pdf',
    },
    {
      PK_UUID: id('doc2'),
      RefTable: 16,
      RefUUID: id('f2'),
      Nom: 'vide',
      Doc: null,
      Extension: '.pdf',
    },
  ],
};

/** Contenu du dossier export-reprise, chemins tels que le navigateur les donne. */
function dossierExport(): [string, Buffer][] {
  const json = (o: object) => Buffer.from(JSON.stringify(o));
  return [
    [
      'export-reprise/manifeste.json',
      json({
        Format: 'simplyasso-reprise',
        Version: 1,
        Le: '2026-12-25T16:37:36Z',
        XData: FICHES.length,
        Tables: Object.fromEntries(
          TABLES_4D.map((t) => [t, (TABLES[t] ?? []).length]),
        ),
        Fichiers: 2,
        Anomalies: [],
      }),
    ],
    ...TABLES_4D.map((t): [string, Buffer] => [
      `export-reprise/tables/${t}.json`,
      json({
        Table: t,
        Nombre: (TABLES[t] ?? []).length,
        Fiches: TABLES[t] ?? [],
      }),
    ]),
    [
      'export-reprise/export-xdata/xdata.json',
      json({
        Format: 'simplyasso-xdata',
        Version: 1,
        Le: '2026-12-25T16:37:00Z',
        Nombre: FICHES.length,
        Anomalies: [],
        Fiches: FICHES,
      }),
    ],
    [`export-reprise/export-xdata/images/${NOM_LOGO}`, PNG],
    [`export-reprise/fichiers/Membres-${id('m1')}-Photo.png`, PNG],
    [`export-reprise/fichiers/${id('doc1')}.pdf`, PDF_4D],
    ['export-reprise/export-xdata/blobs/inutile.bin', Buffer.from('x')],
  ];
}

describe('Reprise complète de 4D (e2e)', () => {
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
  const connecter = async (Initiales: string, MotDePasse = MOT_DE_PASSE) =>
    (
      await http()
        .post('/connexion')
        .send({ Initiales, MotDePasse })
        .expect(200)
    ).headers['set-cookie'][0].split(';')[0] as string;

  /** Dépôt du dossier en deux paquets ; renvoie l'identifiant du dépôt. */
  const deposer = async (fichiers = dossierExport()) => {
    const { body } = await http()
      .post('/reprise/depot')
      .set('Cookie', cookie)
      .expect(201);
    const moitie = Math.ceil(fichiers.length / 2);
    for (const paquet of [fichiers.slice(0, moitie), fichiers.slice(moitie)]) {
      const r = http()
        .post(`/reprise/depot/${body.Depot}/fichiers`)
        .set('Cookie', cookie)
        .field('chemins', JSON.stringify(paquet.map(([c]) => c)));
      for (const [chemin, contenu] of paquet)
        r.attach('fichiers', contenu, chemin.split('/').pop());
      await r.expect(200);
    }
    return body.Depot as string;
  };
  const attendreFin = async () => {
    for (let i = 0; i < 300; i++) {
      const { body } = await http()
        .get('/reprise/etat')
        .set('Cookie', cookie)
        .expect(200);
      if (['terminee', 'erreur'].includes(body.Etape)) return body;
      await new Promise((r) => setTimeout(r, 100));
    }
    throw new Error('Reprise trop longue');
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
    for (const table of [
      'Membres',
      'Adresses',
      'Contacts',
      'InfoBancaire',
      'Activites',
      'Participations',
      'Factures',
      'LignesFacture',
      'Reglements',
      'Caisse',
      'Donateurs',
      'Documents',
      'CA',
      'CA_Membres',
      'Groupes',
      'Associations',
      'Messages',
      'Destinataires',
      'XData',
    ])
      await prisma.$executeRawUnsafe(`DELETE FROM "${table}"`);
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
    await http().post('/reprise/depot').expect(401);
    await http()
      .post('/utilisateurs')
      .set('Cookie', cookie)
      .send(utilisateur('NA', false))
      .expect(201);
    const autre = await connecter('NA');
    await http().post('/reprise/depot').set('Cookie', autre).expect(403);
    await http().get('/reprise/etat').set('Cookie', autre).expect(403);
    // L'onglet est montré à tous sur une base neuve
    const { body } = await http()
      .get('/reprise/possible')
      .set('Cookie', autre)
      .expect(200);
    expect(body).toEqual({ Possible: true });
  });

  it('montre l’aperçu sans rien écrire ; dossier incomplet ou autre fichier refusé', async () => {
    const depot = await deposer();
    const { body } = await http()
      .post('/reprise/analyse')
      .set('Cookie', cookie)
      .send({ Depot: depot })
      .expect(200);
    expect(body.Obstacles).toEqual([]);
    expect(body.Repris).toEqual(
      expect.arrayContaining([
        { Libelle: 'Post-it', Nombre: 1 },
        { Libelle: 'Membres', Nombre: 1 },
        { Libelle: 'Factures et avoirs', Nombre: 5 },
        { Libelle: 'Utilisateurs', Nombre: 1 },
      ]),
    );
    expect(body.Ignores).toEqual(
      expect.arrayContaining([
        { Libelle: 'Adresses de membres supprimés dans 4D', Nombre: 1 },
      ]),
    );
    expect(body.Avertissements.join('\n')).toContain(
      '4 facture(s) émise(s) sans PDF',
    );
    expect(await prisma.membres.count()).toBe(0);

    // Photo absente : obstacle ; manifeste absent : 400
    const sansPhoto = await deposer(
      dossierExport().filter(([c]) => !c.includes('Photo')),
    );
    const incomplet = await http()
      .post('/reprise/analyse')
      .set('Cookie', cookie)
      .send({ Depot: sansPhoto })
      .expect(200);
    expect(incomplet.body.Obstacles.join(' ')).toContain('manquent');
    const sansManifeste = await deposer(
      dossierExport().filter(([c]) => !c.includes('manifeste')),
    );
    await http()
      .post('/reprise/analyse')
      .set('Cookie', cookie)
      .send({ Depot: sansManifeste })
      .expect(400);
    await http()
      .post('/reprise/analyse')
      .set('Cookie', cookie)
      .send({ Depot: 'pas-un-depot' })
      .expect(400);
  });

  it('reprend tout en arrière-plan : tables, fichiers, PDF reconstitués, sceaux, utilisateurs, RIB', async () => {
    const depot = await deposer();
    await http()
      .post('/reprise')
      .set('Cookie', cookie)
      .send({ Depot: depot })
      .expect(202);
    const fin = await attendreFin();
    expect(fin.Message).toBeUndefined();
    expect(fin.Etape).toBe('terminee');

    // Réglages, logo, post-it
    const association = await http()
      .get('/parametres/association')
      .set('Cookie', cookie)
      .expect(200);
    expect(association.body.Nom).toBe('Club Repris');
    expect(await prisma.xData.count({ where: { XType: 'MsgNews' } })).toBe(1);

    // Membre, photo, adresse par défaut, RIB chiffré relu
    const membre = await prisma.membres.findUniqueOrThrow({
      where: { PK_UUID: id('m1') },
    });
    expect(membre.Photo).toMatch(/^photos\//);
    await stat(join(dossier, membre.Photo!));
    expect(
      await prisma.adresses.findMany({ select: { DefautFacturation: true } }),
    ).toEqual([{ DefautFacturation: true }]);
    const rib = await http()
      .get(`/membres/${id('m1')}/rib`)
      .set('Cookie', cookie)
      .expect(200);
    expect(rib.body.IBAN).toBe('FR7630006000011234567890189');

    // Factures : PDF de 4D gardé, PDF reconstitués, sceaux web chaînés par-dessus celui de 4D
    const documents = await prisma.documents.findMany({
      where: { RefTable: 16 },
      select: { RefUUID: true, Nom: true },
    });
    expect(documents).toHaveLength(5);
    expect(
      documents.filter((d) => d.Nom.endsWith('reconstitution 4D')),
    ).toHaveLength(4);
    const f = (n: string) =>
      prisma.factures.findUniqueOrThrow({ where: { PK_UUID: id(n) } });
    expect((await f('f3')).Checksum).toMatch(/^v[12]:/);
    expect((await f('f5')).Checksum).toMatch(/^v[12]:/);
    expect((await f('f4')).Checksum).toBe(SCEAU_4D);
    expect((await f('f1')).Type).toBe(380);
    const sceaux = await http()
      .get('/factures/sceaux')
      .set('Cookie', cookie)
      .expect(200);
    expect(sceaux.body).toMatchObject({
      Controlees: 2,
      NonVerifiables: 1,
      Anomalies: [],
    });
    const pdf = await http()
      .get(`/factures/${id('f2')}/pdf`)
      .set('Cookie', cookie)
      .expect(200);
    expect((pdf.body as Buffer).subarray(0, 5).toString()).toBe('%PDF-');

    // Règlement orphelin repris sans facture ; imputation de la caisse ; don converti
    const reglements = await prisma.reglements.findMany({
      orderBy: { DateEmission: 'asc' },
    });
    expect(reglements.map((r) => [r.FactureUUID, r.CodeImputation])).toEqual([
      [null, 'GYM'],
      [id('f1'), 'GYM'],
    ]);
    const don = await prisma.donateurs.findUniqueOrThrow({
      where: { PK_UUID: id('d1') },
    });
    expect(don).toMatchObject({ ID_Don: '00001', MembreUUID: id('m1') });
    expect(don.cerfaDon).toMatchObject({
      Nature: 'numeraire',
      TypePaiement: 'Espèce',
    });

    // Utilisateur de 4D : mot de passe haché, administrateur ; le compte JD du web gardé
    const pb = await prisma.xUtilisateurs.findUniqueOrThrow({
      where: { Initiales: 'PB' },
    });
    expect(pb.Passoire).toMatch(/^\$argon2/);
    expect(pb.Administrateur).toBe(true);
    await connecter('PB', 'mdp-de-4D');
    await connecter('JD');

    // Trace, et une seule reprise
    expect(await prisma.xData.count({ where: { XNom: 'Reprise 4D' } })).toBe(1);
    const encore = await deposer();
    const refus = await http()
      .post('/reprise')
      .set('Cookie', cookie)
      .send({ Depot: encore })
      .expect(409);
    expect(refus.body.message).toContain('déjà été faite');
    const possible = await http()
      .get('/reprise/possible')
      .set('Cookie', cookie)
      .expect(200);
    expect(possible.body).toEqual({ Possible: false });
  });

  it('refusée dans une base déjà utilisée', async () => {
    await http()
      .post('/membres')
      .set('Cookie', cookie)
      .send({ Nom: 'Martin', Actif: true })
      .expect(201);
    const depot = await deposer();
    const { body } = await http()
      .post('/reprise/analyse')
      .set('Cookie', cookie)
      .send({ Depot: depot })
      .expect(200);
    expect(body.Obstacles.join(' ')).toContain("n'est pas neuve (1 membres)");
    const possible = await http()
      .get('/reprise/possible')
      .set('Cookie', cookie)
      .expect(200);
    expect(possible.body).toEqual({ Possible: false });
    await http()
      .post('/reprise')
      .set('Cookie', cookie)
      .send({ Depot: depot })
      .expect(409);
    await http()
      .delete(`/reprise/depot/${depot}`)
      .set('Cookie', cookie)
      .expect(204);
  });
});
