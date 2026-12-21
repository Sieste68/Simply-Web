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

describe('Dons (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let cookie: string;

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
        MotDePasse: 'secret',
        Confirmation: 'secret',
      })
      .expect(201);
    const reponse = await http()
      .post('/connexion')
      .send({ Initiales: 'JD', MotDePasse: 'secret' })
      .expect(200);
    cookie = reponse.headers['set-cookie'][0].split(';')[0];
  });

  afterAll(async () => {
    if (prisma) await vider();
    await app?.close();
  });

  it('exige une connexion', async () => {
    await http().get('/dons').expect(401);
    await http().post('/dons').send(saisie()).expect(401);
    await http().get('/parametres/recus-fiscaux').expect(401);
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
    expect(liste[0]).toMatchObject({ Lie: true, Don: { ID_Don: '00001' } });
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
});
