import { randomBytes } from 'node:crypto';
import { mkdir, mkdtemp, readdir, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configurerApplication } from '../src/configurer-application';
import { ConversionTelephonesService } from '../src/membres/conversion-telephones.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { unzipSync } from 'fflate';

// Ces tests VIDENT des tables : base dédiée obligatoire, dont le nom finit par _test
const url = process.env.DATABASE_URL_TEST ?? '';

if (!url || !new URL(url).pathname.endsWith('_test')) {
  throw new Error(
    'DATABASE_URL_TEST doit désigner une base dont le nom finit par _test',
  );
}

/** Réponse binaire (ZIP) lue en entier, puis décompressée : nom de chaque fichier → contenu. */
function lireZip(requete: import('supertest').Test) {
  return requete
    .buffer(true)
    .parse((res, fin) => {
      const morceaux: Buffer[] = [];
      res.on('data', (m: Buffer) => morceaux.push(m));
      res.on('end', () => fin(null, Buffer.concat(morceaux)));
    })
    .expect(200)
    .then((r) => ({
      en_tetes: r.headers,
      fichiers: Object.fromEntries(
        Object.entries(unzipSync(new Uint8Array(r.body as Buffer))).map(
          ([nom, contenu]) => [nom, Buffer.from(contenu).toString()],
        ),
      ),
    }));
}

