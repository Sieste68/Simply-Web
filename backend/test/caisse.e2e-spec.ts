import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configurerApplication } from '../src/configurer-application';
import type { Prisma } from '../src/generated/prisma/client';
import { PrismaService } from '../src/prisma/prisma.service';

// Ces tests VIDENT des tables : base dédiée obligatoire, dont le nom finit par _test
const url = process.env.DATABASE_URL_TEST ?? '';

if (!url || !new URL(url).pathname.endsWith('_test')) {
  throw new Error(
    'DATABASE_URL_TEST doit désigner une base dont le nom finit par _test',
  );
}

describe('Caisse (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let cookie: string;
  let dossier: string;

  const http = () => request(app.getHttpServer());
  const appel = (
    methode: 'get' | 'post' | 'put' | 'patch' | 'delete',
    chemin: string,
    corps?: object,
  ) => http()[methode](chemin).set('Cookie', cookie).send(corps);
  const membre = async (corps: object) =>
    (await appel('post', '/membres', { Actif: true, ...corps }).expect(201))
      .body.PK_UUID as string;
  const saisie = (corps: object = {}) => ({
    Recette: false,
    DateEmission: '2026-03-10',
    Description: 'Ballons',
    MontantTTC: 120,
    MontantTVA: 20,
    TypePaiement: 'CB',
    NumeroCheque: '',
    CodeImputation: 'MATERIEL',
    PieceNumero: 'P-12',
    CotisationSociale: false,
    ...corps,
  });
  const creer = async (corps: object = {}) =>
    (await appel('post', '/caisse', saisie(corps)).expect(201)).body;
  const lister = async (criteres: Record<string, string> = {}) =>
    (
      await http()
        .get('/caisse')
        .query(criteres)
        .set('Cookie', cookie)
        .expect(200)
    ).body as Record<string, unknown>[];
  const noms = async (criteres: Record<string, string>) =>
    (await lister(criteres)).map((m) => m.Description);

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    dossier = await mkdtemp(join(tmpdir(), 'caisse-'));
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
    // SQL direct : Prisma ne remet pas à vide deux liens de Factures en un seul updateMany
    await prisma.$executeRaw`UPDATE "Factures" SET "FactureOrigineUUID" = NULL, "DeduiteDansUUID" = NULL`;
    await prisma.factures.deleteMany();
    await prisma.documents.deleteMany();
    await prisma.contacts.deleteMany();
    await prisma.adresses.deleteMany();
    // Les membres se référencent entre eux : liens retirés avant la suppression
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
    // Les autres fichiers de tests ne vident pas ces tables
    if (prisma) await vider();
    await app?.close();
    if (dossier) await rm(dossier, { recursive: true });
  });

  it('exige une connexion', async () => {
    await http().get('/caisse').expect(401);
    await http().get('/caisse/corrections').expect(401);
    await http().post('/caisse').send(saisie()).expect(401);
  });

  it('enregistre un mouvement, HT calculé', async () => {
    const m = await creer({ MontantTTC: 99.99, MontantTVA: 16.67 });
    expect(m).toMatchObject({
      Recette: false,
      MontantHT: 83.32,
      MontantTVA: 16.67,
      MontantTTC: 99.99,
      Verifie: false,
      Lie: false,
      Facture: null,
    });
    // Le n° ne concerne que les chèques
    expect((await creer({ NumeroCheque: '123' })).NumeroCheque).toBe('');
    expect(
      (await creer({ TypePaiement: 'Chèque', NumeroCheque: '123' }))
        .NumeroCheque,
    ).toBe('123');
  });

  it.each([
    [{ MontantTTC: 0 }, 'supérieur à 0'],
    [{ MontantTTC: -5 }, 'supérieur à 0'],
    [{ MontantTTC: 1.001 }, '2 décimales'],
    [{ MontantTVA: 121 }, 'dépasse le montant TTC'],
    [{ MontantTVA: -1 }, 'négative'],
    [{ Description: '  ' }, 'description est obligatoire'],
    [{ DateEmission: '2999-01-01' }, 'futur'],
    [{ DateEmission: '2026-02-30' }, "n'existe pas"],
    [{ TypePaiement: 'Troc' }, 'nature de paiement'],
    [{ Verifie: true }, 'Verifie'],
  ])('refuse %j', async (corps, message) => {
    const { body } = await appel('post', '/caisse', saisie(corps)).expect(400);
    expect(JSON.stringify(body.message)).toContain(message);
    expect(await prisma.caisse.count()).toBe(0);
  });

  it('filtre par sens, période, imputation et recherche', async () => {
    await creer({ Description: 'Été', DateEmission: '2025-12-31' });
    await creer({
      Description: 'Buvette',
      Recette: true,
      CodeImputation: 'Fête',
    });
    await creer({ Description: 'Loyer', DateEmission: '2026-04-01' });
    expect(await noms({})).toEqual(['Loyer', 'Buvette', 'Été']);
    expect(await noms({ filtre: 'recettes' })).toEqual(['Buvette']);
    expect(await noms({ filtre: 'depenses' })).toEqual(['Loyer', 'Été']);
    expect(await noms({ du: '2025-12-31', au: '2026-03-10' })).toEqual([
      'Buvette',
      'Été',
    ]);
    expect(await noms({ imputation: 'fete' })).toEqual(['Buvette']);
    expect(await noms({ recherche: 'ete' })).toEqual(['Buvette', 'Été']);
    await appel('get', '/caisse?du=2026-02-01&au=2026-01-01').expect(400);
    await appel('get', '/caisse?du=2026-02-31').expect(400);
  });

  it('modifie et retire avec une trace', async () => {
    const { PK_UUID } = await creer();
    const url = `/caisse/${PK_UUID}`;
    await appel('put', url, saisie()).expect(200);
    expect((await appel('get', '/caisse/corrections')).body).toEqual([]);
    await appel('put', url, saisie({ MontantTTC: 60, MontantTVA: 10 })).expect(
      200,
    );
    await appel('post', `${url}/retrait`, { Motif: ' ' }).expect(400);
    await appel('post', `${url}/retrait`, { Motif: 'Doublon' }).expect(204);
    expect(await lister()).toEqual([]);
    const { body } = await appel('get', '/caisse/corrections').expect(200);
    expect(body).toHaveLength(2);
    expect(body.find((c: { Apres: unknown }) => c.Apres)).toMatchObject({
      Par: 'JD',
      Motif: '',
      Avant: { MontantTTC: 120 },
      Apres: { MontantTTC: 60, MontantHT: 50 },
    });
    expect(body.find((c: { Apres: unknown }) => !c.Apres)).toMatchObject({
      Motif: 'Doublon',
      Avant: { MontantTTC: 60 },
    });
    await appel('put', url, saisie()).expect(404);
    await appel('post', `${url}/retrait`, { Motif: 'x' }).expect(404);

    // Période : jour de la correction
    await prisma.xData.updateMany({
      where: { XNom: 'Correction caisse', PK_UUID: body[0].PK_UUID },
      data: { XDate: new Date('2025-06-30') },
    });
    const periode = async (criteres: string) =>
      (await appel('get', `/caisse/corrections?${criteres}`).expect(200)).body;
    expect(await periode('du=2025-06-30&au=2025-06-30')).toHaveLength(1);
    expect(await periode('du=2025-07-01')).toHaveLength(1);
    expect(await periode('au=2025-06-29')).toEqual([]);
    await appel(
      'get',
      '/caisse/corrections?du=2025-02-01&au=2025-01-01',
    ).expect(400);
  });

  it('réserve les corrections à ceux qui en ont le droit, si l’option est activée', async () => {
    const { PK_UUID: id } = await creer();
    const { PK_UUID: autre } = await creer();
    // Utilisateur simple (ni administrateur, ni droit « Corrections »)
    const marie = (
      await appel('post', '/utilisateurs', {
        Initiales: 'MB',
        Nom: 'Blanc',
        Prenom: 'Marie',
        Email: 'mb@exemple.fr',
        MotDePasse: 'Secret-2026!y',
        Confirmation: 'Secret-2026!y',
      }).expect(201)
    ).body;
    expect(marie).toMatchObject({ Administrateur: false, Corrections: false });
    const connexion = await http()
      .post('/connexion')
      .send({ Initiales: 'MB', MotDePasse: 'Secret-2026!y' })
      .expect(200);
    const cookieMarie = connexion.headers['set-cookie'][0].split(';')[0];
    const commeMarie = (
      methode: 'get' | 'put' | 'post' | 'patch',
      chemin: string,
      corps?: object,
    ) => http()[methode](chemin).set('Cookie', cookieMarie).send(corps);

    // Option désactivée (par défaut) : tout le monde corrige
    expect((await appel('get', '/parametres/corrections')).body).toEqual({
      Restreindre: false,
    });
    await commeMarie('put', `/caisse/${id}`, saisie({ MontantTTC: 60 })).expect(
      200,
    );

    // Option : réservée aux administrateurs
    await commeMarie('put', '/parametres/corrections', {
      Restreindre: true,
    }).expect(403);
    await appel('put', '/parametres/corrections', { Restreindre: true }).expect(
      200,
    );
    await commeMarie('put', `/caisse/${id}`, saisie()).expect(403);
    await commeMarie('post', `/caisse/${id}/retrait`, { Motif: 'x' }).expect(
      403,
    );
    await commeMarie('post', `/caisse/${id}/annulation`, {
      Motif: 'x',
    }).expect(403);
    // Saisir reste permis ; l'administrateur corrige toujours
    await commeMarie('post', '/caisse', saisie()).expect(201);
    await appel('put', `/caisse/${autre}`, saisie({ MontantTTC: 60 })).expect(
      200,
    );

    // Le droit se donne par un administrateur seulement
    await commeMarie('patch', `/utilisateurs/${marie.PK_UUID}`, {
      Corrections: true,
    }).expect(403);
    await appel('patch', `/utilisateurs/${marie.PK_UUID}`, {
      Corrections: true,
    }).expect(200);
    await commeMarie('put', `/caisse/${id}`, saisie()).expect(200);
    await commeMarie('post', `/caisse/${id}/retrait`, {
      Motif: 'Doublon',
    }).expect(204);
  });

  it('ne touche plus un mouvement vérifié', async () => {
    const { PK_UUID } = await creer();
    await prisma.caisse.update({ where: { PK_UUID }, data: { Verifie: true } });
    const url = `/caisse/${PK_UUID}`;
    await appel('put', url, saisie()).expect(409);
    await appel('post', `${url}/retrait`, { Motif: 'x' }).expect(409);
    await appel('put', `${url}/classement`, {
      CodeImputation: 'A',
      PieceNumero: '',
    }).expect(409);
    expect((await lister())[0].Verifie).toBe(true);
  });

  it('calcule le solde depuis le solde de départ', async () => {
    expect((await appel('get', '/caisse/solde').expect(200)).body).toEqual({
      Solde: null,
    });
    const { body } = await appel('get', '/parametres/facturation').expect(200);
    expect(body).toMatchObject({ SoldeDepart: 0, DateSoldeDepart: '' });
    const modifier = (corps: object) =>
      appel('put', '/parametres/facturation', { ...body, ...corps });
    await modifier({ SoldeDepart: 1, DateSoldeDepart: '2999-01-01' }).expect(
      400,
    );
    await modifier({ SoldeDepart: 1, DateSoldeDepart: '2026-02-30' }).expect(
      400,
    );
    await modifier({ SoldeDepart: 1.001, DateSoldeDepart: '' }).expect(400);
    await modifier({
      SoldeDepart: 500.5,
      DateSoldeDepart: '2026-01-01',
    }).expect(200);
    // Absents de la requête : gardés
    const sansSolde = { ...(body as Record<string, unknown>) };
    delete sansSolde.SoldeDepart;
    delete sansSolde.DateSoldeDepart;
    const garde = await appel(
      'put',
      '/parametres/facturation',
      sansSolde,
    ).expect(200);
    expect(garde.body).toMatchObject({
      SoldeDepart: 500.5,
      DateSoldeDepart: '2026-01-01',
    });

    await creer({ DateEmission: '2025-12-31', MontantTTC: 1000 }); // avant : ignoré
    await creer({ DateEmission: '2026-01-01', MontantTTC: 120 }); // dépense du jour : comptée
    await creer({ Recette: true, MontantTTC: 80.25, MontantTVA: 0 });
    expect(
      (await appel('get', '/caisse/solde').expect(200)).body.Solde,
    ).toMatchObject({
      DateDepart: '2026-01-01',
      SoldeDepart: 500.5,
      Recettes: 80.25,
      Depenses: 120,
      Solde: 460.75,
    });
    // Date effacée : plus de solde
    await modifier({ DateSoldeDepart: '' }).expect(200);
    expect((await appel('get', '/caisse/solde').expect(200)).body).toEqual({
      Solde: null,
    });
  });

  it("refuse la TVA d'une recette si l'association est exonérée", async () => {
    const avant = await creer({ Recette: true });
    const { body } = await appel('get', '/parametres/facturation').expect(200);
    await appel('put', '/parametres/facturation', {
      ...body,
      ExonerationTVA: '293B',
    }).expect(200);
    await appel('post', '/caisse', saisie({ Recette: true })).expect(400);
    await creer({ Recette: true, MontantTVA: 0 });
    // Dépense : la TVA du justificatif reste possible
    await creer();
    // Ancienne recette : corrigée sans toucher à sa TVA
    const url = `/caisse/${avant.PK_UUID}`;
    await appel('put', url, saisie({ Recette: true, Description: 'x' })).expect(
      200,
    );
    await appel('put', url, saisie({ Recette: true, MontantTVA: 5 })).expect(
      400,
    );
  });

  describe('vérification', () => {
    const verifier = (ids: string[], Total: number) =>
      appel('post', '/caisse/verification', { Mouvements: ids, Total });
    const controler = async () =>
      (await appel('get', '/caisse/sceaux').expect(200)).body;

    it('fige plusieurs mouvements, sans retour, et enchaîne les sceaux', async () => {
      const a = await creer({ DateEmission: '2026-02-01' });
      const b = await creer({ Recette: true, DateEmission: '2026-01-01' });
      const c = await creer({ MontantTTC: 50, MontantTVA: 0 });
      await verifier([], 0).expect(400);
      await verifier([a.PK_UUID], -119).expect(409);
      await verifier(['F'.repeat(32)], 0).expect(404);
      await verifier([a.PK_UUID, b.PK_UUID], 0).expect(204);
      await verifier([a.PK_UUID], -120).expect(409);
      expect(await noms({ filtre: 'averifier' })).toHaveLength(1);
      await verifier([c.PK_UUID], -50).expect(204);
      const lignes = await prisma.caisse.findMany({
        orderBy: { RangVerification: 'asc' },
      });
      expect(lignes.map((l) => l.PK_UUID)).toEqual([
        b.PK_UUID,
        a.PK_UUID,
        c.PK_UUID,
      ]);
      expect(lignes.map((l) => l.RangVerification)).toEqual([1, 2, 3]);
      expect(await controler()).toEqual({
        Controles: 3,
        NonVerifiables: 0,
        Anomalies: [],
      });
      const url = `/caisse/${a.PK_UUID}`;
      await appel('put', url, saisie()).expect(409);
      await appel('post', `${url}/retrait`, { Motif: 'x' }).expect(409);
    });

    it('donne des rangs uniques à des vérifications simultanées', async () => {
      const ids: string[] = [];
      for (let i = 0; i < 6; i++) ids.push((await creer()).PK_UUID);
      const reponses = await Promise.all(ids.map((id) => verifier([id], -120)));
      expect(reponses.map((r) => r.status)).toEqual(ids.map(() => 204));
      expect(await controler()).toMatchObject({ Controles: 6, Anomalies: [] });
    });

    it.each<[string, Prisma.CaisseUpdateInput, string]>([
      ['le sens', { Recette: true }, 'sceau'],
      ['le montant', { MontantTTC: 1 }, 'sceau'],
      ['la vérification', { Verifie: false }, 'retirée'],
      ['le rang', { RangVerification: null }, 'hors du logiciel'],
    ])(
      'le contrôle signale un changement en base : %s',
      async (_, data, texte) => {
        const a = await creer();
        const b = await creer();
        await verifier([a.PK_UUID, b.PK_UUID], -240).expect(204);
        await prisma.caisse.update({ where: { PK_UUID: b.PK_UUID }, data });
        expect(JSON.stringify((await controler()).Anomalies)).toContain(texte);
      },
    );

    it('signale une suppression, même la dernière, mais pas une imputation renommée', async () => {
      const ids: string[] = [];
      for (let i = 0; i < 3; i++) ids.push((await creer()).PK_UUID);
      await verifier(ids, -360).expect(204);
      await prisma.caisse.updateMany({ data: { CodeImputation: 'AUTRE' } });
      expect((await controler()).Anomalies).toEqual([]);
      await prisma.caisse.deleteMany({ where: { RangVerification: 3 } });
      expect(JSON.stringify(await controler())).toContain(
        'Vérifiés en dernier',
      );
      await prisma.caisse.deleteMany({ where: { RangVerification: 1 } });
      expect(JSON.stringify(await controler())).toContain(
        'Vérifiés juste avant',
      );
    });

    it('compte à part les mouvements vérifiés dans 4D', async () => {
      const { PK_UUID } = await creer();
      await prisma.caisse.update({
        where: { PK_UUID },
        data: { Verifie: true, Checksum: 'abcdef' },
      });
      expect(await controler()).toEqual({
        Controles: 0,
        NonVerifiables: 1,
        Anomalies: [],
      });
      // Annulable quand même
      await appel('post', `/caisse/${PK_UUID}/annulation`, {
        Motif: 'Erreur',
      }).expect(204);
      expect(await controler()).toMatchObject({ Controles: 1, Anomalies: [] });
    });

    it('annule par un mouvement inverse, une seule fois', async () => {
      const { PK_UUID } = await creer();
      const url = `/caisse/${PK_UUID}/annulation`;
      await appel('post', url, { Motif: 'Erreur' }).expect(409);
      await verifier([PK_UUID], -120).expect(204);
      await appel('post', url, { Motif: ' ' }).expect(400);
      const reponses = await Promise.all([
        appel('post', url, { Motif: 'Erreur' }),
        appel('post', url, { Motif: 'Erreur' }),
      ]);
      expect(reponses.map((r) => r.status).sort((x, y) => x - y)).toEqual([
        204, 409,
      ]);
      const lignes = await lister();
      const inverse = lignes.find((m) => m.Annulation === 'inverse')!;
      expect(inverse).toMatchObject({
        Recette: false,
        MontantHT: -100,
        MontantTVA: -20,
        MontantTTC: -120,
        Description: 'Annulation (Erreur) - Ballons',
        Verifie: true,
      });
      expect(lignes.find((m) => m.PK_UUID === PK_UUID)?.Annulation).toBe(
        'annule',
      );
      await appel('post', `/caisse/${inverse.PK_UUID as string}/annulation`, {
        Motif: 'x',
      }).expect(409);
      expect(await controler()).toMatchObject({ Controles: 2, Anomalies: [] });
    });
  });

  describe("mouvement d'une facture", () => {
    let facture: string;

    beforeEach(async () => {
      const MembreUUID = await membre({ Nom: 'Éloi', Prenom: 'Marc' });
      facture = (
        await appel('post', '/factures', {
          MembreUUID,
          Type: 380,
          Lignes: [
            {
              CodeActivite: '',
              Description: 'Yoga',
              Quantite: 1,
              MontantHT: 100,
              TauxTVA: 20,
              MotifTVA: '',
            },
          ],
          Remise: 0,
          RemiseCalculee: 0,
          Remarque: '',
        }).expect(201)
      ).body.PK_UUID;
      await appel('post', `/factures/${facture}/reglements`, {
        Montant: 30,
        DateEmission: '2026-03-10',
        TypePaiement: 'Espèce',
        NumeroCheque: '',
        Banque: '',
        CodeImputation: 'COURS',
        CotisationSociale: false,
      }).expect(201);
    });

    it("affiche l'acompte, et le laisse seulement classer", async () => {
      const [m] = await lister();
      expect(m).toMatchObject({
        Recette: true,
        MontantHT: 25,
        MontantTVA: 5,
        MontantTTC: 30,
        Lie: true,
        Facture: { PK_UUID: facture, IDFacture: '' },
      });
      const url = `/caisse/${m.PK_UUID as string}`;
      await appel('put', url, saisie()).expect(409);
      await appel('post', `${url}/retrait`, { Motif: 'x' }).expect(409);
      const { body } = await appel('put', `${url}/classement`, {
        CodeImputation: 'YOGA',
        PieceNumero: 'R-1',
      }).expect(200);
      expect(body).toMatchObject({
        CodeImputation: 'YOGA',
        PieceNumero: 'R-1',
        MontantTTC: 30,
        Facture: { PK_UUID: facture },
      });
    });

    it("reporte l'imputation sur le règlement", async () => {
      // Règlement d'une facture émise, sans passer par son PDF
      const PK_UUID = 'A'.repeat(32);
      await prisma.factures.update({
        where: { PK_UUID: facture },
        data: { Statut: 3, IDFacture: '2026-00001' },
      });
      await prisma.reglements.create({
        data: { PK_UUID, FactureUUID: facture, Montant: 30 },
      });
      await prisma.caisse.updateMany({ data: { ReglementUUID: PK_UUID } });
      const [m] = await lister();
      expect(m.Facture).toEqual({ PK_UUID: facture, IDFacture: '2026-00001' });
      await appel('put', `/caisse/${m.PK_UUID as string}/classement`, {
        CodeImputation: 'YOGA',
        PieceNumero: '',
      }).expect(200);
      const reglement = await prisma.reglements.findFirst();
      expect(reglement?.CodeImputation).toBe('YOGA');
    });

    describe('annulation du paiement', () => {
      const payer = (Montant: number) =>
        appel('post', `/factures/${facture}/reglements`, {
          Montant,
          DateEmission: '2026-03-10',
          TypePaiement: 'Chèque',
          NumeroCheque: '42',
          Banque: 'BNP',
          CodeImputation: '',
          CotisationSociale: false,
        }).expect(201);
      const lire = async (id = facture) =>
        (await appel('get', `/factures/${id}`).expect(200)).body;
      const verifierTout = async () => {
        const lignes = await lister({ filtre: 'averifier' });
        await appel('post', '/caisse/verification', {
          Mouvements: lignes.map((m) => m.PK_UUID),
          Total: lignes.reduce((s, m) => s + (m.MontantTTC as number), 0),
        }).expect(204);
      };
      const inverser = async (montant: number) => {
        const m = (await lister()).find(
          (l) => l.MontantTTC === montant && !l.Annulation,
        )!;
        return appel('post', `/caisse/${m.PK_UUID as string}/annulation`, {
          Motif: 'Chèque refusé',
        });
      };
      /** Sans passer par l'émission : le PDF n'est pas l'objet de ces tests. */
      const emettre = () =>
        prisma.factures.update({
          where: { PK_UUID: facture },
          data: { Statut: 2, IDFacture: '2026-00001' },
        });
      const sains = async () => {
        const { body } = await appel('get', '/caisse/sceaux').expect(200);
        expect(body.Anomalies).toEqual([]);
      };

      it("rend l'acompte d'un brouillon", async () => {
        await verifierTout();
        expect((await inverser(30)).status).toBe(204);
        const f = await lire();
        expect(f.Acompte).toBe(0);
        expect(f.Reglements).toHaveLength(2);
        expect(f.Reglements.every((r: { Annule: boolean }) => r.Annule)).toBe(
          true,
        );
        await sains();
      });

      it('remet la facture à payer, puis accepte un nouveau paiement', async () => {
        await emettre();
        await payer(90);
        expect(await lire()).toMatchObject({ Statut: 4, Reste: 0 });
        await verifierTout();
        expect((await inverser(90)).status).toBe(204);
        expect(await lire()).toMatchObject({ Statut: 2, Reste: 90 });
        await payer(90);
        expect(await lire()).toMatchObject({ Statut: 4, Reste: 0 });
        // Chaque paiement effectif porte sa part de TVA
        const { _sum } = await prisma.caisse.aggregate({
          _sum: { MontantTVA: true, MontantTTC: true },
        });
        expect([
          _sum.MontantTVA?.toNumber(),
          _sum.MontantTTC?.toNumber(),
        ]).toEqual([20, 120]);
        await sains();
      });

      it("compense l'acompte imprimé sur une facture émise", async () => {
        await emettre();
        await payer(90);
        await verifierTout();
        expect((await inverser(30)).status).toBe(204);
        expect(await lire()).toMatchObject({
          Statut: 3,
          Reste: 30,
          Acompte: 30,
        });
        await sains();
      });

      it('réduit la somme à rembourser si la facture est déjà annulée', async () => {
        await emettre();
        await payer(90);
        await verifierTout();
        const avoir = 'B'.repeat(32);
        const { MembreUUID } = await prisma.factures.findUniqueOrThrow({
          where: { PK_UUID: facture },
        });
        await prisma.factures.create({
          data: {
            PK_UUID: avoir,
            MembreUUID,
            Type: 381,
            Statut: 2,
            IDFacture: '2026-00002',
            TotalHT: 100,
            TotalTVA: 20,
            FactureOrigineUUID: facture,
          },
        });
        await prisma.factures.update({
          where: { PK_UUID: facture },
          data: { Statut: 5 },
        });
        expect((await lire(avoir)).Reste).toBe(120);
        expect((await inverser(90)).status).toBe(204);
        expect(await lire(avoir)).toMatchObject({ Statut: 2, Reste: 30 });
        expect((await lire()).Statut).toBe(5);
        // Reste remboursé : l'acompte ne peut plus être annulé
        await appel('post', `/factures/${avoir}/reglements`, {
          Montant: 30,
          DateEmission: '2026-03-10',
          TypePaiement: 'Virement',
          NumeroCheque: '',
          Banque: '',
          CodeImputation: '',
          CotisationSociale: false,
        }).expect(201);
        expect((await inverser(30)).status).toBe(409);
        // Le remboursement refusé par la banque est de nouveau dû
        await verifierTout();
        expect((await inverser(-30)).status).toBe(204);
        expect(await lire(avoir)).toMatchObject({ Statut: 2, Reste: 30 });
        await sains();
      });
    });
  });

  describe('justificatifs', () => {
    const PDF = Buffer.from('%PDF-1.7 essai');
    const joindre = (id: string, contenu = PDF, nom = 'reçu.pdf') =>
      http()
        .post(`/caisse/${id}/justificatifs`)
        .set('Cookie', cookie)
        .attach('fichier', contenu, nom);
    const surDisque = async () =>
      (await readdir(dossier, { recursive: true, withFileTypes: true })).filter(
        (f) => f.isFile(),
      ).length;

    it('joint, liste, affiche et supprime avec une trace', async () => {
      const { PK_UUID: id } = await creer();
      const avant = await surDisque();
      const { body: un } = await joindre(id).expect(201);
      expect(un).toMatchObject({ Nom: 'reçu', Extension: '.pdf' });
      expect((await joindre(id).expect(201)).body.Nom).toBe('reçu (2)');
      expect((await lister())[0].NbJustificatifs).toBe(2);

      const lu = await appel(
        'get',
        `/caisse/${id}/justificatifs/${un.PK_UUID}`,
      ).expect(200);
      expect(lu.headers['content-type']).toBe('application/pdf');
      expect(lu.headers['x-content-type-options']).toBe('nosniff');
      expect(lu.headers['content-disposition']).toMatch(/^inline/);
      expect(lu.body).toEqual(PDF);

      await appel('delete', `/caisse/${id}/justificatifs/${un.PK_UUID}`).expect(
        204,
      );
      expect(await surDisque()).toBe(avant + 1);
      expect((await lister())[0].NbJustificatifs).toBe(1);
      const { body: corrections } = await appel('get', '/caisse/corrections');
      expect(corrections[0]).toMatchObject({
        Par: 'JD',
        Motif: 'Justificatif supprimé : reçu.pdf',
      });
    });

    it('décide du type au contenu et refuse le reste', async () => {
      const { PK_UUID: id } = await creer();
      const avant = await surDisque();
      await joindre(id, Buffer.from('<html>'), 'faux.pdf').expect(400);
      await joindre(id, Buffer.alloc(0)).expect(400);
      await joindre('A'.repeat(32)).expect(404);
      expect(await surDisque()).toBe(avant);
      const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
      expect((await joindre(id, jpeg, 'photo.html').expect(201)).body).toEqual(
        expect.objectContaining({ Nom: 'photo', Extension: '.jpg' }),
      );
    });

    it("ne donne pas le justificatif d'un autre mouvement, ni sans connexion", async () => {
      const { PK_UUID: id } = await creer();
      const { PK_UUID: autre } = await creer();
      const { body } = await joindre(id).expect(201);
      const chemin = `justificatifs/${body.PK_UUID}`;
      await appel('get', `/caisse/${autre}/${chemin}`).expect(404);
      await appel('delete', `/caisse/${autre}/${chemin}`).expect(404);
      await http().get(`/caisse/${id}/${chemin}`).expect(401);
      await http().get(`/caisse/${id}/justificatifs`).expect(401);
    });

    it('bloque le retrait, reste ajoutable mais plus supprimable après vérification', async () => {
      const { PK_UUID: id } = await creer();
      const { body } = await joindre(id).expect(201);
      const refus = await appel('post', `/caisse/${id}/retrait`, {
        Motif: 'Erreur',
      }).expect(409);
      expect(refus.body.message).toContain('justificatif est joint');
      expect(await prisma.caisse.count()).toBe(1);

      await appel('post', '/caisse/verification', {
        Mouvements: [id],
        Total: -120,
      }).expect(204);
      await joindre(id).expect(201);
      await appel(
        'delete',
        `/caisse/${id}/justificatifs/${body.PK_UUID}`,
      ).expect(409);
      expect((await lister())[0].NbJustificatifs).toBe(2);
      const { body: controle } = await appel('get', '/caisse/sceaux');
      expect(controle.Anomalies).toEqual([]);
    });

    it("bloque aussi le retrait du règlement d'une facture", async () => {
      const MembreUUID = await membre({ Nom: 'Martin' });
      const { body: facture } = await appel('post', '/factures', {
        MembreUUID,
        Type: 380,
        Lignes: [
          {
            CodeActivite: '',
            Description: 'Cours',
            Quantite: 1,
            MontantHT: 100,
            TauxTVA: 20,
            MotifTVA: '',
          },
        ],
        Remise: 0,
        RemiseCalculee: 0,
        Remarque: '',
      }).expect(201);
      await appel('post', `/factures/${facture.PK_UUID}/reglements`, {
        Montant: 30,
        DateEmission: '2026-03-10',
        TypePaiement: 'Virement',
        NumeroCheque: '',
        Banque: '',
        CodeImputation: '',
        CotisationSociale: false,
      }).expect(201);
      const id = (await lister())[0].PK_UUID as string;
      const { body } = await joindre(id).expect(201);
      const retirer = () =>
        appel('post', `/factures/${facture.PK_UUID}/reglements/${id}/retrait`, {
          Motif: 'Erreur',
        });
      expect((await retirer()).status).toBe(409);
      await appel(
        'delete',
        `/caisse/${id}/justificatifs/${body.PK_UUID}`,
      ).expect(204);
      expect((await retirer()).status).toBeLessThan(300);
      expect(await prisma.caisse.count()).toBe(0);

      // Liste unique : le règlement retiré dans la facture y figure aussi
      const { body: corrections } = await appel(
        'get',
        '/caisse/corrections',
      ).expect(200);
      expect(corrections).toHaveLength(2);
      expect(
        corrections.find((c: { Apres: unknown }) => !c.Apres),
      ).toMatchObject({
        Par: 'JD',
        Motif: 'Erreur',
        Avant: {
          Recette: true,
          Description: 'Règlement, facture non émise',
          MontantTTC: 30,
          MontantTVA: null,
        },
      });
    });
  });

  describe('imputations', () => {
    const renommer = (Ancien: string, Nouveau: string, Fusion = false) =>
      appel('post', '/caisse/imputations/renommage', {
        Ancien,
        Nouveau,
        Fusion,
      });
    const codes = async () =>
      (await appel('get', '/caisse/imputations').expect(200)).body;

    it('renomme les variantes, mouvements vérifiés compris, avec une trace', async () => {
      const { PK_UUID } = await creer({ CodeImputation: 'Matériel' });
      await creer({ CodeImputation: 'MATERIEL' });
      await creer({ CodeImputation: 'Autre' });
      await prisma.reglements.create({
        data: { PK_UUID: 'C'.repeat(32), CodeImputation: 'materiel' },
      });
      await appel('post', '/caisse/verification', {
        Mouvements: [PK_UUID],
        Total: -120,
      }).expect(204);
      expect((await codes()).Codes).toEqual([
        { Code: 'Autre', Mouvements: 1, Reglements: 0 },
        { Code: 'MATERIEL', Mouvements: 1, Reglements: 0 },
        { Code: 'Matériel', Mouvements: 1, Reglements: 0 },
        { Code: 'materiel', Mouvements: 0, Reglements: 1 },
      ]);

      await renommer('Matériel', 'Équipement').expect(204);
      const apres = await codes();
      expect(apres.Codes).toEqual([
        { Code: 'Autre', Mouvements: 1, Reglements: 0 },
        { Code: 'Équipement', Mouvements: 2, Reglements: 1 },
      ]);
      expect(apres.Renommages).toEqual([
        expect.objectContaining({
          Par: 'JD',
          Nouveau: 'Équipement',
          Mouvements: 2,
          Anciens: expect.arrayContaining(['MATERIEL', 'Matériel', 'materiel']),
        }),
      ]);
      const { body: controle } = await appel('get', '/caisse/sceaux');
      expect(controle).toMatchObject({ Controles: 1, Anomalies: [] });
    });

    it('ne fusionne deux codes que si c’est confirmé', async () => {
      await creer({ CodeImputation: 'Yoga' });
      await creer({ CodeImputation: 'COURS' });
      await renommer('Yoga', 'Cours').expect(409);
      expect((await codes()).Codes).toHaveLength(2);
      await renommer('Yoga', 'Cours', true).expect(204);
      // Les variantes du code d'arrivée suivent aussi
      expect((await codes()).Codes).toEqual([
        { Code: 'Cours', Mouvements: 2, Reglements: 0 },
      ]);
      await renommer('Cours', 'Cours').expect(400);
      await renommer('Cours', 'COURS').expect(204);
      await renommer('Yoga', 'X').expect(404);
      await renommer('COURS', '  ').expect(400);
      await http().get('/caisse/imputations').expect(401);
    });

    it('donne les totaux par saison et par code', async () => {
      await creer({ DateEmission: '2025-12-31', CodeImputation: 'Buvette' });
      await creer({
        CodeImputation: 'Buvette',
        Recette: true,
        MontantTTC: 200.1,
      });
      await creer({ CodeImputation: 'BUVETTE', MontantTTC: 50 });
      await creer({ CodeImputation: '' });
      const { body } = await appel('get', '/caisse/totaux').expect(200);
      expect(body).toEqual({
        DebutSaison: 1,
        Totaux: [
          { Annee: 2025, Code: 'Buvette', Recettes: 0, Depenses: 120 },
          { Annee: 2026, Code: '', Recettes: 0, Depenses: 120 },
          { Annee: 2026, Code: 'BUVETTE', Recettes: 200.1, Depenses: 50 },
        ],
      });

      // Saison de septembre à août : mars 2026 rejoint décembre 2025
      const { body: options } = await appel('get', '/parametres/options');
      await appel('put', '/parametres/options', {
        ...options,
        DebutSaison: 9,
      }).expect(200);
      const { body: saison } = await appel('get', '/caisse/totaux').expect(200);
      expect(saison).toEqual({
        DebutSaison: 9,
        Totaux: [
          { Annee: 2025, Code: '', Recettes: 0, Depenses: 120 },
          { Annee: 2025, Code: 'BUVETTE', Recettes: 200.1, Depenses: 170 },
        ],
      });
      await appel('put', '/parametres/options', {
        ...options,
        DebutSaison: 13,
      }).expect(400);
    });
  });

  it('totaux des factures par saison et par activité', async () => {
    const MembreUUID = await membre({ Nom: 'Martin' });
    const facture = async (
      n: number,
      DateEmission: string,
      donnees: object,
      lignes: [string, number][],
    ) =>
      prisma.factures.create({
        data: {
          PK_UUID: String(n).padStart(32, '0'),
          MembreUUID,
          Type: 380,
          Statut: 2,
          IDFacture: `F${n}`,
          DateEmission: new Date(DateEmission),
          ...donnees,
          allLignesFactures: {
            create: lignes.map(([CodeActivite, MontantHT], i) => ({
              PK_UUID: `${n}${i}`.padStart(32, '0'),
              CodeActivite,
              MontantHT,
              Quantite: 1,
              TauxTVA: 20,
            })),
          },
        },
      });
    // Remise de 10 : 108 TTC à partager entre deux activités
    await facture(
      1,
      '2026-08-31',
      { TotalHT: 100, RemiseCalculee: 10, TotalTVA: 18, Acompte: 8, Statut: 3 },
      [
        ['YOGA', 75],
        ['', 25],
      ],
    );
    await prisma.reglements.create({
      data: {
        PK_UUID: 'D'.repeat(32),
        FactureUUID: String(1).padStart(32, '0'),
        Montant: 50,
      },
    });
    await facture(2, '2026-09-01', { TotalHT: 10, TotalTVA: 2 }, [
      ['YOGA', 10],
    ]);
    await facture(3, '2026-09-02', { TotalHT: 70, Statut: 5 }, [['YOGA', 70]]);
    await facture(4, '2026-09-03', { TotalHT: 70, Type: 381 }, [['YOGA', 70]]);
    await facture(5, '2026-09-03', { TotalHT: 70, Statut: 1 }, [['YOGA', 70]]);
    const { body: options } = await appel('get', '/parametres/options');
    await appel('put', '/parametres/options', {
      ...options,
      DebutSaison: 9,
    }).expect(200);
    const { body } = await appel('get', '/factures/totaux-saisons').expect(200);
    expect(body).toEqual({
      DebutSaison: 9,
      Saisons: [
        { Annee: 2025, Facture: 108, Paye: 58, Reste: 50 },
        { Annee: 2026, Facture: 12, Paye: 0, Reste: 12 },
      ],
      Activites: [
        { Annee: 2025, Code: '', Facture: 27 },
        { Annee: 2025, Code: 'YOGA', Facture: 81 },
        { Annee: 2026, Code: 'YOGA', Facture: 12 },
      ],
    });
    await http().get('/factures/totaux-saisons').expect(401);
  });
});
