import { mkdtemp, readdir, rm } from 'node:fs/promises';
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

describe('Devis (e2e)', () => {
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
  const ligne = (corps: object = {}) => ({
    MotifTVA: '',
    CodeActivite: 'YOGA',
    Description: 'Yoga',
    Quantite: 3,
    MontantHT: 33.33,
    TauxTVA: 20,
    ...corps,
  });
  const LIVRE = ligne({
    CodeActivite: '',
    Description: 'Recueil',
    Quantite: 7,
    MontantHT: 12.95,
    TauxTVA: 5.5,
  });
  const saisie = (corps: object = {}) => ({
    ValidTo: '2099-12-31',
    Lignes: [ligne(), LIVRE],
    Remise: 7.5,
    RemiseCalculee: 0,
    Remarque: '',
    ...corps,
  });
  const creer = async (MembreUUID: string, corps: object = {}) =>
    (
      await appel('post', '/devis', {
        MembreUUID,
        ...saisie(corps),
      }).expect(201)
    ).body;

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    dossier = await mkdtemp(join(tmpdir(), 'devis-'));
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
    await prisma.lignesDevis.deleteMany();
    await prisma.devis.deleteMany();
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

  const AN = new Date().getFullYear();
  /** Association en règle et client avec adresse. */
  const preparer = async () => {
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
    const id = await membre({ Nom: 'Éloi', Prenom: 'Marc' });
    await appel('post', `/membres/${id}/adresses`, {
      Adresse1: '2 rue Haute',
      Adresse2: '',
      CP: '67000',
      Ville: 'Strasbourg',
      Pays: 'France',
    }).expect(201);
    return id;
  };
  const emettre = async (id: string, TTC: number) =>
    (await appel('post', `/devis/${id}/emission`, { TTC }).expect(200)).body;

  it('exige une connexion', async () => {
    await http().get('/devis').expect(401);
  });

  it('crée, modifie, cherche et supprime un brouillon au nom du « Facturation à »', async () => {
    const marc = await membre({ Nom: 'Éloi', Prenom: 'Marc' });
    const lea = await membre({
      Nom: 'Éloi',
      Prenom: 'Léa',
      Regroupement: marc,
    });
    const devis = await creer(lea, { Remarque: 'Merci' });
    expect(devis).toMatchObject({
      MembreUUID: marc,
      NomClient: 'ÉLOI Marc',
      IDDevis: '',
      Statut: 0,
      ValidTo: '2099-12-31',
      Expire: false,
      TTC: 199.45,
      Remarque: 'Merci',
      Facture: null,
    });
    expect(
      devis.Lignes.map((l: { Description: string }) => l.Description),
    ).toEqual(['Yoga', 'Recueil']);

    const chemin = `/devis/${devis.PK_UUID}`;
    const { body } = await appel('put', chemin, {
      ...saisie({ Lignes: [LIVRE, ligne()], Remise: 0, ValidTo: '2098-01-31' }),
    }).expect(200);
    expect(body).toMatchObject({ ValidTo: '2098-01-31', Remise: 0 });
    expect(body.Lignes[0].Description).toBe('Recueil');
    for (const ValidTo of ['', '2098-02-30', undefined]) {
      await appel('put', chemin, saisie({ ValidTo })).expect(400);
    }

    const nb = async (requete: string) =>
      (await appel('get', `/devis?${requete}`).expect(200)).body.length;
    expect(await nb('')).toBe(1);
    expect(await nb('filtre=brouillons&recherche=eloi')).toBe(1);
    expect(await nb('filtre=attente')).toBe(0);
    expect(await nb(`membre=${lea}`)).toBe(1);
    await appel('get', '/devis?filtre=autre').expect(400);

    await appel('post', `${chemin}/acceptation`).expect(409);
    await appel('post', `${chemin}/refus`).expect(409);
    await appel('delete', chemin).expect(204);
    await appel('get', chemin).expect(404);
    await appel('put', chemin, saisie()).expect(404);
    expect(await prisma.lignesDevis.count()).toBe(0);
  });

  it('signale ce qui manque et refuse d’émettre sans rien enregistrer', async () => {
    const devis = await creer(await membre({ Nom: 'Sansrien' }), {
      ValidTo: '2020-01-01',
      Lignes: [],
      Remise: 0,
    });
    const chemin = `/devis/${devis.PK_UUID}`;
    const { body } = await appel('get', `${chemin}/controle`).expect(200);
    const texte = body.Problemes.join('\n');
    expect(texte).toContain('Adresse de facturation du client');
    expect(texte).toContain('Le devis ne contient aucune ligne');
    expect(texte).toContain('fin de validité');
    expect(texte).not.toContain('E-mail');
    await appel('post', `${chemin}/emission`, { TTC: 0 }).expect(409);
    expect(await prisma.documents.count()).toBe(0);
    expect(await readdir(dossier)).toEqual([]);
    // L'épreuve reste possible
    await appel('get', `${chemin}/pdf`).expect(200);
  });

  it('émet un devis : numéro, PDF sans XML, puis plus rien ne change', async () => {
    const marc = await preparer();
    const a = await creer(marc);
    const b = await creer(marc);
    await appel('post', `/devis/${a.PK_UUID}/emission`, { TTC: 1 }).expect(409);
    // Ensemble : ni doublon, ni trou
    const emis = await Promise.all(
      [a, b].map((d) => emettre(d.PK_UUID, 199.45)),
    );
    expect(emis.map((d) => d.IDDevis).sort((x, y) => (x < y ? -1 : 1))).toEqual(
      [`D${AN}-00001`, `D${AN}-00002`],
    );
    expect(emis[0]).toMatchObject({ Statut: 2, TTC: 199.45, Expire: false });

    const chemin = `/devis/${a.PK_UUID}`;
    const pdf = await appel('get', `${chemin}/pdf`).expect(200);
    expect(pdf.headers['content-disposition']).toContain(emis[0].IDDevis);
    expect(pdf.body.includes('factur-x.xml')).toBe(false);
    expect(
      await prisma.documents.count({
        where: { RefTable: 30, RefUUID: a.PK_UUID },
      }),
    ).toBe(1);
    await appel('put', chemin, saisie()).expect(409);
    await appel('delete', chemin).expect(409);
    await appel('post', `${chemin}/emission`, { TTC: 199.45 }).expect(409);

    // La suite des factures est indépendante
    expect(await prisma.factures.count()).toBe(0);
    await prisma.devis.update({
      where: { PK_UUID: a.PK_UUID },
      data: { ValidTo: new Date('2020-01-01') },
    });
    expect((await appel('get', chemin)).body.Expire).toBe(true);
  });

  it('accepté : un seul brouillon de facture de même contenu, recréé s’il est supprimé', async () => {
    const devis = await creer(await preparer(), { Remarque: 'Du devis' });
    const chemin = `/devis/${devis.PK_UUID}`;
    const { IDDevis } = await emettre(devis.PK_UUID, 199.45);
    const reponses = await Promise.all(
      [1, 2].map(() => appel('post', `${chemin}/acceptation`)),
    );
    expect(reponses.map((r) => r.status).sort((x, y) => x - y)).toEqual([
      200, 409,
    ]);
    const { Devis, Facture } = reponses.find((r) => r.status === 200)!.body;
    expect(Devis).toMatchObject({
      Statut: 3,
      Facture: { PK_UUID: Facture.PK_UUID, Statut: 0 },
    });
    expect(Facture).toMatchObject({
      Type: 380,
      Statut: 0,
      MembreUUID: devis.MembreUUID,
      Remise: 7.5,
      TTC: 199.45,
      Remarque: `Conforme au devis ${IDDevis}`,
    });
    expect(Facture.Lignes).toHaveLength(2);
    await appel('post', `${chemin}/refus`).expect(409);

    await appel('delete', `/factures/${Facture.PK_UUID}`).expect(204);
    expect((await appel('get', chemin)).body.Facture).toBeNull();
    await appel('post', `${chemin}/acceptation`).expect(200);
    expect(await prisma.factures.count()).toBe(1);
  });

  it('code service et n° d’engagement : gardés, copiés, repris par la facture', async () => {
    const devis = await creer(await preparer(), {
      CodeService: ' SERV-1 ',
      NumeroEngagement: 'EJ-42',
    });
    expect(devis).toMatchObject({
      CodeService: 'SERV-1',
      NumeroEngagement: 'EJ-42',
    });
    const chemin = `/devis/${devis.PK_UUID}`;
    // Absents : inchangés
    const { body } = await appel('put', chemin, saisie()).expect(200);
    expect(body).toMatchObject({ CodeService: 'SERV-1' });
    await appel('put', chemin, saisie({ CodeService: 'X'.repeat(101) })).expect(
      400,
    );
    const copie = (await appel('post', `${chemin}/duplication`).expect(201))
      .body;
    expect(copie).toMatchObject({
      CodeService: 'SERV-1',
      NumeroEngagement: 'EJ-42',
    });
    await emettre(devis.PK_UUID, 199.45);
    const { Facture } = (
      await appel('post', `${chemin}/acceptation`).expect(200)
    ).body;
    expect(Facture).toMatchObject({
      CodeService: 'SERV-1',
      NumeroEngagement: 'EJ-42',
    });
  });

  it('refusé : sans retour, mais se duplique', async () => {
    const devis = await creer(await preparer(), { Remarque: 'Du devis' });
    const chemin = `/devis/${devis.PK_UUID}`;
    await emettre(devis.PK_UUID, 199.45);
    const { body } = await appel('post', `${chemin}/refus`).expect(200);
    expect(body.Statut).toBe(4);
    await appel('post', `${chemin}/acceptation`).expect(409);
    const copie = (await appel('post', `${chemin}/duplication`).expect(201))
      .body;
    expect(copie).toMatchObject({
      Statut: 0,
      IDDevis: '',
      TTC: 199.45,
      Remarque: 'Du devis',
    });
    expect(copie.ValidTo > copie.DateEmission).toBe(true);
    expect(await prisma.factures.count()).toBe(0);
  });

  it('client supprimé : devis émis et PDF gardés, plus de facture possible', async () => {
    const marc = await preparer();
    const devis = await creer(marc);
    const brouillon = await creer(marc);
    await emettre(devis.PK_UUID, 199.45);
    await appel('delete', `/membres/${marc}`).expect(204);
    const chemin = `/devis/${devis.PK_UUID}`;
    expect((await appel('get', chemin).expect(200)).body.NomClient).toBe('');
    await appel('get', `${chemin}/pdf`).expect(200);
    await appel('post', `${chemin}/acceptation`).expect(409);
    await appel('post', `${chemin}/duplication`).expect(400);
    await appel('post', `${chemin}/refus`).expect(200);
    await appel('get', `/devis/${brouillon.PK_UUID}`).expect(404);
  });
});
