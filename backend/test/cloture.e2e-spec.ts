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

/** Exercice clos dans ces tests : l'année civile dernière (saison de gestion par défaut). */
const an = new Date().getFullYear() - 1;
const jourDe = (mmjj: string) => `${an}-${mmjj}`;
const aujourdhui = () => new Date().toLocaleDateString('sv-SE');
const MOT_DE_PASSE = 'Secret-2026!x';

describe('Clôture des exercices (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let cookie: string;
  let dossier: string;

  const http = () => request(app.getHttpServer());
  const appel = (
    methode: 'get' | 'post' | 'put' | 'delete',
    chemin: string,
    corps?: object,
  ) => http()[methode](chemin).set('Cookie', cookie).send(corps);
  const fiche = (Initiales: string, Administrateur?: boolean) => ({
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
  const mouvement = (corps: object = {}) => ({
    Recette: true,
    DateEmission: jourDe('03-10'),
    Description: 'Buvette',
    MontantTTC: 100,
    MontantTVA: 0,
    TypePaiement: 'CB',
    NumeroCheque: '',
    CodeImputation: 'BUVETTE',
    PieceNumero: '',
    CotisationSociale: false,
    ...corps,
  });
  const don = (corps: object = {}) => ({
    MembreUUID: null,
    Entreprise: false,
    Civilite: 'Madame',
    Nom: 'martin',
    Prenom: 'claire',
    FormeJuridique: '',
    SIREN: '',
    Email: '',
    Adresse1: '1 rue haute',
    Adresse2: '',
    CP: '67000',
    Ville: 'strasbourg',
    Pays: 'France',
    DateDuDon: jourDe('05-05'),
    Montant: 50,
    Nature: 'numeraire',
    Forme: 'manuel',
    Detail: '',
    TypePaiement: 'Chèque',
    NumeroCheque: '123',
    CodeImputation: 'DONS',
    ...corps,
  });
  const paiement = (corps: object = {}) => ({
    Montant: 30,
    DateEmission: aujourdhui(),
    TypePaiement: 'Virement',
    NumeroCheque: '',
    Banque: '',
    CodeImputation: '',
    CotisationSociale: false,
    ...corps,
  });
  const etat = async () => (await appel('get', '/clotures').expect(200)).body;

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    dossier = await mkdtemp(join(tmpdir(), 'cloture-'));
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
    await prisma.caisse.deleteMany();
    await prisma.reglements.deleteMany();
    await prisma.lignesFacture.deleteMany();
    await prisma.$executeRaw`UPDATE "Factures" SET "FactureOrigineUUID" = NULL, "DeduiteDansUUID" = NULL`;
    await prisma.factures.deleteMany();
    await prisma.donateurs.deleteMany();
    await prisma.recusFiscaux.deleteMany();
    await prisma.documents.deleteMany();
    await prisma.xData.deleteMany();
  };

  beforeEach(async () => {
    await vider();
    await http()
      .post('/premier-utilisateur')
      .send({ ...fiche('JD'), ConditionsAcceptees: true })
      .expect(201);
    cookie = await connecter('JD');
  });

  afterAll(async () => {
    if (prisma) await vider();
    await app?.close();
    if (dossier) await rm(dossier, { recursive: true });
  });

  /** Pièces de l'exercice : deux mouvements, un don en caisse, une facture émise payée en partie. */
  const remplir = async () => {
    await appel('post', '/caisse', mouvement()).expect(201);
    const depense = (
      await appel(
        'post',
        '/caisse',
        mouvement({
          Recette: false,
          DateEmission: jourDe('04-01'),
          MontantTTC: 40,
          CodeImputation: 'MATERIEL',
        }),
      ).expect(201)
    ).body.PK_UUID as string;
    await appel('post', '/dons', don()).expect(201);
    await prisma.factures.create({
      data: {
        PK_UUID: 'F'.repeat(32),
        IDFacture: `${an}-00001`,
        Type: 380,
        Statut: 2,
        DateEmission: new Date(`${jourDe('06-01')}T00:00:00Z`),
        TotalHT: 100,
        TotalTVA: 0,
      },
    });
    return { depense, facture: 'F'.repeat(32) };
  };

  it('exige une connexion, et un administrateur pour clôturer', async () => {
    await http().get('/clotures').expect(401);
    await appel('post', '/utilisateurs', fiche('US', false)).expect(201);
    const simple = await connecter('US');
    await http().get('/clotures').set('Cookie', simple).expect(200);
    await http()
      .post('/clotures')
      .set('Cookie', simple)
      .send({ Au: `${an}-12-31` })
      .expect(403);
    await http()
      .post('/clotures/X/reouverture')
      .set('Cookie', simple)
      .send({ Motif: 'Erreur' })
      .expect(403);
  });

  it('ne propose rien sans pièce datée', async () => {
    expect(await etat()).toEqual({
      FinClos: null,
      Prochain: null,
      Clotures: [],
    });
    await appel('get', '/clotures/apercu').expect(404);
  });

  it('clôture l’exercice : dossier sans nom, scellé, puis pièces verrouillées', async () => {
    const { depense, facture } = await remplir();
    // Règlement de la facture avant la clôture : 30 sur 100
    await appel('post', `/factures/${facture}/reglements`, paiement()).expect(
      201,
    );

    expect((await etat()).Prochain).toEqual({
      Du: `${an}-01-01`,
      Au: `${an}-12-31`,
      Libelle: String(an),
      Possible: true,
      Raison: null,
    });
    const apercu = (await appel('get', '/clotures/apercu').expect(200)).body;
    expect(apercu.Caisse).toMatchObject({
      Recettes: 15000,
      Depenses: 4000,
      Resultat: 11000,
      Mouvements: 3,
      NonVerifies: 3,
    });
    expect(apercu.Caisse.Imputations).toEqual([
      { Code: 'BUVETTE', Recettes: 10000, Depenses: 0 },
      { Code: 'DONS', Recettes: 5000, Depenses: 0 },
      { Code: 'MATERIEL', Recettes: 0, Depenses: 4000 },
    ]);
    expect(apercu.Factures).toMatchObject({
      Emises: 1,
      TotalEmis: 10000,
      NonSoldees: [
        {
          Numero: `${an}-00001`,
          Date: jourDe('06-01'),
          TTC: 10000,
          Reste: 7000,
        },
      ],
      TotalNonSolde: 7000,
    });
    expect(apercu.Dons).toEqual({
      Nombre: 1,
      Total: 5000,
      Particuliers: 5000,
      Entreprises: 0,
      SansRecu: 1,
      TotalSansRecu: 5000,
    });
    expect(JSON.stringify(apercu)).not.toMatch(/MARTIN|Claire/i);

    // Fin changée depuis l'affichage : refus
    await appel('post', '/clotures', { Au: `${an}-11-30` }).expect(409);
    const apres = (
      await appel('post', '/clotures', { Au: `${an}-12-31` }).expect(200)
    ).body;
    expect(apres.FinClos).toBe(`${an}-12-31`);
    expect(apres.Clotures).toEqual([
      expect.objectContaining({
        Libelle: String(an),
        Par: 'JD',
        Le: aujourdhui(),
        Rouverte: null,
        Intacte: true,
      }),
    ]);
    // Exercice en cours : pas encore clôturable
    expect(apres.Prochain).toMatchObject({
      Du: `${an + 1}-01-01`,
      Possible: false,
    });
    await appel('post', '/clotures', { Au: `${an + 1}-12-31` }).expect(409);

    const id = apres.Clotures[0].PK_UUID as string;
    const pdf = await appel('get', `/clotures/${id}/pdf`)
      .buffer(true)
      .parse((res, fin) => {
        const morceaux: Buffer[] = [];
        res.on('data', (m: Buffer) => morceaux.push(m));
        res.on('end', () => fin(null, Buffer.concat(morceaux)));
      })
      .expect(200);
    expect(pdf.headers['content-type']).toBe('application/pdf');
    expect((pdf.body as Buffer).subarray(0, 5).toString()).toBe('%PDF-');

    // Verrou : rien ne se crée, ne se corrige ni ne se retire dans l'exercice clos
    const refus = await appel('post', '/caisse', mouvement()).expect(409);
    expect(refus.body.message).toMatch(/Exercice clos jusqu'au 31\/12\//);
    await appel(
      'put',
      `/caisse/${depense}`,
      mouvement({ Recette: false }),
    ).expect(409);
    await appel('post', `/caisse/${depense}/retrait`, {
      Motif: 'Erreur',
    }).expect(409);
    // Ni déplacer un mouvement ouvert vers l'exercice clos
    const ouvert = (
      await appel(
        'post',
        '/caisse',
        mouvement({ DateEmission: aujourdhui() }),
      ).expect(201)
    ).body.PK_UUID as string;
    await appel('put', `/caisse/${ouvert}`, mouvement()).expect(409);
    await appel('post', '/dons', don()).expect(409);
    await appel(
      'post',
      `/factures/${facture}/reglements`,
      paiement({ DateEmission: jourDe('12-20') }),
    ).expect(409);
    // Une facture de l'exercice clos se règle dans l'exercice ouvert
    await appel('post', `/factures/${facture}/reglements`, paiement()).expect(
      201,
    );
    await appel('post', '/dons', don({ DateDuDon: aujourdhui() })).expect(201);

    // Dossier modifié dans la base : le sceau ne correspond plus
    const fiche = await prisma.xData.findUniqueOrThrow({
      where: { PK_UUID: id },
    });
    const objet = fiche.XObjet as { Contenu: { Dons: { Total: number } } };
    objet.Contenu.Dons.Total = 1;
    await prisma.xData.update({
      where: { PK_UUID: id },
      data: { XObjet: objet },
    });
    expect((await etat()).Clotures[0].Intacte).toBe(false);
  });

  it('ne recalcule plus un acompte en caisse daté dans l’exercice clos', async () => {
    const facture = 'E'.repeat(32);
    await prisma.factures.create({
      data: {
        PK_UUID: facture,
        IDFacture: `${an}-00002`,
        Type: 380,
        Statut: 2,
        DateEmission: new Date(`${jourDe('06-01')}T00:00:00Z`),
        TotalHT: 100,
        TotalTVA: 20,
        Acompte: 60,
      },
    });
    // Acompte en caisse, non vérifié, sans TVA répartie (comme saisi avant l'émission)
    await prisma.caisse.create({
      data: {
        PK_UUID: 'A'.repeat(32),
        ReglementUUID: facture,
        Recette: true,
        DateEmission: new Date(`${jourDe('05-01')}T00:00:00Z`),
        Description: 'Acompte',
        MontantTTC: 60,
        MontantTVA: 0,
        MontantHT: 60,
        CodeImputation: 'VENTES',
      },
    });
    await appel('post', '/clotures', { Au: `${an}-12-31` }).expect(200);
    // Le règlement redistribue la TVA : l'acompte de l'exercice clos n'en reçoit pas
    await appel(
      'post',
      `/factures/${facture}/reglements`,
      paiement({ Montant: 60 }),
    ).expect(201);
    const acompte = await prisma.caisse.findUniqueOrThrow({
      where: { PK_UUID: 'A'.repeat(32) },
    });
    expect(acompte.MontantTVA.toNumber()).toBe(0);
    expect(acompte.Description).toBe('Acompte');
    const reglement = await prisma.caisse.findFirstOrThrow({
      where: { ReglementUUID: { not: facture }, CodeImputation: '' },
    });
    expect(reglement.MontantTVA.toNumber()).toBe(20);
  });

  it('rouvre le dernier exercice clos, par un administrateur, avec un motif', async () => {
    await remplir();
    const { Clotures } = (
      await appel('post', '/clotures', { Au: `${an}-12-31` }).expect(200)
    ).body;
    const id = Clotures[0].PK_UUID as string;

    await appel('post', '/clotures/INCONNU/reouverture', {
      Motif: 'Erreur',
    }).expect(404);
    await appel('post', `/clotures/${id}/reouverture`, { Motif: '  ' }).expect(
      400,
    );
    const rouvert = (
      await appel('post', `/clotures/${id}/reouverture`, {
        Motif: 'Facture oubliée',
      }).expect(200)
    ).body;
    expect(rouvert.FinClos).toBeNull();
    expect(rouvert.Clotures[0]).toMatchObject({
      Rouverte: { Par: 'JD', Le: aujourdhui(), Motif: 'Facture oubliée' },
      Intacte: true,
    });
    expect(rouvert.Prochain).toMatchObject({
      Du: `${an}-01-01`,
      Possible: true,
    });
    // Déjà rouvert : plus le dernier exercice clos
    await appel('post', `/clotures/${id}/reouverture`, {
      Motif: 'Encore',
    }).expect(409);

    await appel('post', '/caisse', mouvement({ MontantTTC: 5 })).expect(201);
    const document = await prisma.documents.findFirstOrThrow({
      where: { RefUUID: id },
    });
    expect(document.Nom).toBe(`Clôture ${an} (rouverte)`);

    // Nouvelle clôture : nouveau dossier, l'ancien reste
    const deux = (
      await appel('post', '/clotures', { Au: `${an}-12-31` }).expect(200)
    ).body;
    expect(deux.Clotures).toHaveLength(2);
    expect(deux.FinClos).toBe(`${an}-12-31`);
    const nouveau = deux.Clotures.find(
      (c: { PK_UUID: string }) => c.PK_UUID !== id,
    );
    expect(nouveau).toMatchObject({ Rouverte: null, Intacte: true });
  });
});