describe('Membres (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let cookie: string;
  let dossier: string;

  /** Nombre de fichiers présents sur le disque. */
  const nbFichiers = async () => {
    const entrees = await readdir(dossier, { recursive: true });
    const infos = await Promise.all(entrees.map((e) => stat(join(dossier, e))));
    return infos.filter((i) => i.isFile()).length;
  };

  const http = () => request(app.getHttpServer());
  const get = (chemin: string) => http().get(chemin).set('Cookie', cookie);
  const post = (chemin: string, corps: object) =>
    http().post(chemin).set('Cookie', cookie).send(corps);
  const put = (chemin: string, corps: object) =>
    http().put(chemin).set('Cookie', cookie).send(corps);
  const patch = (id: string, corps: object) =>
    http().patch(`/membres/${id}`).set('Cookie', cookie).send(corps);
  const supprimer = (chemin: string) =>
    http().delete(chemin).set('Cookie', cookie);
  const creer = async (corps: object) =>
    (await post('/membres', { Actif: true, ...corps }).expect(201)).body;
  const noms = async (requete = '') =>
    (await get(`/membres${requete}`).expect(200)).body.map(
      (m: { NomComplet: string }) => m.NomComplet,
    );
  const adresse = {
    Adresse1: '12 rue haute',
    Adresse2: 'bât. A',
    CP: '67000',
    Ville: 'strasbourg',
    Pays: 'france',
  };

  const viderMembres = async () => {
    await prisma.adresses.deleteMany();
    await prisma.contacts.deleteMany();
    await prisma.infoBancaire.deleteMany();
    await prisma.interactions.deleteMany();
    await prisma.documents.deleteMany();
    await prisma.reglements.deleteMany();
    await prisma.lignesFacture.deleteMany();
    await prisma.lignesDevis.deleteMany();
    // SQL direct : Prisma ne remet pas à vide deux liens de Factures en un seul updateMany
    await prisma.$executeRaw`UPDATE "Factures" SET "FactureOrigineUUID" = NULL, "DeduiteDansUUID" = NULL`;
    await prisma.factures.deleteMany();
    await prisma.devis.deleteMany();
    await prisma.participations.deleteMany();
    await prisma.associations.deleteMany();
    await prisma.destinataires.deleteMany();
    // Les membres se référencent entre eux : liens retirés avant la suppression
    await prisma.membres.updateMany({
      data: { Regroupement: null, Famille: null },
    });
    await prisma.membres.deleteMany();
  };

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    dossier = await mkdtemp(join(tmpdir(), 'simplyweb-'));
    process.env.DOSSIER_FICHIERS = dossier;
    process.env.CLE_CHIFFREMENT = randomBytes(32).toString('base64');
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    configurerApplication(app);
    await app.init();
    prisma = app.get(PrismaService);
    await prisma.xSessions.deleteMany();
    await prisma.xTentatives.deleteMany();
    await prisma.xVerrous.deleteMany();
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
    const reponse = await http()
      .post('/connexion')
      .send({ Initiales: 'JD', MotDePasse: 'Secret-2026!x' })
      .expect(200);
    cookie = reponse.headers['set-cookie'][0].split(';')[0];
  });

  beforeEach(viderMembres);

  afterAll(async () => {
    if (prisma) await viderMembres();
    await app?.close();
    if (dossier) await rm(dossier, { recursive: true, force: true });
  });

  it('exige une connexion', () => http().get('/membres').expect(401));

  describe('graphique', () => {
    it('compte nouveaux, départs et effectif par saison, sans prospects ni supprimés', async () => {
      /** Saisons sans mouvement, de `debut` à l'année en cours : chaque saison jusqu'à aujourd'hui est présente. */
      const sansMouvement = (debut: number, fin: number, Effectif: number) =>
        Array.from({ length: Math.max(0, fin - debut + 1) }, (_, i) => ({
          Annee: debut + i,
          Nouveaux: 0,
          Departs: 0,
          Effectif,
        }));
      const maintenant = new Date();
      const annee = maintenant.getFullYear();
      // Saison de septembre à août : celle qui a commencé en septembre dernier
      const saisonSeptembre = maintenant.getMonth() >= 8 ? annee : annee - 1;
      await get('/membres/totaux-saisons').expect(200, {
        DebutSaison: 1,
        Saisons: [],
        SansInscription: 0,
      });
      await creer({ Nom: 'A', DateInscription: '2024-03-01' });
      await creer({
        Nom: 'B',
        Actif: false,
        DateInscription: '2024-05-01',
        DateSortie: '2025-06-01',
      });
      await creer({ Nom: 'C', DateInscription: '2026-02-01' });
      await creer({
        Nom: 'Prospect',
        EstUnProspect: true,
        DateInscription: '2025-01-01',
      });
      await creer({ Nom: 'Sans date' });
      const supprime = await creer({
        Nom: 'Parti',
        DateInscription: '2023-01-01',
      });
      // Membre supprimé : fiche gardée, marquée
      await prisma.membres.update({
        where: { PK_UUID: supprime.PK_UUID },
        data: { DateSuppression: new Date() },
      });

      expect((await get('/membres/totaux-saisons').expect(200)).body).toEqual({
        DebutSaison: 1,
        Saisons: [
          { Annee: 2024, Nouveaux: 2, Departs: 0, Effectif: 2 },
          // Saison sans mouvement : présente, effectif inchangé
          { Annee: 2025, Nouveaux: 0, Departs: 1, Effectif: 1 },
          { Annee: 2026, Nouveaux: 1, Departs: 0, Effectif: 2 },
          ...sansMouvement(2027, annee, 2),
        ],
        SansInscription: 1,
      });

      // Saison de septembre à août
      const { body: options } = await get('/parametres/options').expect(200);
      await put('/parametres/options', { ...options, DebutSaison: 9 }).expect(
        200,
      );
      expect(
        (await get('/membres/totaux-saisons').expect(200)).body.Saisons,
      ).toEqual([
        { Annee: 2023, Nouveaux: 2, Departs: 0, Effectif: 2 },
        { Annee: 2024, Nouveaux: 0, Departs: 1, Effectif: 1 },
        { Annee: 2025, Nouveaux: 1, Departs: 0, Effectif: 2 },
        ...sansMouvement(2026, saisonSeptembre, 2),
      ]);
    });
  });

  describe('fiche', () => {
    it('crée un membre mis en forme, facturé à lui-même', async () => {
      const membre = await creer({
        Nom: ' dupont ',
        Prenom: 'jean-pierre',
        DatedeNaissance: '1980-02-29',
      });
      expect(membre).toMatchObject({
        Nom: 'DUPONT',
        Prenom: 'Jean-Pierre',
        NomComplet: 'DUPONT Jean-Pierre',
        Civilite: true,
        Actif: true,
        EstUnProspect: false,
        DatedeNaissance: '1980-02-29',
        DateSortie: null,
        Regroupement: membre.PK_UUID,
        Famille: membre.PK_UUID,
        NbFamille: 1,
        Adresses: [],
        Contacts: [],
      });
    });

    it.each([
      [{ Nom: 'A' }], // Actif non précisé
      [{ Actif: true }], // ni nom ni entreprise
      [{ Actif: true, Nom: null }],
      [{ Actif: true, Nom: 'A', DatedeNaissance: '2023-02-29' }],
      [{ Actif: true, Nom: 'A', DatedeNaissance: '2999-01-01' }],
      [{ Actif: true, Nom: 'A', DateInscription: '2999-01-01' }],
      [{ Actif: true, Nom: 'A', Regroupement: 'F'.repeat(32) }],
      [{ Actif: true, Nom: 'A', PK_UUID: 'F'.repeat(32) }],
    ])('refuse %j', async (corps) => {
      await post('/membres', corps).expect(400);
      expect(await prisma.membres.count()).toBe(0);
    });

    it('SIRET : prospect seulement, SIREN tiré de lui, effacé si la fiche cesse d’être un prospect', async () => {
      const SIRET = '73282932000074';
      await post('/membres', {
        Actif: true,
        Entreprise: 'Mairie',
        SIRET,
      }).expect(400);
      const { PK_UUID } = await creer({
        Entreprise: 'Mairie',
        EstUnProspect: true,
        SIRET: '732 829 320 00074',
      });
      let { body } = await get(`/membres/${PK_UUID}`).expect(200);
      expect(body).toMatchObject({ SIRET, SIREN: '732829320' });
      await patch(PK_UUID, { SIRET: '73282932000075' }).expect(400); // clé fausse
      await patch(PK_UUID, { SIREN: '552100554' }).expect(400); // autre SIREN
      ({ body } = await patch(PK_UUID, { SIREN: '' }).expect(200));
      expect(body).toMatchObject({ SIRET, SIREN: '732829320' });
      ({ body } = await patch(PK_UUID, { EstUnProspect: false }).expect(200));
      expect(body).toMatchObject({ SIRET: '', SIREN: '732829320' });
      await patch(PK_UUID, { SIRET }).expect(400);
    });

    it('n° de TVA intracommunautaire : prospect seulement, contrôlé, effacé si la fiche cesse d’être un prospect', async () => {
      await post('/membres', {
        Actif: true,
        Entreprise: 'ACME',
        NumTVA: 'DE123456789',
      }).expect(400);
      const { PK_UUID } = await creer({
        Entreprise: 'Mairie',
        EstUnProspect: true,
        SIRET: '73282932000074',
        NumTVA: 'fr 44 732829320',
      });
      let { body } = await get(`/membres/${PK_UUID}`).expect(200);
      expect(body).toMatchObject({ NumTVA: 'FR44732829320' });
      await patch(PK_UUID, { NumTVA: 'FR44552100554' }).expect(400); // autre SIREN
      await patch(PK_UUID, { NumTVA: '123' }).expect(400); // sans préfixe pays
      ({ body } = await patch(PK_UUID, { NumTVA: 'BE0123456789' }).expect(200));
      expect(body).toMatchObject({ NumTVA: 'BE0123456789' });
      ({ body } = await patch(PK_UUID, { NumTVA: '' }).expect(200));
      expect(body).toMatchObject({ NumTVA: '' });
      await patch(PK_UUID, { NumTVA: 'DE123456789' }).expect(200);
      ({ body } = await patch(PK_UUID, { EstUnProspect: false }).expect(200));
      expect(body).toMatchObject({ NumTVA: '' });
    });

    it('modifie seulement les zones envoyées et efface une date', async () => {
      const { PK_UUID } = await creer({
        Nom: 'A',
        Prenom: 'b',
        DateSortie: '2020-01-31',
        Licence: 'L1',
      });
      const { body } = await patch(PK_UUID, { DateSortie: null }).expect(200);
      expect(body).toMatchObject({ Nom: 'A', Licence: 'L1', DateSortie: null });
      await patch(PK_UUID, { Nom: '' }).expect(400);
      await patch('F'.repeat(32), { Nom: 'A' }).expect(404);
      await get('/membres/INCONNU').expect(404);
    });
  });

  it('filtre et cherche sans tenir compte des accents ni de la casse', async () => {
    await creer({ Nom: 'Zoé' });
    await creer({ Nom: 'Éloi', Prenom: 'marc' });
    await creer({ Nom: 'Parti', DateSortie: '2020-01-01' });
    await creer({ Nom: 'Inactif', Actif: false });
    await creer({
      Entreprise: 'ACME',
      EstUnProspect: true,
      TypeProspect: 'Sponsor',
    });

    expect(await noms()).toHaveLength(5);
    expect(await noms('?filtre=membres')).toEqual([
      'ÉLOI Marc',
      'INACTIF',
      'ZOÉ',
    ]);
    expect(await noms('?filtre=entreprises')).toEqual(['ACME']);
    expect(await noms('?filtre=anciens')).toEqual(['PARTI']);
    expect(await noms('?filtre=inactifs')).toEqual(['INACTIF']);
    expect(await noms('?recherche=elo')).toEqual(['ÉLOI Marc']);
    expect(await noms('?recherche=acm')).toEqual(['ACME']);
    expect(await noms('?filtre=anciens&recherche=elo')).toEqual([]);
    await get('/membres?filtre=autre').expect(400);
    expect((await get('/membres/types-prospect')).body).toEqual(['Sponsor']);
  });

  it('filtre les payeurs de factures non soldées', async () => {
    const [payeur, partiel, solde, avoir, brouillon] = await Promise.all(
      ['Payeur', 'Partiel', 'Soldé', 'Avoir', 'Brouillon'].map(
        async (Nom) => (await creer({ Nom })).PK_UUID,
      ),
    );
    const facture = (
      lettre: string,
      MembreUUID: string,
      Statut: number,
      Type = 380,
    ) => ({
      PK_UUID: lettre.repeat(32),
      MembreUUID,
      Statut,
      Type,
      IDFacture: `F-${lettre}`,
    });
    await prisma.factures.createMany({
      data: [
        { ...facture('A', payeur, 2), TotalHT: 100, TotalTVA: 20 },
        { ...facture('F', payeur, 2), IDFacture: 'F-F', TotalHT: 10 },
        { ...facture('B', partiel, 3), TotalHT: 50, Acompte: 10 },
        facture('C', solde, 4),
        facture('D', avoir, 2, 381),
        facture('E', brouillon, 1),
      ],
    });

    expect(await noms('?filtre=impayes')).toEqual(['PARTIEL', 'PAYEUR']);
    expect(await noms('?filtre=impayes&recherche=pay')).toEqual(['PAYEUR']);
    // Colonne « Factures non payées » : nombre et reste à payer
    const impayes = Object.fromEntries(
      (await get('/membres').expect(200)).body.map(
        (m: { NomComplet: string; Impayes: unknown }) => [
          m.NomComplet,
          m.Impayes,
        ],
      ),
    );
    expect(impayes).toMatchObject({
      PAYEUR: { Nombre: 2, Reste: 130 },
      PARTIEL: { Nombre: 1, Reste: 40 },
      SOLDÉ: null,
      AVOIR: null,
      BROUILLON: null,
    });
    const { body: details } = await get(
      '/membres/details?filtre=impayes',
    ).expect(200);
    expect(details.map((m: { Impayes: unknown }) => m.Impayes)).toEqual([
      { Nombre: 1, Reste: 40 },
      { Nombre: 2, Reste: 130 },
    ]);
  });

  describe('famille et facturation', () => {
    it('rattache à la tête du groupe et compte la famille', async () => {
      const pere = await creer({ Nom: 'Pere' });
      const mere = await creer({ Nom: 'Mere', Famille: pere.PK_UUID });
      const fils = await creer({
        Nom: 'Fils',
        Famille: mere.PK_UUID,
        Regroupement: pere.PK_UUID,
      });
      expect(fils).toMatchObject({
        Famille: pere.PK_UUID,
        NbFamille: 3,
        AssocieA: { NomComplet: 'PERE' },
        FactureA: { NomComplet: 'PERE' },
      });
      expect(
        (await get('/membres')).body.map(
          (m: { Nom: string; FactureA: string; AssocieA: string }) => [
            m.Nom,
            m.FactureA,
            m.AssocieA,
          ],
        ),
      ).toEqual([
        ['FILS', 'PERE', 'PERE'],
        ['MERE', null, 'PERE'],
        ['PERE', null, null],
      ]);
      const { body } = await patch(fils.PK_UUID, { Famille: null }).expect(200);
      expect(body).toMatchObject({ Famille: fils.PK_UUID, NbFamille: 1 });
    });

    it('refuse de rattacher un membre qui a lui-même des rattachés', async () => {
      const a = await creer({ Nom: 'A' });
      await creer({ Nom: 'B', Regroupement: a.PK_UUID });
      const c = await creer({ Nom: 'C' });
      await patch(a.PK_UUID, { Regroupement: c.PK_UUID }).expect(409);
    });

    it("n'associe pas un prospect à un autre membre ; son payeur est un autre prospect", async () => {
      const tete = await creer({ Nom: 'Tete' });
      const societe = await creer({ Nom: 'Societe', EstUnProspect: true });
      // Payeur membre : refusé, à la création comme à la modification
      const refus = await http()
        .post('/membres')
        .set('Cookie', cookie)
        .send({
          Actif: true,
          Nom: 'Prospect',
          EstUnProspect: true,
          Regroupement: tete.PK_UUID,
        })
        .expect(400);
      expect(refus.body.message).toBe(
        "Le payeur d'un prospect doit être un autre prospect",
      );
      const prospect = await creer({
        Nom: 'Prospect',
        EstUnProspect: true,
        Famille: tete.PK_UUID,
        Regroupement: societe.PK_UUID,
      });
      expect(prospect).toMatchObject({
        Famille: prospect.PK_UUID,
        Regroupement: societe.PK_UUID,
      });
      await patch(prospect.PK_UUID, { Regroupement: tete.PK_UUID }).expect(400);
      const membre = await creer({
        Nom: 'Membre',
        Famille: tete.PK_UUID,
        Regroupement: tete.PK_UUID,
      });
      // Devenu prospect avec un membre pour payeur : refusé
      await patch(membre.PK_UUID, { EstUnProspect: true }).expect(400);
      // Devenu prospect avec un prospect pour payeur : « Associé à » remis sur lui-même
      const { body } = await patch(membre.PK_UUID, {
        EstUnProspect: true,
        Regroupement: societe.PK_UUID,
      }).expect(200);
      expect(body).toMatchObject({
        Famille: membre.PK_UUID,
        Regroupement: societe.PK_UUID,
      });
    });

    it('ne forme pas de boucle sur des rattachements croisés simultanés', async () => {
      const a = await creer({ Nom: 'A' });
      const b = await creer({ Nom: 'B' });
      await Promise.all([
        patch(a.PK_UUID, { Famille: b.PK_UUID }),
        patch(b.PK_UUID, { Famille: a.PK_UUID }),
      ]);
      const lignes = await prisma.membres.findMany();
      expect(new Set(lignes.map((l) => l.Famille)).size).toBe(1);
    });
  });

  describe('adresses', () => {
    it('ajoute, modifie et supprime', async () => {
      const { PK_UUID } = await creer({ Nom: 'A' });
      const chemin = `/membres/${PK_UUID}/adresses`;
      const { body } = await post(chemin, adresse).expect(201);
      expect(body).toMatchObject({
        Adresse1: '12 Rue Haute',
        Adresse2: 'bât. A',
        Ville: 'Strasbourg',
        Pays: 'France',
      });
      await put(`${chemin}/${body.PK_UUID}`, {
        ...adresse,
        CP: '67100',
      }).expect(200);
      expect((await get(`/membres/${PK_UUID}`)).body.Adresses[0].CP).toBe(
        '67100',
      );
      await supprimer(`${chemin}/${body.PK_UUID}`).expect(204);
      await supprimer(`${chemin}/${body.PK_UUID}`).expect(404);
    });

    it('garde une seule adresse par défaut pour le courrier et la facturation', async () => {
      const { PK_UUID } = await creer({ Nom: 'A' });
      const chemin = `/membres/${PK_UUID}/adresses`;
      const ajouter = async (Ville: string, roles = {}) =>
        (await post(chemin, { ...adresse, Ville, ...roles }).expect(201)).body;
      /** « Ville:CF » : C = courrier, F = facturation. */
      const roles = async () =>
        (await get(`/membres/${PK_UUID}`)).body.Adresses.map(
          (a: {
            Ville: string;
            DefautCourrier: boolean;
            DefautFacturation: boolean;
          }) =>
            `${a.Ville}:${a.DefautCourrier ? 'C' : ''}${a.DefautFacturation ? 'F' : ''}`,
        );

      const b = await ajouter('B');
      expect(b).toMatchObject({
        DefautCourrier: true,
        DefautFacturation: true,
      });
      const a = await ajouter('A');
      const c = await ajouter('C', { DefautFacturation: true });
      expect(await roles()).toEqual(['B:C', 'C:F', 'A:']);

      // Rôle retiré : repris par une autre adresse ; zone absente : rôle inchangé
      await put(`${chemin}/${b.PK_UUID}`, {
        ...adresse,
        Ville: 'B',
        DefautCourrier: false,
      }).expect(200);
      expect(await roles()).toEqual(['A:C', 'C:F', 'B:']);
      await put(`${chemin}/${a.PK_UUID}`, { ...adresse, Ville: 'A' }).expect(
        200,
      );
      expect(await roles()).toEqual(['A:C', 'C:F', 'B:']);

      await supprimer(`${chemin}/${c.PK_UUID}`).expect(204);
      expect(await roles()).toEqual(['A:CF', 'B:']);

      await Promise.all(
        [a, b].map((x) =>
          put(`${chemin}/${x.PK_UUID}`, {
            ...adresse,
            Ville: x.Ville,
            DefautCourrier: true,
          }).expect(200),
        ),
      );
      expect(
        await prisma.adresses.count({ where: { DefautCourrier: true } }),
      ).toBe(1);
    });

    it('partage les adresses du membre facturé', async () => {
      const payeur = await creer({ Nom: 'Payeur' });
      const enfant = await creer({
        Nom: 'Enfant',
        Regroupement: payeur.PK_UUID,
      });
      await post(`/membres/${enfant.PK_UUID}/adresses`, adresse).expect(201);
      expect(
        (await get(`/membres/${payeur.PK_UUID}`)).body.Adresses,
      ).toHaveLength(1);
      expect(
        (await get(`/membres/${enfant.PK_UUID}`)).body.Adresses,
      ).toHaveLength(1);
    });

    it("refuse l'adresse d'un autre membre et une adresse vide", async () => {
      const a = await creer({ Nom: 'A' });
      const b = await creer({ Nom: 'B' });
      const { body } = await post(`/membres/${a.PK_UUID}/adresses`, adresse);
      await supprimer(`/membres/${b.PK_UUID}/adresses/${body.PK_UUID}`).expect(
        404,
      );
      await post(`/membres/${a.PK_UUID}/adresses`, {
        Adresse1: '',
        Adresse2: '',
        CP: '',
        Ville: '',
        Pays: 'France',
      }).expect(400);
    });
  });

  it('gère les contacts, e-mail et téléphone contrôlés', async () => {
    const a = await creer({ Nom: 'A' });
    const b = await creer({ Nom: 'B' });
    const chemin = `/membres/${a.PK_UUID}/contacts`;
    const tel = {
      Nature: 'Tél mobile',
      Coordonnee: '0601020304',
      Principal: false,
    };
    const mobile = (await post(chemin, tel).expect(201)).body;
    // Le premier téléphone est principal, même si ce n'est pas demandé
    expect(mobile).toMatchObject({
      Coordonnee: '06 01 02 03 04',
      Principal: true,
    });
    const { body } = await post(chemin, {
      Nature: 'Mail perso',
      Coordonnee: 'Jean@Exemple.FR',
      Principal: true,
    }).expect(201);
    expect(body.Coordonnee).toBe('jean@exemple.fr');
    expect(
      (await get(`/membres/${a.PK_UUID}`)).body.Contacts.map(
        (c: { Nature: string }) => c.Nature,
      ),
    ).toEqual(['Mail perso', 'Tél mobile']);
    await post(chemin, { ...tel, Nature: 'Mail perso' }).expect(400);
    await post(chemin, { ...tel, Nature: 'Pigeon' }).expect(400);
    await post(chemin, { ...tel, Coordonnee: '06 01 02' }).expect(400);
    await put(`/membres/${b.PK_UUID}/contacts/${body.PK_UUID}`, tel).expect(
      404,
    );
    await put(`${chemin}/${body.PK_UUID}`, tel).expect(200);
    await supprimer(`${chemin}/${body.PK_UUID}`).expect(204);
  });

  it("écrit les numéros d'outre-mer avec leur indicatif, et convertit les anciens", async () => {
    const a = await creer({ Nom: 'A' });
    const chemin = `/membres/${a.PK_UUID}/contacts`;
    const { body } = await post(chemin, {
      Nature: 'Tél mobile',
      Coordonnee: '0692 87 10 51',
      Principal: true,
    }).expect(201);
    expect(body.Coordonnee).toBe('+262 692 87 10 51');

    // Numéros enregistrés avant le 01/01/2027, comme en métropole
    const cle = (c: string) => c.repeat(32);
    await prisma.contacts.createMany({
      data: [
        {
          PK_UUID: cle('1'),
          MembreUUID: a.PK_UUID,
          Nature: 'Tél perso',
          Coordonnee: '06 90 12 34 56',
        },
        {
          PK_UUID: cle('2'),
          MembreUUID: a.PK_UUID,
          Nature: 'Tél travail',
          Coordonnee: '06 01 02 03 04',
        },
        {
          PK_UUID: cle('3'),
          MembreUUID: a.PK_UUID,
          Nature: 'Autre',
          Coordonnee: '06 92 00 00 00',
        },
        {
          PK_UUID: cle('4'),
          MembreUUID: a.PK_UUID,
          Nature: 'Tél perso',
          Coordonnee: '08 00 12 34 56',
        },
      ],
    });
    const conversion = app.get(ConversionTelephonesService);
    expect(await conversion.convertir()).toBe(1);
    const lire = async (c: string) =>
      (await prisma.contacts.findUniqueOrThrow({ where: { PK_UUID: cle(c) } }))
        .Coordonnee;
    expect(await lire('1')).toBe('+590 690 12 34 56');
    expect(await lire('2')).toBe('06 01 02 03 04');
    expect(await lire('3')).toBe('06 92 00 00 00'); // pas un téléphone
    expect(await lire('4')).toBe('08 00 12 34 56');
    const trace = await prisma.xData.findFirstOrThrow({
      where: { XNom: 'Conversion téléphones outre-mer' },
    });
    expect(trace.XEntier).toBe(1);
    expect(trace.XObjet).toEqual({ Contacts: [cle('1')] });
    // Déjà fait : plus rien à convertir
    expect(await conversion.convertir()).toBe(0);
  });

  it('garde un seul téléphone principal et un seul e-mail principal', async () => {
    const { PK_UUID } = await creer({ Nom: 'A' });
    const chemin = `/membres/${PK_UUID}/contacts`;
    const ajouter = async (
      Nature: string,
      Coordonnee: string,
      Principal = false,
    ) =>
      (await post(chemin, { Nature, Coordonnee, Principal }).expect(201)).body;
    const principaux = async () =>
      (await get(`/membres/${PK_UUID}`)).body.Contacts.filter(
        (c: { Principal: boolean }) => c.Principal,
      )
        .map((c: { Coordonnee: string }) => c.Coordonnee)
        .sort();

    const t1 = await ajouter('Tél mobile', '0601020304');
    const m1 = await ajouter('Mail perso', 'a@exemple.fr');
    const t2 = await ajouter('Tél travail', '0388123456', true);
    expect(await principaux()).toEqual(['03 88 12 34 56', 'a@exemple.fr']);

    // Demandes simultanées : toujours un seul
    await Promise.all(
      [t1, t2].map((t) =>
        put(`${chemin}/${t.PK_UUID}`, {
          Nature: t.Nature,
          Coordonnee: t.Coordonnee,
          Principal: true,
        }).expect(200),
      ),
    );
    expect(await principaux()).toHaveLength(2);

    await supprimer(`${chemin}/${t1.PK_UUID}`).expect(204);
    expect(await principaux()).toEqual(['03 88 12 34 56', 'a@exemple.fr']);

    // L'e-mail devient un second téléphone : le principal en place le reste
    await put(`${chemin}/${m1.PK_UUID}`, {
      Nature: 'Tél perso',
      Coordonnee: '0388000001',
      Principal: false,
    }).expect(200);
    expect(await principaux()).toEqual(['03 88 12 34 56']);
  });

  it('affiche dans la liste les contacts et la ville, au besoin ceux du payeur', async () => {
    const payeur = await creer({ Nom: 'Payeur' });
    const enfant = await creer({ Nom: 'Enfant', Regroupement: payeur.PK_UUID });
    const contact = (id: string, Nature: string, Coordonnee: string) =>
      post(`/membres/${id}/contacts`, {
        Nature,
        Coordonnee,
        Principal: true,
      }).expect(201);
    const ligne = async (Nom: string) =>
      (await get('/membres')).body.find((m: { Nom: string }) => m.Nom === Nom);

    expect(await ligne('ENFANT')).toMatchObject({
      Contacts: [],
      ContactsDe: null,
      Ville: null,
    });
    await contact(payeur.PK_UUID, 'Mail perso', 'p@exemple.fr');
    await contact(payeur.PK_UUID, 'Tél mobile', '0601020304');
    await post(`/membres/${payeur.PK_UUID}/adresses`, adresse).expect(201);
    const Contacts = ['06 01 02 03 04', 'p@exemple.fr'];
    expect(await ligne('PAYEUR')).toMatchObject({
      Contacts,
      ContactsDe: null,
      Ville: 'Strasbourg',
    });
    expect(await ligne('ENFANT')).toMatchObject({
      Contacts,
      ContactsDe: 'PAYEUR',
      Ville: 'Strasbourg',
    });
    // Colonnes au choix de l'écran : adresse complète du payeur, dates et options de la fiche
    await patch(enfant.PK_UUID, {
      DatedeNaissance: '2015-03-04',
      Assurance: true,
      Licence: 'L-12',
    }).expect(200);
    expect(await ligne('ENFANT')).toMatchObject({
      Adresse: { CP: adresse.CP, Ville: 'Strasbourg' },
      DatedeNaissance: '2015-03-04',
      Assurance: true,
      DroitImage: false,
      Licence: 'L-12',
    });
    // L'« Associé à » passe avant le « Facturation à »
    const tete = await creer({ Nom: 'Tete' });
    await patch(enfant.PK_UUID, { Famille: tete.PK_UUID }).expect(200);
    expect(await ligne('ENFANT')).toMatchObject({ ContactsDe: 'PAYEUR' });
    await contact(tete.PK_UUID, 'Tél mobile', '0699887766');
    expect(await ligne('ENFANT')).toMatchObject({
      Contacts: ['06 99 88 77 66'],
      ContactsDe: 'TETE',
      Telephone: '06 99 88 77 66',
      Email: null,
      // Les adresses restent celles du « Facturation à »
      Ville: 'Strasbourg',
    });
    const { body: details } = await get('/membres/details').expect(200);
    expect(
      details.find((m: { NomComplet: string }) => m.NomComplet === 'ENFANT'),
    ).toMatchObject({ ContactsDe: 'TETE' });
    await contact(enfant.PK_UUID, 'Tél mobile', '0611223344');
    expect(await ligne('ENFANT')).toMatchObject({
      Contacts: ['06 11 22 33 44'],
      ContactsDe: null,
    });
  });

  it("donne le détail de la liste affichée pour l'impression et l'export", async () => {
    const payeur = await creer({
      Nom: 'Payeur',
      Licence: 'L-42',
      CM: true,
      DatedeNaissance: '1980-05-02',
      Notes: 'note privée',
    });
    await creer({ Nom: 'Enfant', Regroupement: payeur.PK_UUID });
    await creer({ Nom: 'Ancien', DateSortie: '2020-01-01' });
    await post(`/membres/${payeur.PK_UUID}/adresses`, adresse).expect(201);
    await post(`/membres/${payeur.PK_UUID}/contacts`, {
      Nature: 'Mail perso',
      Coordonnee: 'p@exemple.fr',
      Principal: true,
    }).expect(201);

    const { body } = await get('/membres/details?filtre=membres').expect(200);
    expect(body.map((m: { NomComplet: string }) => m.NomComplet)).toEqual([
      'ENFANT',
      'PAYEUR',
    ]);
    const [enfant, lui] = body;
    expect(lui).toMatchObject({
      Licence: 'L-42',
      CM: true,
      DatedeNaissance: '1980-05-02',
      PhotoEnregistree: false,
      Adresse: { CP: '67000', Ville: 'Strasbourg' },
      Contacts: [
        { Nature: 'Mail perso', Coordonnee: 'p@exemple.fr', Principal: true },
      ],
      ContactsDe: null,
    });
    expect(lui).not.toHaveProperty('Notes');
    expect(enfant).toMatchObject({
      Adresse: { Ville: 'Strasbourg' },
      ContactsDe: 'PAYEUR',
      FactureA: 'PAYEUR',
    });
    const { body: cherche } = await get(
      '/membres/details?recherche=anc',
    ).expect(200);
    expect(cherche).toHaveLength(1);
  });

  it("annonce le prochain anniversaire des membres actifs, aujourd'hui compris", async () => {
    expect(
      (await get('/membres/anniversaires').expect(200)).body,
    ).toMatchObject({ Prochain: null });
    const d = new Date();
    const jour = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    await creer({
      Nom: 'Fete',
      DatedeNaissance: `${d.getFullYear() - 30}-${jour}`,
    });
    await creer({
      Nom: 'Parti',
      DatedeNaissance: `${d.getFullYear() - 20}-${jour}`,
      DateSortie: '2020-01-01',
    });
    await creer({
      Nom: 'Inactif',
      Actif: false,
      DatedeNaissance: `${d.getFullYear() - 20}-${jour}`,
    });
    const { body } = await get('/membres/anniversaires').expect(200);
    expect(body.Prochain).toMatchObject({
      DansJours: 0,
      Membres: [{ NomComplet: 'FETE', Age: 30 }],
    });
    expect(body).toHaveProperty('Fete');
  });

  describe('verrou de la fiche', () => {
    const ONGLET_A = 'onglet-a-12345678';
    const ONGLET_B = 'onglet-b-12345678';
    const verrou =
      (onglet: string, chemin = '', biscuit = cookie) =>
      (id: string) =>
        http()
          .post(`/verrous${chemin}`)
          .set('Cookie', biscuit)
          .set('X-Onglet', onglet)
          .send({ Table: 'Membres', Id: id });

    afterEach(() => prisma.xVerrous.deleteMany());

    it('laisse consulter, mais pas modifier, une fiche ouverte par un autre onglet', async () => {
      const { PK_UUID: id } = await creer({ Nom: 'Verrou' });
      expect((await verrou(ONGLET_A)(id).expect(200)).body).toEqual({
        Libre: true,
        Par: null,
      });
      // Second onglet : fiche occupée, par qui et depuis quand
      const occupe = (await verrou(ONGLET_B)(id).expect(200)).body;
      expect(occupe).toMatchObject({
        Libre: false,
        Par: { Initiales: 'JD', Nom: 'Jean DUPONT' },
      });
      expect(Date.parse(occupe.Par.Depuis)).not.toBeNaN();
      await get(`/membres/${id}`).expect(200);

      // Modification : refusée sans le verrou (autre onglet ou aucun), acceptée par son détenteur
      const modifier = (onglet?: string) => {
        const requete = http().patch(`/membres/${id}`).set('Cookie', cookie);
        return (onglet ? requete.set('X-Onglet', onglet) : requete).send({
          Prenom: 'Paul',
        });
      };
      const refus = await modifier(ONGLET_B).expect(409);
      expect(refus.body.message).toContain('Jean DUPONT');
      await modifier().expect(409);
      await http()
        .post(`/membres/${id}/contacts`)
        .set('Cookie', cookie)
        .set('X-Onglet', ONGLET_B)
        .send({ Nature: 'Mail perso', Coordonnee: 'v@exemple.fr' })
        .expect(409);
      await modifier(ONGLET_A).expect(200);

      // Fermée : libre pour l'autre onglet
      await verrou(ONGLET_A, '/liberation')(id).expect(204);
      await modifier(ONGLET_B).expect(200);
      expect((await verrou(ONGLET_B)(id).expect(200)).body.Libre).toBe(true);
    });

    it('tombe seul après 2 minutes sans signal', async () => {
      const { PK_UUID: id } = await creer({ Nom: 'Verrou' });
      await verrou(ONGLET_A)(id).expect(200);
      await prisma.xVerrous.updateMany({
        data: { Signal: new Date(Date.now() - 3 * 60_000) },
      });
      await patch(id, { Prenom: 'Paul' }).expect(200);
      expect((await verrou(ONGLET_B)(id).expect(200)).body.Libre).toBe(true);
    });

    it('se force par un administrateur seulement', async () => {
      const { PK_UUID: id } = await creer({ Nom: 'Verrou' });
      await verrou(ONGLET_A)(id).expect(200);
      await post('/utilisateurs', {
        Initiales: 'MB',
        Nom: 'Blanc',
        Prenom: 'Marie',
        Email: 'mb@exemple.fr',
        MotDePasse: 'Secret-2026!y',
        Confirmation: 'Secret-2026!y',
      }).expect(201);
      const connexion = await http()
        .post('/connexion')
        .send({ Initiales: 'MB', MotDePasse: 'Secret-2026!y' })
        .expect(200);
      const marie = connexion.headers['set-cookie'][0].split(';')[0];
      await verrou(ONGLET_B, '/forcage', marie)(id).expect(403);
      await verrou(ONGLET_B, '/forcage')(id).expect(204);
      // L'onglet qui la tenait n'a plus le verrou : le reprendre dit qui l'a, s'il a été repris
      expect(
        (await verrou(ONGLET_B, '', marie)(id).expect(200)).body.Libre,
      ).toBe(true);
      expect((await verrou(ONGLET_A)(id).expect(200)).body).toMatchObject({
        Libre: false,
        Par: { Initiales: 'MB' },
      });
      await prisma.xUtilisateurs.deleteMany({ where: { Initiales: 'MB' } });
    });

    it('protège aussi factures, devis, activités et bureau', async () => {
      const { PK_UUID: client } = await creer({ Nom: 'Client' });
      const ligne = {
        MotifTVA: '',
        CodeActivite: '',
        Description: 'Livre',
        Quantite: 1,
        MontantHT: 10,
        TauxTVA: 0,
      };
      const piece = {
        Type: 380,
        Lignes: [ligne],
        Remise: 0,
        RemiseCalculee: 0,
      };
      const facture = (
        await post('/factures', {
          MembreUUID: client,
          ...piece,
          Remarque: '',
        }).expect(201)
      ).body.PK_UUID as string;
      const devis = (
        await post('/devis', {
          MembreUUID: client,
          Lignes: [ligne],
          Remise: 0,
          RemiseCalculee: 0,
          Remarque: '',
          ValidTo: '2099-12-31',
        }).expect(201)
      ).body.PK_UUID as string;
      const activite = (
        await post('/activites', {
          Code: 'VERROU',
          Description: 'Essai',
          Tarif: 10,
          TauxTVA: 0,
          Prestation: true,
          DateDebut: null,
          DateFin: null,
          Duree: 1,
        }).expect(201)
      ).body.PK_UUID as string;
      const mandat = (
        await post('/bureau', { DateDebut: '2026-01-01' }).expect(201)
      ).body.PK_UUID as string;

      const essayer = async (
        table: string,
        id: string,
        methode: 'put' | 'delete',
        chemin: string,
        corps?: object,
      ) => {
        await http()
          .post('/verrous')
          .set('Cookie', cookie)
          .set('X-Onglet', ONGLET_A)
          .send({ Table: table, Id: id })
          .expect(200);
        await http()
          [methode](chemin)
          .set('Cookie', cookie)
          .set('X-Onglet', ONGLET_B)
          .send(corps)
          .expect(409);
        await http()
          .post('/verrous/liberation')
          .set('Cookie', cookie)
          .set('X-Onglet', ONGLET_A)
          .send({ Table: table, Id: id })
          .expect(204);
      };
      await essayer('Factures', facture, 'put', `/factures/${facture}`, {
        ...piece,
        Remarque: 'x',
      });
      await essayer('Devis', devis, 'delete', `/devis/${devis}`);
      await essayer('Activites', activite, 'delete', `/activites/${activite}`);
      await essayer('Bureau', mandat, 'put', `/bureau/${mandat}`, {
        DateDebut: '2026-01-01',
      });
      // Le verrou levé, la modification passe
      const fin = await supprimer(`/activites/${activite}`);
      expect([fin.status, fin.body.message]).toEqual([204, undefined]);
      await prisma.cA.deleteMany();
    });

    it('refuse une table inconnue ou un onglet absent', async () => {
      const { PK_UUID: id } = await creer({ Nom: 'Verrou' });
      await http()
        .post('/verrous')
        .set('Cookie', cookie)
        .send({ Table: 'Membres', Id: id })
        .expect(400);
      await http()
        .post('/verrous')
        .set('Cookie', cookie)
        .set('X-Onglet', ONGLET_A)
        .send({ Table: 'Inconnue', Id: id })
        .expect(400);
    });
  });

  describe('RIB', () => {
    const rib = {
      Banque: 'BNP paribas',
      IBAN: 'fr14 2004 1010 0505 0001 3m02 606',
      BIC: 'psstfrpppar',
    };

    it('chiffre le RIB, le rend à la demande et le remplace', async () => {
      const { PK_UUID, RibEnregistre } = await creer({ Nom: 'A' });
      const chemin = `/membres/${PK_UUID}/rib`;
      expect(RibEnregistre).toBe(false);
      await get(chemin).expect(404);
      await put(chemin, rib).expect(204);

      const ligne = await prisma.infoBancaire.findUniqueOrThrow({
        where: { PK_UUID },
      });
      const enBase = Buffer.from(ligne.Infos ?? []).toString('utf8');
      expect(enBase).toMatch(/^v1:/);
      expect(enBase).not.toContain('FR14');

      const reponse = await get(chemin).expect(200);
      expect(reponse.headers['cache-control']).toBe('no-store');
      expect(reponse.body).toEqual({
        Banque: 'BNP Paribas',
        IBAN: 'FR1420041010050500013M02606',
        BIC: 'PSSTFRPPPAR',
      });

      const fiche = (await get(`/membres/${PK_UUID}`).expect(200)).body;
      expect(fiche.RibEnregistre).toBe(true);
      expect(JSON.stringify(fiche)).not.toContain('FR14');

      await put(chemin, { ...rib, BIC: '' }).expect(204);
      expect((await get(chemin)).body.BIC).toBe('');
      expect(await prisma.infoBancaire.count()).toBe(1);
      await supprimer(chemin).expect(204);
      await supprimer(chemin).expect(404);
    });

    it('refuse un RIB incorrect, un membre inconnu et un visiteur', async () => {
      const { PK_UUID } = await creer({ Nom: 'A' });
      const chemin = `/membres/${PK_UUID}/rib`;
      await put(chemin, { ...rib, IBAN: '' }).expect(400);
      await put(chemin, { ...rib, IBAN: rib.IBAN.replace('14', '15') }).expect(
        400,
      );
      await put(chemin, { ...rib, BIC: 'ABC' }).expect(400);
      await put(`/membres/${'F'.repeat(32)}/rib`, rib).expect(404);
      await http().get(chemin).expect(401);
      expect(await prisma.infoBancaire.count()).toBe(0);
    });
  });

  describe('interactions', () => {
    const appel = {
      Quand: '2024-05-02',
      Nature: 'Téléphone',
      Sujet: 'Demande',
      Commentaire: 'Ligne 1\nLigne 2',
    };

    it('ajoute, trie par date, modifie et supprime avec ses documents', async () => {
      const { PK_UUID } = await creer({ Nom: 'A' });
      const chemin = `/membres/${PK_UUID}/interactions`;
      const { body } = await post(chemin, appel).expect(201);
      expect(body).toMatchObject(appel);
      await post(chemin, {
        ...appel,
        Quand: '2023-01-01',
        Sujet: 'Avant',
      }).expect(201);
      expect(
        (await get(chemin).expect(200)).body.map(
          (i: { Sujet: string }) => i.Sujet,
        ),
      ).toEqual(['Avant', 'Demande']);

      const une = `${chemin}/${body.PK_UUID}`;
      await put(une, { ...appel, Nature: 'Courrier' }).expect(200);
      await prisma.documents.createMany({
        data: [
          { PK_UUID: 'A'.repeat(32), RefUUID: body.PK_UUID },
          { PK_UUID: 'B'.repeat(32), RefUUID: 'C'.repeat(32) },
        ],
      });
      await supprimer(une).expect(204);
      await supprimer(une).expect(404);
      expect(await prisma.interactions.count()).toBe(1);
      expect(await prisma.documents.count()).toBe(1);
    });

    it("refuse une date incorrecte, une fiche vide et l'interaction d'un autre", async () => {
      const a = await creer({ Nom: 'A' });
      const b = await creer({ Nom: 'B' });
      const chemin = `/membres/${a.PK_UUID}/interactions`;
      await post(chemin, { ...appel, Quand: '2999-01-01' }).expect(400);
      await post(chemin, { ...appel, Quand: '2023-02-29' }).expect(400);
      await post(chemin, { ...appel, Sujet: ' ', Commentaire: ' ' }).expect(
        400,
      );
      const { body } = await post(chemin, appel).expect(201);
      const autre = `/membres/${b.PK_UUID}/interactions/${body.PK_UUID}`;
      await put(autre, appel).expect(404);
      await supprimer(autre).expect(404);
      expect((await get('/membres/natures-interaction')).body).toContain('RDV');
    });
  });

  describe('suppression', () => {
    it('vide la fiche, efface le reste et garde les adresses du payeur', async () => {
      const payeur = await creer({ Nom: 'Payeur' });
      const { PK_UUID } = await creer({
        Nom: 'Parti',
        Prenom: 'Jean',
        Notes: 'privé',
        DatedeNaissance: '1980-01-01',
        TypeProspect: 'Sponsor',
      });
      const chemin = `/membres/${PK_UUID}`;
      await post(`${chemin}/adresses`, adresse).expect(201);
      await patch(PK_UUID, { Regroupement: payeur.PK_UUID }).expect(200);
      await post(`${chemin}/adresses`, adresse).expect(201); // chez le payeur
      await post(`${chemin}/contacts`, {
        Nature: 'Autre',
        Coordonnee: 'x',
        Principal: true,
      }).expect(201);
      await put(`${chemin}/rib`, {
        Banque: '',
        IBAN: 'FR1420041010050500013M02606',
        BIC: '',
      }).expect(204);
      const { body: interaction } = await post(`${chemin}/interactions`, {
        Quand: '2024-01-01',
        Nature: '',
        Sujet: 'S',
        Commentaire: '',
      }).expect(201);
      const lie = { PK_UUID: 'A'.repeat(32), MembreUUID: PK_UUID };
      await prisma.documents.create({
        data: { PK_UUID: 'A'.repeat(32), RefUUID: interaction.PK_UUID },
      });
      await prisma.participations.createMany({ data: lie });
      await prisma.associations.createMany({ data: lie });
      await prisma.destinataires.createMany({ data: lie });

      await supprimer(chemin).expect(204);

      const ligne = await prisma.membres.findUniqueOrThrow({
        where: { PK_UUID },
      });
      expect(ligne).toMatchObject({
        Nom: '',
        Prenom: '',
        Notes: null,
        DatedeNaissance: null,
        TypeProspect: null,
        Regroupement: null,
        Famille: null,
      });
      expect(ligne.DateSuppression).not.toBeNull();
      expect(
        await Promise.all([
          prisma.contacts.count(),
          prisma.infoBancaire.count(),
          prisma.interactions.count(),
          prisma.documents.count(),
          prisma.participations.count(),
          prisma.associations.count(),
          prisma.destinataires.count(),
        ]),
      ).toEqual([0, 0, 0, 0, 0, 0, 0]);
      expect(
        (await prisma.adresses.findMany()).map((a) => a.MembreUUID),
      ).toEqual([payeur.PK_UUID]);

      const archives = await prisma.xData.findMany({
        where: { XNom: 'Archivage Suppression' },
      });
      expect(archives.map((a) => a.XObjet)).toEqual([
        {
          MembreUUID: PK_UUID,
          NomComplet: 'PARTI Jean',
          Factures: [],
          Devis: [],
        },
      ]);

      // Le membre n'existe plus pour l'application
      expect(await noms()).toEqual(['PAYEUR']);
      await get(chemin).expect(404);
      await patch(PK_UUID, { Nom: 'Retour' }).expect(404);
      await patch(payeur.PK_UUID, { Famille: PK_UUID }).expect(400);
      await supprimer(chemin).expect(404);
    });

    describe('avec des factures et devis', () => {
      const cle = (lettre: string) => lettre.repeat(32);
      let id: string;

      beforeEach(async () => {
        id = (await creer({ Nom: 'Client', Notes: 'privé' })).PK_UUID;
        await prisma.factures.createMany({
          data: [
            {
              PK_UUID: cle('A'),
              MembreUUID: id,
              Statut: 2,
              IDFacture: 'F-1',
              DateEmission: new Date('2024-03-01'),
              TotalHT: 100,
              TotalTVA: 20,
            },
            { PK_UUID: cle('B'), MembreUUID: id, Statut: 1 },
            {
              PK_UUID: cle('C'),
              MembreUUID: id,
              Statut: 2,
              IDFacture: 'Brouillon 3',
            },
          ],
        });
        await prisma.devis.createMany({
          data: [
            { PK_UUID: cle('D'), MembreUUID: id, Statut: 2, IDDevis: 'D-1' },
            { PK_UUID: cle('E'), MembreUUID: id },
          ],
        });
        await prisma.lignesFacture.createMany({
          data: [
            { PK_UUID: cle('1'), FactureUUID: cle('A') },
            { PK_UUID: cle('2'), FactureUUID: cle('B') },
          ],
        });
        await prisma.lignesDevis.createMany({
          data: [
            { PK_UUID: cle('3'), DevisUUID: cle('D') },
            { PK_UUID: cle('4'), DevisUUID: cle('E') },
          ],
        });
        await prisma.documents.createMany({
          data: [
            { PK_UUID: cle('5'), RefUUID: cle('A'), Nom: 'F-1' },
            { PK_UUID: cle('6'), RefUUID: cle('D'), Nom: 'D-1' },
          ],
        });
      });

      const refusee = async (message: RegExp) => {
        const { body } = await supprimer(`/membres/${id}`).expect(409);
        expect(body.message).toMatch(message);
        expect((await get(`/membres/${id}`)).body.Notes).toBe('privé');
        expect(await prisma.factures.count()).toBe(3);
        expect(await prisma.devis.count()).toBe(2);
      };

      it('garde les documents émis, archive leurs références et efface les brouillons', async () => {
        await supprimer(`/membres/${id}`).expect(204);
        const triees = (lignes: { PK_UUID: string }[]) =>
          lignes.map((l) => l.PK_UUID[0]).sort();
        expect(triees(await prisma.factures.findMany())).toEqual(['A']);
        expect(triees(await prisma.devis.findMany())).toEqual(['D']);
        expect(triees(await prisma.lignesFacture.findMany())).toEqual(['1']);
        expect(triees(await prisma.lignesDevis.findMany())).toEqual(['3']);
        expect(triees(await prisma.documents.findMany())).toEqual(['5', '6']);
        expect(
          (await prisma.membres.findFirstOrThrow({ where: { PK_UUID: id } }))
            .Notes,
        ).toBeNull();
        const archive = await prisma.xData.findFirstOrThrow({
          where: {
            XNom: 'Archivage Suppression',
            XObjet: { path: ['MembreUUID'], equals: id },
          },
        });
        expect(archive.XObjet).toEqual({
          MembreUUID: id,
          NomComplet: 'CLIENT',
          Factures: [
            {
              PK_UUID: cle('A'),
              IDFacture: 'F-1',
              DateEmission: '2024-03-01',
              TotalHT: '100.00',
              TotalTVA: '20.00',
            },
          ],
          Devis: [
            {
              PK_UUID: cle('D'),
              IDDevis: 'D-1',
              DateEmission: null,
              TotalHT: '0.00',
              TotalTVA: '0.00',
            },
          ],
        });
      });

      it('est refusée si le PDF fiable d’un document émis manque', async () => {
        await prisma.documents.updateMany({
          where: { PK_UUID: cle('5') },
          data: { Nom: 'F-1_imp' },
        });
        await refusee(/facture F-1$/);
        await prisma.documents.deleteMany();
        await refusee(/facture F-1, devis D-1$/);
      });

      it('est refusée si un brouillon de facture a un règlement', async () => {
        await prisma.reglements.createMany({
          data: { PK_UUID: cle('7'), FactureUUID: cle('C') },
        });
        await refusee(/règlement ou un acompte en caisse \(Brouillon 3\)/);
      });
    });

    it.each(['Regroupement', 'Famille'])(
      'est refusée si une personne est rattachée par %s',
      async (lien) => {
        const tete = await creer({ Nom: 'Tete' });
        const autre = await creer({ Nom: 'Autre', [lien]: tete.PK_UUID });
        await supprimer(`/membres/${tete.PK_UUID}`).expect(409);
        await supprimer(`/membres/${autre.PK_UUID}`).expect(204);
        await supprimer(`/membres/${tete.PK_UUID}`).expect(204);
      },
    );
  });

  describe('fichiers', () => {
    const png = Buffer.concat([
      Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'),
      Buffer.from('image'),
    ]);
    const envoyer = (
      methode: 'put' | 'post',
      chemin: string,
      contenu: Buffer,
      nom: string,
    ) =>
      http()
        [methode](chemin)
        .set('Cookie', cookie)
        .attach('fichier', contenu, nom);

    beforeEach(async () => {
      await rm(dossier, { recursive: true, force: true });
      await mkdir(dossier);
    });

    it('enregistre, remplace et supprime la photo', async () => {
      const { PK_UUID, PhotoEnregistree } = await creer({ Nom: 'A' });
      const chemin = `/membres/${PK_UUID}/photo`;
      expect(PhotoEnregistree).toBe(false);
      await get(chemin).expect(404);
      await envoyer('put', chemin, png, 'a.png').expect(204);
      await envoyer('put', chemin, png, 'b.png').expect(204);
      expect(await nbFichiers()).toBe(1);

      const reponse = await get(chemin).expect(200);
      expect(reponse.headers['content-type']).toBe('image/png');
      expect(reponse.headers['x-content-type-options']).toBe('nosniff');
      expect(Buffer.compare(reponse.body, png)).toBe(0);
      expect((await get(`/membres/${PK_UUID}`)).body.PhotoEnregistree).toBe(
        true,
      );
      await http().get(chemin).expect(401);

      await supprimer(chemin).expect(204);
      expect(await nbFichiers()).toBe(0);
      await get(chemin).expect(404);
    });

    it('refuse une fausse image, une image trop lourde et un membre inconnu', async () => {
      const { PK_UUID } = await creer({ Nom: 'A' });
      const chemin = `/membres/${PK_UUID}/photo`;
      await envoyer('put', chemin, Buffer.from('<svg/>'), 'a.png').expect(400);
      await http().put(chemin).set('Cookie', cookie).expect(400);
      const lourde = Buffer.concat([png, Buffer.alloc(5 * 1024 * 1024)]);
      await envoyer('put', chemin, lourde, 'a.png').expect(413);
      await envoyer(
        'put',
        `/membres/${'F'.repeat(32)}/photo`,
        png,
        'a.png',
      ).expect(404);
      expect(await nbFichiers()).toBe(0);
    });

    it('gère les pièces jointes et les efface avec leur interaction', async () => {
      const { PK_UUID } = await creer({ Nom: 'A' });
      const interactions = `/membres/${PK_UUID}/interactions`;
      const { body } = await post(interactions, {
        Quand: '2024-01-01',
        Nature: '',
        Sujet: 'S',
        Commentaire: '',
      }).expect(201);
      const chemin = `${interactions}/${body.PK_UUID}/documents`;
      const html = Buffer.from('<script>1</script>');

      const { body: doc } = await envoyer(
        'post',
        chemin,
        html,
        'reçu été.html',
      ).expect(201);
      expect(doc).toMatchObject({ Nom: 'reçu été', Extension: '.html' });
      const recu = await get(`${chemin}/${doc.PK_UUID}`).expect(200);
      expect(recu.headers['content-type']).toBe('application/octet-stream');
      expect(recu.headers['content-disposition']).toBe(
        "attachment; filename*=UTF-8''re%C3%A7u%20%C3%A9t%C3%A9.html",
      );
      expect(recu.body.toString()).toBe('<script>1</script>');

      const v2 = Buffer.from('v2');
      await envoyer('post', chemin, v2, 'reçu été.html').expect(409);
      expect(await nbFichiers()).toBe(1);
      await envoyer(
        'post',
        `${chemin}?remplacer=true`,
        v2,
        'reçu été.html',
      ).expect(201);
      await envoyer('post', chemin, v2, 'autre.txt').expect(201);
      await envoyer('post', chemin, Buffer.alloc(0), 'vide.txt').expect(400);
      expect(await nbFichiers()).toBe(2);

      const liste = (await get(chemin).expect(200)).body;
      expect(liste.map((d: { Nom: string }) => d.Nom)).toEqual([
        'autre',
        'reçu été',
      ]);
      await supprimer(`${chemin}/${liste[0].PK_UUID}`).expect(204);
      expect(await nbFichiers()).toBe(1);

      const autre = await creer({ Nom: 'B' });
      await get(
        `/membres/${autre.PK_UUID}/interactions/${body.PK_UUID}/documents/${liste[1].PK_UUID}`,
      ).expect(404);

      await supprimer(`${interactions}/${body.PK_UUID}`).expect(204);
      expect(await nbFichiers()).toBe(0);
      expect(await prisma.documents.count()).toBe(0);
    });

    it('range des documents dans la fiche et rappelle ceux des interactions', async () => {
      const { PK_UUID } = await creer({ Nom: 'A', EstUnProspect: true });
      const chemin = `/membres/${PK_UUID}/documents`;
      expect((await get(`/membres/${PK_UUID}`)).body.NbDocuments).toBe(0);

      const { body: doc } = await envoyer(
        'post',
        chemin,
        Buffer.from('contrat'),
        'contrat été.docx',
      ).expect(201);
      expect(doc).toMatchObject({ Nom: 'contrat été', Extension: '.docx' });
      const recu = await get(`${chemin}/${doc.PK_UUID}`).expect(200);
      expect(recu.headers['content-type']).toBe('application/octet-stream');
      expect(recu.headers['content-disposition']).toBe(
        "attachment; filename*=UTF-8''contrat%20%C3%A9t%C3%A9.docx",
      );
      expect(recu.body.toString()).toBe('contrat');

      await envoyer(
        'post',
        chemin,
        Buffer.from('v2'),
        'contrat été.docx',
      ).expect(409);
      await envoyer(
        'post',
        `${chemin}?remplacer=true`,
        Buffer.from('v2'),
        'contrat été.docx',
      ).expect(201);
      await envoyer('post', chemin, Buffer.alloc(0), 'vide.txt').expect(400);
      await envoyer('post', chemin, Buffer.from('b'), 'brochure.pdf').expect(
        201,
      );
      expect(await nbFichiers()).toBe(2);
      const liste = (await get(chemin).expect(200)).body;
      expect(liste.map((d: { Nom: string }) => d.Nom)).toEqual([
        'brochure',
        'contrat été',
      ]);
      expect((await get(`/membres/${PK_UUID}`)).body.NbDocuments).toBe(2);

      // Pièce jointe d'une interaction : rappelée à part, pas dans les documents de la fiche
      const { body: inter } = await post(`/membres/${PK_UUID}/interactions`, {
        Quand: '2024-01-01',
        Nature: 'Rendez-vous',
        Sujet: 'S',
        Commentaire: '',
      }).expect(201);
      await post(`/membres/${PK_UUID}/interactions`, {
        Quand: '2024-02-01',
        Nature: '',
        Sujet: 'Sans pièce',
        Commentaire: '',
      }).expect(201);
      await envoyer(
        'post',
        `/membres/${PK_UUID}/interactions/${inter.PK_UUID}/documents`,
        png,
        'plan.png',
      ).expect(201);
      expect((await get(chemin)).body).toHaveLength(2);
      expect(
        (await get(`/membres/${PK_UUID}/documents-interactions`).expect(200))
          .body,
      ).toEqual([
        {
          PK_UUID: inter.PK_UUID,
          Quand: '2024-01-01',
          Nature: 'Rendez-vous',
          Sujet: 'S',
          Documents: [
            expect.objectContaining({ Nom: 'plan', Extension: '.png' }),
          ],
        },
      ]);

      // Tous les documents en un ZIP : ceux de la fiche, puis chaque interaction dans son dossier
      const zip = await lireZip(
        http()
          .get(`/membres/${PK_UUID}/documents-archive`)
          .set('Cookie', cookie),
      );
      expect(zip.en_tetes['content-type']).toBe('application/zip');
      expect(zip.en_tetes['content-disposition']).toMatch(
        /^attachment; filename\*=UTF-8''Documents%20-%20/,
      );
      expect(Object.keys(zip.fichiers).sort()).toEqual([
        'Interactions/2024-01-01 S/plan.png',
        'brochure.pdf',
        'contrat été.docx',
      ]);
      expect(zip.fichiers['contrat été.docx']).toBe('v2');
      const zipInter = await lireZip(
        http()
          .get(
            `/membres/${PK_UUID}/interactions/${inter.PK_UUID}/documents-archive`,
          )
          .set('Cookie', cookie),
      );
      expect(Object.keys(zipInter.fichiers)).toEqual(['plan.png']);

      // Un document d'une autre fiche, ou d'une interaction, n'est pas atteint par cette route
      const autre = await creer({ Nom: 'B' });
      // Aucun document : rien à télécharger
      await get(`/membres/${autre.PK_UUID}/documents-archive`).expect(404);
      await get(
        `/membres/${autre.PK_UUID}/documents/${liste[0].PK_UUID}`,
      ).expect(404);
      const joint = await prisma.documents.findFirstOrThrow({
        where: { RefUUID: inter.PK_UUID },
      });
      await supprimer(`${chemin}/${joint.PK_UUID}`).expect(404);

      await supprimer(`${chemin}/${liste[0].PK_UUID}`).expect(204);
      expect(await nbFichiers()).toBe(2);
      await supprimer(`/membres/${PK_UUID}`).expect(204);
      expect(await nbFichiers()).toBe(0);
      expect(await prisma.documents.count()).toBe(0);
      await get(chemin).expect(404);
    });

    it('efface photo et pièces jointes avec le membre', async () => {
      const { PK_UUID } = await creer({ Nom: 'A' });
      await envoyer('put', `/membres/${PK_UUID}/photo`, png, 'a.png').expect(
        204,
      );
      const { body } = await post(`/membres/${PK_UUID}/interactions`, {
        Quand: '2024-01-01',
        Nature: '',
        Sujet: 'S',
        Commentaire: '',
      }).expect(201);
      await envoyer(
        'post',
        `/membres/${PK_UUID}/interactions/${body.PK_UUID}/documents`,
        png,
        'a.png',
      ).expect(201);
      expect(await nbFichiers()).toBe(2);
      await supprimer(`/membres/${PK_UUID}`).expect(204);
      expect(await nbFichiers()).toBe(0);
    });
  });
});
