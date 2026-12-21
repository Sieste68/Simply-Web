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
    await prisma.factures.updateMany({ data: { FactureOrigineUUID: null } });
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
  });
});
