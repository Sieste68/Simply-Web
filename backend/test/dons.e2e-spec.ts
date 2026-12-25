import { INestApplication } from '@nestjs/common';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configurerApplication } from '../src/configurer-application';
import { FichesXDataService } from '../src/parametres/fiches-xdata.service';
import { PrismaService } from '../src/prisma/prisma.service';

// Ces tests VIDENT des tables : base dédiée obligatoire, dont le nom finit par _test
const url = process.env.DATABASE_URL_TEST ?? '';

if (!url || !new URL(url).pathname.endsWith('_test')) {
  throw new Error(
    'DATABASE_URL_TEST doit désigner une base dont le nom finit par _test',
  );
}

describe('Dons (e2e)', () => {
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
  const saisie = (corps: object = {}) => ({
    MembreUUID: null,
    Entreprise: false,
    Civilite: 'Madame',
    Nom: 'dupont',
    Prenom: 'marie-anne',
    FormeJuridique: '',
    SIREN: '',
    Email: '',
    Adresse1: '1 rue haute',
    Adresse2: '',
    CP: '67000',
    Ville: 'strasbourg',
    Pays: 'France',
    DateDuDon: '2026-03-10',
    Montant: 50,
    Nature: 'numeraire',
    Forme: 'manuel',
    Detail: '',
    TypePaiement: 'Chèque',
    NumeroCheque: '123',
    CodeImputation: 'DONS',
    ...corps,
  });
  const creer = async (corps: object = {}) =>
    (await appel('post', '/dons', saisie(corps)).expect(201)).body;
  const caisse = () =>
    prisma.caisse.findMany({ orderBy: { DateEmission: 'asc' } });
  const options = (corps: object) =>
    appel('put', '/parametres/options', {
      DebutSaison: 1,
      DonActif: true,
      BureauActif: true,
      DevisActif: true,
      DevisValiditeMois: 3,
      DonSansCaisse: false,
      PostItActifs: true,
      PostItAuDemarrage: true,
      PostItDelaiJours: 30,
      ...corps,
    }).expect(200);

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    dossier = await mkdtemp(join(tmpdir(), 'dons-'));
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
    await prisma.donateurs.deleteMany();
    await prisma.recusFiscaux.deleteMany();
    await prisma.documents.deleteMany({ where: { RefTable: 20 } });
    await prisma.adresses.deleteMany();
    await prisma.membres.updateMany({
      data: { Regroupement: null, Famille: null },
    });
    await prisma.membres.deleteMany();
    await prisma.xData.deleteMany();
  };

  beforeEach(async () => {
    await vider();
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
    if (prisma) await vider();
    await app?.close();
    if (dossier) await rm(dossier, { recursive: true });
  });

  it('exige une connexion', async () => {
    await http().get('/dons').expect(401);
    await http().post('/dons').send(saisie()).expect(401);
    await http().get('/parametres/recus-fiscaux').expect(401);
  });

  it("propose l'imputation du dernier don en caisse", async () => {
    const propose = async () =>
      (await appel('get', '/dons/imputation-proposee').expect(200)).body;
    expect(await propose()).toEqual({ CodeImputation: 'DONS' });
    await creer({ CodeImputation: 'Dons voyage' });
    await creer({ Nature: 'frais', TypePaiement: '', CodeImputation: '' });
    expect(await propose()).toEqual({ CodeImputation: 'Dons voyage' });
    await creer({ CodeImputation: 'Dons généraux' });
    expect(await propose()).toEqual({ CodeImputation: 'Dons généraux' });
  });

  it('enregistre un don en argent et son mouvement de caisse, sans le nom', async () => {
    const don = await creer();
    expect(don).toMatchObject({
      ID_Don: '00001',
      Nom: 'DUPONT',
      Prenom: 'Marie-Anne',
      Ville: 'STRASBOURG',
      Montant: 50,
      NumeroCheque: '123',
      Mouvement: { CodeImputation: 'DONS', Verifie: false },
      Annule: false,
    });
    const [m] = await caisse();
    expect(m).toMatchObject({
      ReglementUUID: don.PK_UUID,
      Recette: true,
      Description: 'Don n° 00001',
      TypePaiement: 'Chèque',
      NumeroCheque: '123',
    });
    expect(m.MontantTTC.toNumber()).toBe(50);
    expect(m.MontantTVA.toNumber()).toBe(0);
    expect((await creer()).ID_Don).toBe('00002');
    const liste = (await appel('get', '/caisse').expect(200)).body;
    // Deux mouvements du même jour : ordre non garanti
    expect(
      liste.find((l: { PK_UUID: string }) => l.PK_UUID === m.PK_UUID),
    ).toMatchObject({ Lie: true, Don: { ID_Don: '00001' } });
    // Se corrige depuis le don, pas en caisse
    await appel('put', `/caisse/${m.PK_UUID}`, {
      Recette: true,
      DateEmission: '2026-03-10',
      Description: 'x',
      MontantTTC: 1,
      MontantTVA: 0,
      TypePaiement: 'CB',
      NumeroCheque: '',
      CodeImputation: '',
      PieceNumero: '',
      CotisationSociale: false,
    }).expect(409);
  });

  it('n’écrit rien en caisse pour un don en nature, ni avec l’option', async () => {
    await creer({ Nature: 'autres', Detail: 'Dix ballons', TypePaiement: '' });
    await creer({ Nature: 'frais', TypePaiement: '' });
    await options({ DonSansCaisse: true });
    await creer();
    expect(await caisse()).toHaveLength(0);
  });

  it.each([
    [{ Nom: ' ' }, 'nom du donateur'],
    [{ Montant: 0 }, 'supérieur à 0'],
    [{ DateDuDon: '2999-01-01' }, 'futur'],
    [{ DateDuDon: '2026-02-30' }, "n'existe pas"],
    [{ TypePaiement: '' }, 'mode de paiement'],
    [{ TypePaiement: 'Coupon sport' }, 'Paiement inconnu'],
    [{ Nature: 'autres', TypePaiement: '' }, 'Décrivez'],
    [{ Entreprise: true, Nature: 'titres' }, 'numéraire ou en nature'],
    [{ Entreprise: true, SIREN: '123456789' }, 'SIREN'],
    [{ MembreUUID: 'A'.repeat(32) }, 'Membre introuvable'],
  ])('refuse %j', async (corps, message) => {
    const { body } = await appel('post', '/dons', saisie(corps)).expect(400);
    expect(JSON.stringify(body.message)).toContain(message);
    expect(await prisma.donateurs.count()).toBe(0);
  });

  it('modifie le don et son mouvement, avec une trace en caisse', async () => {
    const don = await creer();
    const modifie = (
      await appel(
        'put',
        `/dons/${don.PK_UUID}`,
        saisie({ Montant: 80, TypePaiement: 'Virement', NumeroCheque: '9' }),
      ).expect(200)
    ).body;
    expect(modifie).toMatchObject({ Montant: 80, NumeroCheque: '' });
    const [m] = await caisse();
    expect(m.MontantTTC.toNumber()).toBe(80);
    expect(m.TypePaiement).toBe('Virement');
    const corrections = (await appel('get', '/caisse/corrections').expect(200))
      .body;
    expect(corrections).toHaveLength(1);
    // Devenu un don en nature : le mouvement disparaît
    await appel(
      'put',
      `/dons/${don.PK_UUID}`,
      saisie({ Nature: 'autres', Detail: 'Ordinateur', TypePaiement: '' }),
    ).expect(200);
    expect(await caisse()).toHaveLength(0);
    // Redevenu en argent : il revient
    await appel('put', `/dons/${don.PK_UUID}`, saisie()).expect(200);
    expect(await caisse()).toHaveLength(1);
  });

  it('retire un don sans réutiliser son numéro', async () => {
    const don = await creer();
    await appel('post', `/dons/${don.PK_UUID}/retrait`, { Motif: ' ' }).expect(
      400,
    );
    await appel('post', `/dons/${don.PK_UUID}/retrait`, {
      Motif: 'Doublon',
    }).expect(204);
    expect(await prisma.donateurs.count()).toBe(0);
    expect(await caisse()).toHaveLength(0);
    expect((await creer()).ID_Don).toBe('00002');
  });

  it('totalise les dons par saison et par nature, sans les dons annulés', async () => {
    expect(
      (await appel('get', '/dons/totaux-saisons').expect(200)).body,
    ).toEqual({ DebutSaison: 1, Saisons: [], Natures: [] });
    await creer({ DateDuDon: '2025-12-15', Montant: 10.1 });
    await creer({ DateDuDon: '2026-03-10', Montant: 20.2 });
    await creer({
      DateDuDon: '2026-03-12',
      Montant: 30,
      Nature: 'frais',
      TypePaiement: '',
      NumeroCheque: '',
    });
    await creer({
      Entreprise: true,
      Nom: 'Acme',
      Prenom: '',
      FormeJuridique: 'SARL',
      SIREN: '732829320',
      DateDuDon: '2026-04-01',
      Montant: 100,
    });
    // Annulé : mouvement vérifié puis compensé
    const annule = await creer({ DateDuDon: '2026-05-01', Montant: 999 });
    const m = (await caisse()).find((l) => l.ReglementUUID === annule.PK_UUID)!;
    await appel('post', '/caisse/verification', {
      Mouvements: [m.PK_UUID],
      Total: 999,
    }).expect(204);
    await appel('post', `/dons/${annule.PK_UUID}/annulation`, {
      Motif: 'Chèque refusé',
    }).expect(200);

    expect(
      (await appel('get', '/dons/totaux-saisons').expect(200)).body,
    ).toEqual({
      DebutSaison: 1,
      Saisons: [
        { Annee: 2025, Particuliers: 10.1, Entreprises: 0, Nombre: 1 },
        { Annee: 2026, Particuliers: 50.2, Entreprises: 100, Nombre: 3 },
      ],
      Natures: [
        { Annee: 2025, Nature: 'numeraire', Montant: 10.1 },
        { Annee: 2026, Nature: 'frais', Montant: 30 },
        { Annee: 2026, Nature: 'numeraire', Montant: 120.2 },
      ],
    });

    // Saison de septembre à août : décembre 2025 et mars 2026 se rejoignent
    const { body: options } = await appel('get', '/parametres/options');
    await appel('put', '/parametres/options', {
      ...options,
      DebutSaison: 9,
    }).expect(200);
    expect(
      (await appel('get', '/dons/totaux-saisons').expect(200)).body.Saisons,
    ).toEqual([
      { Annee: 2025, Particuliers: 60.3, Entreprises: 100, Nombre: 4 },
    ]);
  });

  it('fige un don vérifié en caisse, puis l’annule par un mouvement inverse', async () => {
    const don = await creer();
    const [m] = await caisse();
    await appel('post', `/dons/${don.PK_UUID}/annulation`, {
      Motif: 'Chèque refusé',
    }).expect(409);
    await appel('post', '/caisse/verification', {
      Mouvements: [m.PK_UUID],
      Total: 50,
    }).expect(204);
    // Le nom et l'adresse se corrigent encore ; pas le montant
    await appel(
      'put',
      `/dons/${don.PK_UUID}`,
      saisie({ Nom: 'Durand' }),
    ).expect(200);
    await appel('put', `/dons/${don.PK_UUID}`, saisie({ Montant: 60 })).expect(
      409,
    );
    await appel('post', `/dons/${don.PK_UUID}/retrait`, {
      Motif: 'x',
    }).expect(409);
    const annule = (
      await appel('post', `/dons/${don.PK_UUID}/annulation`, {
        Motif: 'Chèque refusé',
      }).expect(200)
    ).body;
    expect(annule).toMatchObject({ Annule: true, Nom: 'DURAND' });
    const lignes = await caisse();
    expect(lignes).toHaveLength(2);
    expect(lignes[1].MontantTTC.toNumber()).toBe(-50);
    expect(lignes[1].ReglementUUID).toBe(don.PK_UUID);
    await appel('put', `/dons/${don.PK_UUID}`, saisie()).expect(409);
    await appel('post', `/dons/${don.PK_UUID}/annulation`, {
      Motif: 'x',
    }).expect(409);
    expect(
      (await appel('get', '/caisse/sceaux').expect(200)).body.Anomalies,
    ).toEqual([]);
  });

  it('garde le don quand le membre donateur est supprimé', async () => {
    const membre = (
      await appel('post', '/membres', { Actif: true, Nom: 'Martin' }).expect(
        201,
      )
    ).body.PK_UUID as string;
    const don = await creer({ MembreUUID: membre, Nom: 'Martin' });
    expect(don.MembreUUID).toBe(membre);
    await appel('delete', `/membres/${membre}`).expect(204);
    const lu = (await appel('get', `/dons/${don.PK_UUID}`).expect(200)).body;
    expect(lu).toMatchObject({ MembreUUID: null, Nom: 'MARTIN' });
    // Le lien perdu n'empêche pas de corriger le don
    await appel(
      'put',
      `/dons/${don.PK_UUID}`,
      saisie({ MembreUUID: membre, Nom: 'Martin' }),
    ).expect(400);
    await appel(
      'put',
      `/dons/${don.PK_UUID}`,
      saisie({ Nom: 'Martin', Prenom: 'Paul' }),
    ).expect(200);
  });

  it('filtre par année et recherche', async () => {
    await creer({ DateDuDon: '2025-12-31', Nom: 'Leclerc' });
    await creer({ Nom: 'Lefèvre', Prenom: 'Anne' });
    const noms = async (q: Record<string, string>) =>
      (
        await http().get('/dons').query(q).set('Cookie', cookie).expect(200)
      ).body.map((d: { Nom: string }) => d.Nom);
    expect(await noms({})).toEqual(['LEFÈVRE', 'LECLERC']);
    expect(await noms({ annee: '2025' })).toEqual(['LECLERC']);
    expect(await noms({ recherche: 'lefevre anne' })).toEqual(['LEFÈVRE']);
    expect(await noms({ recherche: '00001' })).toEqual(['LECLERC']);
  });

  describe('réglages des reçus fiscaux', () => {
    const reglages = (corps: object = {}) => ({
      NumeroRNA: 'w 671 234 567',
      Pays: 'France',
      Objet: 'Pratique du yoga',
      TypeOrganisme: 'loi1901',
      TypeAutre: 'resté',
      DateDecret: '2020-01-01',
      DatePublication: '',
      DateArrete: '',
      DateAgrement: '',
      Article200: true,
      Article978: false,
      Article238: true,
      SignataireNom: 'Jean Dupont',
      SignataireQualite: 'Président',
      DroitConfirme: true,
      ...corps,
    });

    it('liste ce qui manque, efface les précisions inutiles, date la confirmation', async () => {
      const vide = (await appel('get', '/parametres/recus-fiscaux').expect(200))
        .body;
      expect(vide.Manques).toContain(
        'le numéro RNA ou le SIRET (Paramètres, Association)',
      );
      // Le RNA se saisit dans l'Association (fiche écrite seule : nom et adresse restent à saisir)
      await app
        .get(FichesXDataService)
        .ecrireObjet(
          { XNom: 'Association', XType: 'Configuration' },
          { NumeroRNA: 'W671234567' },
        );
      expect(vide.Manques).toContain("le type d'organisme");
      expect(vide.Manques).toContain('la confirmation du droit aux reçus');
      const lu = (
        await appel('put', '/parametres/recus-fiscaux', reglages()).expect(200)
      ).body;
      expect(lu).toMatchObject({
        NumeroRNA: 'W671234567',
        TypeAutre: '',
        DateDecret: '',
        Confirmation: { Par: 'JD' },
      });
      // Il manque encore le nom et l'adresse de l'association
      expect(lu.Manques).toEqual([
        "le nom de l'association",
        "l'adresse de l'association",
      ]);
      const up = (
        await appel(
          'put',
          '/parametres/recus-fiscaux',
          reglages({ TypeOrganisme: 'utilitePublique' }),
        ).expect(200)
      ).body;
      expect(up.Manques).toContain(
        'la date de publication au Journal officiel',
      );
      expect(up.DateDecret).toBe('2020-01-01');
      const non = (
        await appel(
          'put',
          '/parametres/recus-fiscaux',
          reglages({ DroitConfirme: false }),
        ).expect(200)
      ).body;
      expect(non.Confirmation).toBeNull();
    });

    it.each([
      [{ NumeroRNA: 'W12' }, 'RNA'],
      [{ TypeOrganisme: 'societe' }, "Type d'organisme inconnu"],
      [{ TypeOrganisme: 'presse' }, 'reçu des entreprises'],
      [{ TypeOrganisme: 'federationPME' }, 'reçu des particuliers'],
      [{ TypeOrganisme: 'utilitePublique', DateDecret: '2999-01-01' }, 'futur'],
      [{ TypeOrganisme: 'loi1901', Article978: true }, 'IFI'],
    ])('refuse %j', async (corps, message) => {
      const { body } = await appel(
        'put',
        '/parametres/recus-fiscaux',
        reglages(corps),
      ).expect(400);
      expect(JSON.stringify(body.message)).toContain(message);
    });

    it('donne les types d’organisme des deux modèles', async () => {
      const types = (
        await appel('get', '/parametres/recus-fiscaux/organismes').expect(200)
      ).body as { Code: string; Particuliers: string | null }[];
      expect(types.find((t) => t.Code === 'loi1901')?.Particuliers).toBe(
        'Association loi 1901',
      );
    });
  });

  describe('reçus fiscaux des particuliers', () => {
    const AN = new Date().getFullYear();
    /** Association et réglages complets. */
    const pret = async (corps: object = {}) => {
      await appel('put', '/parametres/association', {
        Nom: 'Club Test',
        Adresse1: '1 rue du Test',
        Adresse2: '',
        CP: '67000',
        Ville: 'Strasbourg',
        Email: '',
        SIRET: '73282932000074',
        APE: '',
      }).expect(200);
      await appel('put', '/parametres/recus-fiscaux', {
        NumeroRNA: '',
        Pays: 'France',
        Objet: 'Pratique du yoga',
        TypeOrganisme: 'utilitePublique',
        TypeAutre: '',
        DateDecret: '2020-01-02',
        DatePublication: '2020-01-10',
        DateArrete: '',
        DateAgrement: '',
        Article200: true,
        Article978: false,
        Article238: false,
        SignataireNom: 'Jean Dupont',
        SignataireQualite: 'Président',
        DroitConfirme: true,
        ...corps,
      }).expect(200);
    };
    /** Vérifie en caisse tout ce qui ne l'est pas : un reçu l'exige pour un don en argent. */
    const verifierCaisse = async () => {
      const lignes = await prisma.caisse.findMany({
        where: { Verifie: false, DateCloture: null },
      });

      if (lignes.length > 0) {
        await appel('post', '/caisse/verification', {
          Mouvements: lignes.map((l) => l.PK_UUID),
          Total:
            lignes.reduce(
              (t, l) =>
                t +
                (l.Recette ? 1 : -1) *
                  Math.round(l.MontantTTC.toNumber() * 100),
              0,
            ) / 100,
        }).expect(204);
      }
    };
    /** Vérifie la caisse, puis délivre ; renvoie la réponse, au statut attendu. */
    const emettre = async (id: string, statut: number) => {
      await verifierCaisse();
      return appel('post', `/dons/${id}/recu`).expect(statut);
    };

    it('attend la vérification en caisse d’un don en argent, et le dit avant', async () => {
      await pret();
      const don = await creer();
      const sansCaisse = await creer({
        Nature: 'frais',
        TypePaiement: '',
        NumeroCheque: '',
      });
      const { body: controle } = await appel(
        'get',
        `/dons/${don.PK_UUID}/recu/controle`,
      ).expect(200);
      expect(controle).toEqual({
        Problemes: [expect.stringContaining('pas encore vérifié en caisse')],
        Apercu: true,
      });
      const refus = await appel('post', `/dons/${don.PK_UUID}/recu`).expect(
        409,
      );
      expect(refus.body.message).toContain('pas encore vérifié en caisse');
      // Frais de bénévole : rien en caisse, rien à attendre
      expect(
        (await appel('get', `/dons/${sansCaisse.PK_UUID}/recu/controle`)).body,
      ).toEqual({ Problemes: [], Apercu: true });
      await verifierCaisse();
      expect(
        (await appel('get', `/dons/${don.PK_UUID}/recu/controle`)).body,
      ).toEqual({ Problemes: [], Apercu: true });
      await appel('post', `/dons/${don.PK_UUID}/recu`).expect(200);
      expect(
        (await appel('get', `/dons/${don.PK_UUID}/recu/controle`)).body
          .Problemes,
      ).toEqual([expect.stringContaining('déjà le reçu')]);
      // Adresse manquante : pas de spécimen possible, cause donnée
      const incomplet = await creer({
        Adresse1: '',
        Nature: 'frais',
        TypePaiement: '',
        NumeroCheque: '',
      });
      expect(
        (await appel('get', `/dons/${incomplet.PK_UUID}/recu/controle`)).body,
      ).toEqual({
        Problemes: [expect.stringContaining('Adresse du donateur')],
        Apercu: false,
      });
    });

    it('refuse tant que les réglages sont incomplets, mais montre un spécimen', async () => {
      const don = await creer();
      const { body } = await emettre(don.PK_UUID, 409);
      expect(body.message).toContain('Paramètres, Reçus fiscaux');
      const apercu = await appel('get', `/dons/${don.PK_UUID}/recu/apercu`)
        .buffer(true)
        .expect(200);
      expect(apercu.headers['content-type']).toBe('application/pdf');
      expect(apercu.body.subarray(0, 5).toString()).toBe('%PDF-');
      expect(await prisma.recusFiscaux.count()).toBe(0);
    });

    it('délivre un reçu numéroté, scellé, et fige le don', async () => {
      await pret();
      const a = await creer();
      const b = await creer({
        Nom: 'Martin',
        Nature: 'frais',
        TypePaiement: '',
      });
      const recuA = (await emettre(a.PK_UUID, 200)).body;
      expect(recuA.Recu).toMatchObject({ Numero: `${AN}-00001` });
      await emettre(a.PK_UUID, 409);
      const recuB = (await emettre(b.PK_UUID, 200)).body;
      expect(recuB.Recu.Numero).toBe(`${AN}-00002`);

      const [r1, r2] = await prisma.recusFiscaux.findMany({
        orderBy: { Rang: 'asc' },
      });
      expect(r1).toMatchObject({ Rang: 1, Entreprise: false });
      expect(r1.Checksum).toMatch(/^v1:[0-9a-f]{64}$/);
      expect(r2.Rang).toBe(2);
      expect(r1.Contenu).toMatchObject({
        Organisme: {
          Identifiant: 'SIREN 732829320',
          Type: "Association ou fondation reconnue d'utilité publique par décret en date du 02/01/2020 publié au Journal officiel du 10/01/2020",
        },
        Donateur: { Nom: 'DUPONT', Prenom: 'Marie-Anne' },
        Montant: 5000,
        Paiements: ['cheque'],
        Formes: ['manuel'],
        Natures: ['numeraire'],
        DateDon: '2026-03-10',
        Article200: true,
      });
      // Nom du document sans le nom du donateur
      const docs = await prisma.documents.findMany({ where: { RefTable: 20 } });
      expect(docs.map((d) => d.Nom).sort()).toEqual([
        `Reçu fiscal ${AN}-00001`,
        `Reçu fiscal ${AN}-00002`,
      ]);
      const pdf = await appel('get', `/dons/${a.PK_UUID}/recu`)
        .buffer(true)
        .expect(200);
      expect(pdf.body.subarray(0, 5).toString()).toBe('%PDF-');

      // Don figé tant que le reçu vaut
      await appel(
        'put',
        `/dons/${a.PK_UUID}`,
        saisie({ Nom: 'Durand' }),
      ).expect(409);
      await appel('post', `/dons/${a.PK_UUID}/retrait`, { Motif: 'x' }).expect(
        409,
      );
      const lus = (await appel('get', '/dons').expect(200)).body as {
        Recu: { Numero: string } | null;
      }[];
      expect(lus.every((d) => d.Recu)).toBe(true);
    });

    it('annule un reçu erroné : PDF gardé, don corrigé, nouveau numéro', async () => {
      await pret();
      const don = await creer();
      await emettre(don.PK_UUID, 200);
      await appel('post', `/dons/${don.PK_UUID}/recu/annulation`, {}).expect(
        400,
      );
      const annule = (
        await appel('post', `/dons/${don.PK_UUID}/recu/annulation`, {
          Motif: 'Nom mal écrit',
        }).expect(200)
      ).body;
      expect(annule).toMatchObject({
        Recu: null,
        RecusAnnules: [`${AN}-00001`],
      });
      await appel('get', `/dons/${don.PK_UUID}/recu`).expect(404);
      await appel('post', `/dons/${don.PK_UUID}/recu/annulation`, {
        Motif: 'x',
      }).expect(409);
      expect(
        (await prisma.documents.findMany({ where: { RefTable: 20 } })).map(
          (d) => d.Nom,
        ),
      ).toEqual([`Reçu fiscal ${AN}-00001 annulé`]);
      await appel(
        'put',
        `/dons/${don.PK_UUID}`,
        saisie({ Nom: 'Durand' }),
      ).expect(200);
      const nouveau = (await emettre(don.PK_UUID, 200)).body;
      expect(nouveau.Recu.Numero).toBe(`${AN}-00002`);
      const r = await prisma.recusFiscaux.findFirst({ where: { Rang: 1 } });
      expect(r).toMatchObject({
        Annulation: { Par: 'JD', Motif: 'Nom mal écrit' },
      });
    });

    it('refuse l’annulation en caisse d’un don qui a un reçu', async () => {
      await pret();
      const don = await creer();
      const [m] = await caisse();
      await appel('post', '/caisse/verification', {
        Mouvements: [m.PK_UUID],
        Total: 50,
      }).expect(204);
      await emettre(don.PK_UUID, 200);
      const { body } = await appel('post', `/caisse/${m.PK_UUID}/annulation`, {
        Motif: 'Chèque refusé',
      }).expect(409);
      expect(body.message).toContain('reçu fiscal');
      await appel('post', `/dons/${don.PK_UUID}/annulation`, {
        Motif: 'Chèque refusé',
      }).expect(409);
    });

    const acme = {
      Entreprise: true,
      Nom: 'Acme',
      Prenom: '',
      Civilite: '',
      FormeJuridique: 'SARL',
      SIREN: '732829320',
    };

    it('délivre le reçu des entreprises : nature et versements séparés', async () => {
      await pret({ Article238: true });
      const argent = await creer({ ...acme, TypePaiement: 'Virement' });
      const nature = await creer({
        ...acme,
        Nature: 'autres',
        TypePaiement: '',
        Detail: 'Vingt tapis de yoga',
        Montant: 300,
      });
      expect((await emettre(argent.PK_UUID, 200)).body.Recu.Numero).toBe(
        `${AN}-00001`,
      );
      await emettre(nature.PK_UUID, 200);
      const [r1, r2] = await prisma.recusFiscaux.findMany({
        orderBy: { Rang: 'asc' },
      });
      expect(r1).toMatchObject({
        Entreprise: true,
        Contenu: {
          Modele: '16216*03',
          Donateur: { Nom: 'Acme', FormeJuridique: 'SARL', SIREN: '732829320' },
          Organisme: {
            Type: "Association ou fondation reconnue d'utilité publique par décret en date du 02/01/2020 publié au Journal officiel du 10/01/2020",
          },
          Nature: 0,
          Versements: 5000,
          Formes: ['virement'],
          Montant: 5000,
        },
      });
      expect(r2.Contenu).toMatchObject({
        Nature: 30000,
        Description: 'Vingt tapis de yoga',
        Versements: 0,
        Formes: [],
      });
      const pdf = await appel('get', `/dons/${nature.PK_UUID}/recu`)
        .buffer(true)
        .expect(200);
      expect(pdf.body.subarray(0, 5).toString()).toBe('%PDF-');
    });

    it.each([
      [acme, {}, '238 bis'],
      [{ ...acme, SIREN: '' }, { Article238: true }, 'SIREN'],
      [
        {},
        { Article200: false, Article238: true },
        'que le reçu des entreprises',
      ],
      [{ Adresse1: '' }, {}, 'Adresse du donateur'],
      [
        { Nature: 'abandon', TypePaiement: '' },
        { Article200: false, Article978: true },
        'IFI',
      ],
    ])('refuse le don %j', async (don, reglages, message) => {
      await pret(reglages);
      const d = await creer(don);
      const { body } = await emettre(d.PK_UUID, 409);
      expect(body.message).toContain(message);
    });

    describe('reçu annuel ou par période', () => {
      type Groupe = {
        Donateur: string;
        Dons: { PK_UUID: string }[];
        Montant: number;
        Probleme: string;
      };
      const groupes = async (du: string, au: string) => {
        await verifierCaisse();
        return (
          await appel('get', `/dons/recus-periode?du=${du}&au=${au}`).expect(
            200,
          )
        ).body as Groupe[];
      };
      const delivrer = async (dons: { PK_UUID: string }[], statut: number) => {
        await verifierCaisse();
        return appel('post', '/dons/recus-periode', {
          Dons: dons.map((d) => d.PK_UUID),
        }).expect(statut);
      };

      it('réunit les dons de l’année par donateur, en un seul reçu', async () => {
        await pret();
        const a1 = await creer({ DateDuDon: '2026-01-15', Montant: 20 });
        const a2 = await creer({
          DateDuDon: '2026-06-15',
          Montant: 30,
          TypePaiement: 'Virement',
          NumeroCheque: '',
        });
        // Même personne saisie avec d'autres majuscules et accents
        const a3 = await creer({
          Nom: 'DUPONT',
          Prenom: 'Marie-Anné',
          DateDuDon: '2026-09-01',
          Nature: 'frais',
          TypePaiement: '',
          NumeroCheque: '',
        });
        const martin = await creer({ Nom: 'Martin', DateDuDon: '2026-02-01' });
        await creer({ DateDuDon: '2025-12-31' });
        const durand = await creer({ Nom: 'Durand' });
        await emettre(durand.PK_UUID, 200);

        const liste = await groupes('2026-01-01', '2026-12-31');
        expect(
          liste.map((g) => [g.Donateur, g.Dons.length, g.Montant]),
        ).toEqual([
          ['DUPONT Marie-Anné', 3, 100],
          ['MARTIN Marie-Anne', 1, 50],
        ]);
        expect(liste.every((g) => g.Probleme === '')).toBe(true);
        const apercu = await appel(
          'get',
          `/dons/recus-periode/apercu?dons=${a1.PK_UUID},${a2.PK_UUID}`,
        )
          .buffer(true)
          .expect(200);
        expect(apercu.body.subarray(0, 5).toString()).toBe('%PDF-');

        const { body } = await delivrer([a3, a1, a2], 200);
        expect(body).toEqual({ Numero: `${AN}-00002` });
        const recu = await prisma.recusFiscaux.findFirst({
          where: { Numero: body.Numero },
        });
        expect(recu).toMatchObject({
          Rang: 2,
          Contenu: {
            Modele: '11580*05',
            Montant: 10000,
            DateDon: 'du 15/01/2026 au 01/09/2026 (3 dons, détail joint)',
            Natures: ['numeraire', 'frais'],
            Paiements: ['cheque', 'virement'],
            Donateur: { Prenom: 'Marie-Anné' },
          },
        });
        expect(
          (recu!.Contenu as { Dons: { ID_Don: string }[] }).Dons.map(
            (d) => d.ID_Don,
          ),
        ).toEqual([a1.ID_Don, a2.ID_Don, a3.ID_Don]);
        for (const d of [a1, a2, a3]) {
          const lu = (await appel('get', `/dons/${d.PK_UUID}`).expect(200))
            .body;
          expect(lu.Recu.Numero).toBe(`${AN}-00002`);
        }
        // Jamais deux reçus valides pour un don
        await delivrer([a1], 409);
        await emettre(a2.PK_UUID, 409);
        expect(
          (await groupes('2026-01-01', '2026-12-31')).map((g) => g.Donateur),
        ).toEqual(['MARTIN Marie-Anne']);

        // Deux donateurs : refusé
        const lefevre = await creer({
          Nom: 'Lefèvre',
          DateDuDon: '2026-04-01',
        });
        const melange = await delivrer([martin, lefevre], 409);
        expect(melange.body.message).toContain('même donateur');

        // Annulé depuis un de ses dons : tous redeviennent libres
        await appel('post', `/dons/${a2.PK_UUID}/recu/annulation`, {
          Motif: 'Adresse changée',
        }).expect(200);
        for (const d of [a1, a2, a3]) {
          const lu = (await appel('get', `/dons/${d.PK_UUID}`).expect(200))
            .body;
          expect(lu).toMatchObject({
            Recu: null,
            RecusAnnules: [`${AN}-00002`],
          });
        }
      });

      it('refuse deux années civiles pour un particulier, les permet pour une entreprise', async () => {
        await pret({ Article238: true });
        const d1 = await creer({ DateDuDon: '2025-12-01' });
        const d2 = await creer({ DateDuDon: '2026-01-10' });
        const [g] = await groupes('2025-07-01', '2026-06-30');
        expect(g.Probleme).toContain('même année civile');
        await delivrer([d1, d2], 409);

        const e1 = await creer({
          ...acme,
          DateDuDon: '2025-12-01',
          TypePaiement: 'Virement',
          NumeroCheque: '',
        });
        const e2 = await creer({
          ...acme,
          DateDuDon: '2026-01-10',
          Nature: 'autres',
          Detail: 'Dix tapis',
          TypePaiement: '',
          NumeroCheque: '',
          Montant: 120,
        });
        const { body } = await delivrer([e1, e2], 200);
        const recu = await prisma.recusFiscaux.findFirst({
          where: { Numero: body.Numero },
        });
        expect(recu).toMatchObject({
          Entreprise: true,
          Contenu: {
            Periode: 'du 01/12/2025 au 10/01/2026 (2 dons, détail joint)',
            Versements: 5000,
            Nature: 12000,
            Description: 'Dix tapis',
            Formes: ['virement'],
            Montant: 17000,
          },
        });
      });

      it.each([
        ['2026-02-01', '2026-01-01'],
        ['2026-01-01', '2027-01-01'],
        ['2026-13-01', '2026-12-31'],
      ])('refuse la période du %s au %s', async (du, au) => {
        await appel('get', `/dons/recus-periode?du=${du}&au=${au}`).expect(400);
      });

      it('récapitule la déclaration annuelle : dons perçus avec reçu en vigueur, sans nom', async () => {
        await pret({ Article238: true });
        const seul = await creer({ DateDuDon: '2026-02-01' });
        await emettre(seul.PK_UUID, 200);
        const m1 = await creer({
          Nom: 'Martin',
          DateDuDon: '2026-03-01',
          Montant: 30.4,
        });
        const m2 = await creer({ Nom: 'Martin', DateDuDon: '2026-04-01' });
        await delivrer([m1, m2], 200);
        const e1 = await creer({ ...acme, DateDuDon: '2025-12-01' });
        const e2 = await creer({
          ...acme,
          DateDuDon: '2026-01-10',
          Montant: 120,
        });
        const { body: entreprise } = await delivrer([e1, e2], 200);
        await creer({ Nom: 'Sans', DateDuDon: '2026-05-01', Montant: 20 });
        const annule = await creer({ Nom: 'Annulé', DateDuDon: '2026-06-01' });
        await emettre(annule.PK_UUID, 200);
        await appel('post', `/dons/${annule.PK_UUID}/recu/annulation`, {
          Motif: 'Erreur',
        }).expect(200);

        const { body } = await appel(
          'get',
          '/dons/recapitulatif?du=2026-01-01&au=2026-12-31',
        ).expect(200);
        expect(body).toEqual({
          Du: '2026-01-01',
          Au: '2026-12-31',
          Montant: 250.4,
          MontantDeclare: 250,
          Recus: 3,
          Particuliers: { Montant: 130.4, Recus: 2 },
          Entreprises: { Montant: 120, Recus: 1 },
          SansRecu: { Dons: 2, Montant: 70 },
          HorsPeriode: [entreprise.Numero],
        });
        expect(JSON.stringify(body)).not.toMatch(/MARTIN|DUPONT|Acme/i);
        await appel(
          'get',
          '/dons/recapitulatif?du=2026-12-31&au=2026-01-01',
        ).expect(400);
      });

      it('tient le registre des reçus, annulés compris, dans l’ordre', async () => {
        await pret();
        const a = await creer();
        const m1 = await creer({ Nom: 'Martin', DateDuDon: '2026-02-01' });
        const m2 = await creer({ Nom: 'Martin', DateDuDon: '2026-03-01' });
        await emettre(a.PK_UUID, 200);
        await delivrer([m1, m2], 200);
        await appel('post', `/dons/${a.PK_UUID}/recu/annulation`, {
          Motif: 'Nom mal écrit',
        }).expect(200);
        const { body } = await appel(
          'get',
          `/dons/registre-recus?du=${AN}-01-01&au=${AN}-12-31`,
        ).expect(200);
        expect(body).toEqual([
          {
            Numero: `${AN}-00001`,
            DateEmission: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
            Entreprise: false,
            Donateur: 'DUPONT Marie-Anne',
            Dons: [a.ID_Don],
            Montant: 50,
            Annulation: {
              Date: expect.any(String),
              Par: 'JD',
              Motif: 'Nom mal écrit',
            },
          },
          expect.objectContaining({
            Numero: `${AN}-00002`,
            Donateur: 'MARTIN Marie-Anne',
            Dons: [m1.ID_Don, m2.ID_Don],
            Montant: 100,
            Annulation: null,
          }),
        ]);
        await appel(
          'get',
          `/dons/registre-recus?du=${AN + 1}-01-01&au=${AN + 1}-12-31`,
        ).expect(200, []);
      });

      it('donne l’empreinte des reçus et de la caisse, et retrouve un code imprimé', async () => {
        await appel('get', '/sceaux/empreintes').expect(200, {
          Factures: null,
          Recus: null,
          Caisse: null,
        });
        await pret();
        const a = await creer();
        const b = await creer({ Nom: 'Martin' });
        await emettre(a.PK_UUID, 200);
        await emettre(b.PK_UUID, 200);
        const { Recus, Caisse } = (
          await appel('get', '/sceaux/empreintes').expect(200)
        ).body;
        const r2 = await prisma.recusFiscaux.findFirstOrThrow({
          where: { Rang: 2 },
        });
        expect(Recus).toMatchObject({
          Suite: 'recus',
          Rang: 2,
          Piece: r2.Numero,
          Sceau: r2.Checksum,
        });
        expect(Recus.Code).toMatch(/^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
        expect(r2.Checksum.slice(3, 15).toUpperCase()).toBe(
          Recus.Code.replace(/-/g, ''),
        );
        expect(Caisse).toMatchObject({ Suite: 'caisse', Rang: 2 });

        // Code saisi en minuscules, sans tirets
        const trouve = await appel(
          'get',
          `/sceaux/empreintes/recherche?code=${Recus.Code.replace(/-/g, '').toLowerCase()}`,
        ).expect(200);
        expect(trouve.body).toEqual([Recus]);
        await appel('get', '/sceaux/empreintes/recherche?code=XYZ').expect(400);

        // Suite scellée de nouveau depuis l'impression : le code n'existe plus
        await prisma.recusFiscaux.update({
          where: { PK_UUID: r2.PK_UUID },
          data: { Checksum: `v2:${'1'.repeat(64)}` },
        });
        await appel(
          'get',
          `/sceaux/empreintes/recherche?code=${Recus.Code}`,
        ).expect(200, []);
      });

      it('scelle les reçus avec la clé une fois créée, sans casser la chaîne', async () => {
        await pret();
        const a = await creer();
        const b = await creer({ Nom: 'Martin' });
        await emettre(a.PK_UUID, 200);
        await appel('post', '/parametres/cle-sceaux').expect(201);
        await emettre(b.PK_UUID, 200);
        const [r1, r2] = await prisma.recusFiscaux.findMany({
          orderBy: { Rang: 'asc' },
        });
        expect(r1.Checksum).toMatch(/^v1:/);
        expect(r2.Checksum).toMatch(/^v2:/);
        const controle = async () =>
          (await appel('get', '/dons/sceaux').expect(200)).body.Anomalies;
        expect(await controle()).toEqual([]);

        // Dernier reçu rescellé sans la clé (calcul connu) : vu grâce au point d'activation
        await prisma.recusFiscaux.update({
          where: { PK_UUID: r2.PK_UUID },
          data: { Checksum: `v1:${'0'.repeat(64)}` },
        });
        expect(await controle()).toEqual([
          {
            Numero: r2.Numero,
            Problemes: [expect.stringContaining('Scellé sans la clé')],
          },
        ]);
      });

      it('contrôle les sceaux des reçus et signale ce qui a changé hors du logiciel', async () => {
        await pret({ Article238: true });
        const a = await creer();
        const m1 = await creer({ Nom: 'Martin', DateDuDon: '2026-02-01' });
        const m2 = await creer({ Nom: 'Martin', DateDuDon: '2026-03-01' });
        const e = await creer({
          ...acme,
          Nature: 'autres',
          Detail: 'Dix tapis',
          TypePaiement: '',
          NumeroCheque: '',
        });
        const d = await creer({ Nom: 'Durand' });
        await emettre(a.PK_UUID, 200);
        await delivrer([m1, m2], 200);
        await emettre(e.PK_UUID, 200);
        await emettre(d.PK_UUID, 200);
        await appel('post', `/dons/${a.PK_UUID}/recu/annulation`, {
          Motif: 'Erreur',
        }).expect(200);
        const controler = async () =>
          (await appel('get', '/dons/sceaux').expect(200)).body as {
            Controles: number;
            Anomalies: { Numero: string; Problemes: string[] }[];
          };

        // Base saine : sceaux recalculés à l'identique (contenu relu du jsonb)
        expect(await controler()).toEqual({
          Controles: 4,
          NonVerifiables: 0,
          Anomalies: [],
        });

        const [r1, r2, r3, r4] = await prisma.recusFiscaux.findMany({
          orderBy: { Rang: 'asc' },
        });
        // Nom changé dans le contenu du reçu 2
        await prisma.$executeRaw`UPDATE "RecusFiscaux"
          SET "Contenu" = jsonb_set("Contenu", '{Donateur,Nom}', '"MARTINEZ"')
          WHERE "PK_UUID" = ${r2.PK_UUID}`;
        // Montant d'un don couvert par le reçu 3 changé
        await prisma.donateurs.update({
          where: { PK_UUID: e.PK_UUID },
          data: { Montant: 999 },
        });
        // PDF du reçu 1 effacé du disque
        const doc1 = await prisma.documents.findFirstOrThrow({
          where: { RefUUID: r1.PK_UUID },
        });
        await rm(join(dossier, doc1.Doc!));
        let anomalies = (await controler()).Anomalies;
        expect(anomalies).toEqual([
          { Numero: r1.Numero, Problemes: ['PDF enregistré introuvable'] },
          {
            Numero: r2.Numero,
            Problemes: [expect.stringContaining('Le sceau ne correspond plus')],
          },
          {
            Numero: r3.Numero,
            Problemes: [
              `Le montant du don n° ${e.ID_Don} a été modifié hors du logiciel`,
            ],
          },
        ]);

        // Dernier reçu supprimé de la base : son PDF noté et son don le trahissent
        await prisma.recusFiscaux.delete({ where: { PK_UUID: r4.PK_UUID } });
        anomalies = (await controler()).Anomalies;
        expect(anomalies).toEqual(
          expect.arrayContaining([
            {
              Numero: `Reçu fiscal ${r4.Numero}`,
              Problemes: [expect.stringContaining('Reçu supprimé de la base')],
            },
            {
              Numero: `Don n° ${d.ID_Don}`,
              Problemes: [expect.stringContaining('reçu supprimé ou annulé')],
            },
          ]),
        );

        // Reçu du milieu supprimé : trou dans les rangs et les numéros
        await prisma.recusFiscaux.delete({ where: { PK_UUID: r2.PK_UUID } });
        const r3Ensuite = (await controler()).Anomalies.find(
          (x) => x.Numero === r3.Numero,
        );
        expect(r3Ensuite?.Problemes).toEqual(
          expect.arrayContaining([
            expect.stringContaining('rang 2'),
            `Le numéro ${r2.Numero} manque`,
            expect.stringContaining('Le sceau ne correspond plus'),
          ]),
        );
      });

      it('refuse une liste vide ou un identifiant inconnu', async () => {
        await delivrer([], 400);
        await appel('post', '/dons/recus-periode', { Dons: ['x'] }).expect(400);
      });
    });
  });
});
