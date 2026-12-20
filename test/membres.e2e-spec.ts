import { randomBytes } from 'node:crypto';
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

describe('Membres (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let cookie: string;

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
    // Les membres se référencent entre eux : liens retirés avant la suppression
    await prisma.membres.updateMany({
      data: { Regroupement: null, Famille: null },
    });
    await prisma.membres.deleteMany();
  };

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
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
    await prisma.xUtilisateurs.deleteMany();
    await prisma.xData.deleteMany();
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

  beforeEach(viderMembres);

  afterAll(async () => {
    if (prisma) await viderMembres();
    await app?.close();
  });

  it('exige une connexion', () => http().get('/membres').expect(401));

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
      const { body } = await patch(fils.PK_UUID, { Famille: null }).expect(200);
      expect(body).toMatchObject({ Famille: fils.PK_UUID, NbFamille: 1 });
    });

    it('refuse de rattacher un membre qui a lui-même des rattachés', async () => {
      const a = await creer({ Nom: 'A' });
      await creer({ Nom: 'B', Regroupement: a.PK_UUID });
      const c = await creer({ Nom: 'C' });
      await patch(a.PK_UUID, { Regroupement: c.PK_UUID }).expect(409);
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

  it('gère les contacts, e-mail contrôlé', async () => {
    const a = await creer({ Nom: 'A' });
    const b = await creer({ Nom: 'B' });
    const chemin = `/membres/${a.PK_UUID}/contacts`;
    const tel = {
      Nature: 'Tél mobile',
      Coordonnee: '06 01 02 03 04',
      Principal: false,
    };
    await post(chemin, tel).expect(201);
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
    await put(`/membres/${b.PK_UUID}/contacts/${body.PK_UUID}`, tel).expect(
      404,
    );
    await put(`${chemin}/${body.PK_UUID}`, tel).expect(200);
    await supprimer(`${chemin}/${body.PK_UUID}`).expect(204);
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
});
