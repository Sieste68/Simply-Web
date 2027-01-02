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

describe('Factures (e2e)', () => {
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
    Type: 380,
    Lignes: [ligne(), LIVRE],
    Remise: 7.5,
    RemiseCalculee: 0,
    Remarque: '',
    ...corps,
  });
  const creer = async (MembreUUID: string, corps: object = {}) =>
    (
      await appel('post', '/factures', {
        MembreUUID,
        ...saisie(corps),
      }).expect(201)
    ).body;

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    dossier = await mkdtemp(join(tmpdir(), 'factures-'));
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
    await http().get('/factures').expect(401);
    await http().post('/factures/totaux').send(saisie()).expect(401);
  });

  it('garde le code service et le n° d’engagement (Chorus Pro) ; absents : inchangés', async () => {
    const client = await membre({ Nom: 'Mairie' });
    const f = await creer(client, {
      CodeService: ' SERV-1 ',
      NumeroEngagement: 'EJ-42',
    });
    expect(f).toMatchObject({
      CodeService: 'SERV-1',
      NumeroEngagement: 'EJ-42',
    });
    let { body } = await appel(
      'put',
      `/factures/${f.PK_UUID}`,
      saisie(),
    ).expect(200);
    expect(body).toMatchObject({
      CodeService: 'SERV-1',
      NumeroEngagement: 'EJ-42',
    });
    ({ body } = await appel(
      'put',
      `/factures/${f.PK_UUID}`,
      saisie({ CodeService: '', NumeroEngagement: 'EJ-43' }),
    ).expect(200));
    expect(body).toMatchObject({ CodeService: '', NumeroEngagement: 'EJ-43' });
    await appel(
      'put',
      `/factures/${f.PK_UUID}`,
      saisie({ NumeroEngagement: 'X'.repeat(51) }),
    ).expect(400);
    await appel(
      'put',
      `/factures/${f.PK_UUID}`,
      saisie({ CodeService: null }),
    ).expect(400);
  });

  it('crée un brouillon au nom du « Facturation à », lignes dans leur ordre', async () => {
    const parent = await membre({ Nom: 'Martin', Prenom: 'Anne' });
    const enfant = await membre({ Nom: 'Martin', Regroupement: parent });
    await appel('post', `/membres/${parent}/adresses`, {
      Adresse1: '1 rue haute',
      Adresse2: '',
      CP: '67000',
      Ville: 'Strasbourg',
      Pays: 'France',
    }).expect(201);
    await appel('post', `/membres/${parent}/contacts`, {
      Nature: 'Mail perso',
      Coordonnee: 'anne@exemple.fr',
      Principal: true,
    }).expect(201);
    const Lignes = Array.from({ length: 12 }, (_, i) =>
      ligne({ Description: `Ligne ${i}`, TauxTVA: [20, 5.5][i % 2] }),
    );
    const f = await creer(enfant, { Lignes, Remarque: '  Merci\nbeaucoup ' });
    expect(f).toMatchObject({
      MembreUUID: parent,
      IDFacture: 'Brouillon - MARTIN Anne',
      NomClient: 'MARTIN Anne',
      Statut: 0,
      Type: 380,
      Remarque: 'Merci\nbeaucoup',
      Client: {
        Adresse: { Adresse1: '1 Rue Haute', CP: '67000' },
        Email: 'anne@exemple.fr',
        SIREN: '',
      },
    });
    expect(f).toMatchObject({ CodeService: '', NumeroEngagement: '' });
    expect(f.DateEmission).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(f.Lignes.map((l: { Description: string }) => l.Description)).toEqual(
      Lignes.map((l) => l.Description),
    );

    // Visible depuis la fiche de l'enfant comme de celle du parent
    const autre = await membre({ Nom: 'Autre' });
    for (const [id, nb] of [
      [parent, 1],
      [enfant, 1],
      [autre, 0],
    ] as const) {
      const liste = await appel('get', `/factures?membre=${id}`).expect(200);
      expect(liste.body).toHaveLength(nb);
    }
    await appel('get', `/factures?membre=${'F'.repeat(32)}`).expect(404);
  });

  it('calcule et enregistre les totaux au centime', async () => {
    const f = await creer(await membre({ Nom: 'Martin' }));
    const attendu = {
      Lignes: 190.64,
      Remise: 14.3,
      HT: 176.34,
      TVA: 23.11,
      TTC: 199.45,
      Groupes: [
        { TauxTVA: 20, Brut: 99.99, Remise: 7.5, Base: 92.49, TVA: 18.5 },
        { TauxTVA: 5.5, Brut: 90.65, Remise: 6.8, Base: 83.85, TVA: 4.61 },
      ],
    };
    expect(f.Totaux).toEqual(attendu);
    expect(f).toMatchObject({ Remise: 7.5, RemiseCalculee: 14.3 });
    const { Remarque: _r, Type: _t, ...calcul } = saisie();
    const seul = await appel('post', '/factures/totaux', calcul).expect(200);
    expect(seul.body).toEqual(attendu);
    const [enListe] = (await appel('get', '/factures')).body;
    expect(enListe).toMatchObject({ HT: 176.34, TVA: 23.11, TTC: 199.45 });
    // TotalHT en base : avant remise, comme dans 4D
    const enBase = await prisma.factures.findFirstOrThrow();
    expect(enBase.TotalHT.toFixed(2)).toBe('190.64');
    expect(enBase.TotalTVA.toFixed(2)).toBe('23.11');
  });

  it('modifie un brouillon : lignes remplacées, remise en % recalculée', async () => {
    const f = await creer(await membre({ Nom: 'Martin' }));
    const url = `/factures/${f.PK_UUID}`;
    const m = await appel('put', url, saisie({ Lignes: [LIVRE] })).expect(200);
    expect(m.body.Lignes).toHaveLength(1);
    expect(m.body.Totaux).toMatchObject({ Lignes: 90.65, Remise: 6.8 });
    const euros = await appel(
      'put',
      url,
      saisie({ Remise: 0, RemiseCalculee: 10.01 }),
    ).expect(200);
    expect(euros.body.Totaux.Remise).toBe(10.01);
    expect(euros.body.Type).toBe(380);
    const acompte = await appel('put', url, saisie({ Type: 386 })).expect(200);
    expect(acompte.body.Type).toBe(386);
    const vide = await appel(
      'put',
      url,
      saisie({ Lignes: [], Remise: 0 }),
    ).expect(200);
    expect(vide.body.Totaux.TTC).toBe(0);
    expect(await prisma.lignesFacture.count()).toBe(0);
  });

  it('refuse les saisies incorrectes', async () => {
    const id = await membre({ Nom: 'Martin' });
    const refuse = (corps: object, message?: string) =>
      appel('post', '/factures', { MembreUUID: id, ...saisie(corps) })
        .expect(400)
        .expect((r) => {
          if (message) expect(String(r.body.message)).toContain(message);
        });
    await refuse({ Lignes: [ligne({ Quantite: 0 })] }, 'au moins 1');
    await refuse({ Lignes: [ligne({ Quantite: 1.5 })] }, 'entier');
    await refuse({ Lignes: [ligne({ MontantHT: -1 })] }, 'négatif');
    await refuse({ Lignes: [ligne({ MontantHT: 1.001 })] }, '2 décimales');
    await refuse({ Lignes: [ligne({ TauxTVA: 101 })] });
    await refuse({ Lignes: [ligne({ Inconnu: 1 })] });
    await refuse({ Lignes: 'non' });
    await refuse({ Remise: 101 });
    await refuse({ Remise: 0, RemiseCalculee: 190.65 }, 'dépasse');
    await refuse({ Type: 381 }, 'Type');
    await refuse({ Type: undefined }, 'Type');
    await refuse({ Statut: 2 });
    await refuse({ MembreUUID: 'F'.repeat(32) }, 'introuvable');
    await refuse(
      {
        Lignes: Array.from({ length: 2 }, () =>
          ligne({ Quantite: 100_000, MontantHT: 9_999_999 }),
        ),
      },
      'trop grand',
    );
    expect(await prisma.factures.count()).toBe(0);
  });

  it('force la TVA à 0 si l’association est exonérée', async () => {
    const { body: reglages } = await appel('get', '/parametres/facturation');
    await appel('put', '/parametres/facturation', {
      ...reglages,
      ExonerationTVA: '293B',
    }).expect(200);
    const f = await creer(await membre({ Nom: 'Martin' }));
    expect(f.Totaux).toMatchObject({ HT: 176.34, TVA: 0, TTC: 176.34 });
    expect(f.Lignes.every((l: { TauxTVA: number }) => l.TauxTVA === 0)).toBe(
      true,
    );
  });

  it('cherche par client ou numéro et filtre les brouillons', async () => {
    await creer(await membre({ Nom: 'Éloi', Prenom: 'Marc' }));
    const club = await membre({ Entreprise: 'Club Voile' });
    const f = await creer(club);
    await prisma.factures.update({
      where: { PK_UUID: f.PK_UUID },
      data: { Statut: 2, IDFacture: '2026-00001' },
    });
    const noms = async (requete: string) =>
      (await appel('get', `/factures?${requete}`).expect(200)).body.map(
        (l: { NomClient: string }) => l.NomClient,
      );
    expect(await noms('recherche=eloi')).toEqual(['ÉLOI Marc']);
    expect(await noms('recherche=2026-0')).toEqual(['Club Voile']);
    expect(await noms('filtre=brouillons')).toEqual(['ÉLOI Marc']);
    expect(await noms('filtre=toutes')).toHaveLength(2);
    await appel('get', '/factures?filtre=x').expect(400);
  });

  it('refuse de modifier ou supprimer une facture émise ou avec de l’argent encaissé', async () => {
    const f = await creer(await membre({ Nom: 'Martin' }));
    const url = `/factures/${f.PK_UUID}`;
    const caisse = await prisma.caisse.create({
      data: { PK_UUID: 'C'.repeat(32), ReglementUUID: f.PK_UUID },
    });
    await appel('delete', url).expect(409);
    await prisma.caisse.delete({ where: { PK_UUID: caisse.PK_UUID } });
    await prisma.reglements.create({
      data: { PK_UUID: 'D'.repeat(32), FactureUUID: f.PK_UUID },
    });
    await appel('delete', url).expect(409);
    await prisma.reglements.deleteMany();
    await prisma.factures.updateMany({ data: { Statut: 2 } });
    await appel('put', url, saisie({ Lignes: [] })).expect(409);
    await appel('delete', url).expect(409);
    expect(await prisma.lignesFacture.count()).toBe(2);
    await prisma.factures.updateMany({ data: { Statut: 1 } });
    await appel('delete', url).expect(204);
    await appel('delete', url).expect(404);
    await appel('get', url).expect(404);
    expect(await prisma.lignesFacture.count()).toBe(0);
  });

  it('supprime les brouillons avec le membre, et refuse ensuite toute facture', async () => {
    const id = await membre({ Nom: 'Martin' });
    await creer(id);
    await appel('delete', `/membres/${id}`).expect(204);
    expect(await prisma.factures.count()).toBe(0);
    expect(await prisma.lignesFacture.count()).toBe(0);
    await appel('post', '/factures', {
      MembreUUID: id,
      ...saisie(),
    }).expect(400);
  });

  it('contrôle le SIREN du client et l’efface avec la fiche', async () => {
    const id = await membre({ Entreprise: 'Club', SIREN: '732 829 320' });
    expect((await appel('get', `/membres/${id}`)).body.SIREN).toBe('732829320');
    expect((await creer(id)).Client.SIREN).toBe('732829320');
    await appel('patch', `/membres/${id}`, { SIREN: '732829321' }).expect(400);
    await appel('patch', `/membres/${id}`, { SIREN: '1234' }).expect(400);
    await appel('patch', `/membres/${id}`, { SIREN: '' }).expect(200);
    await appel('patch', `/membres/${id}`, { SIREN: '732829320' }).expect(200);
    await appel('delete', `/membres/${id}`).expect(204);
    const fiche = await prisma.membres.findUniqueOrThrow({
      where: { PK_UUID: id },
    });
    expect(fiche.SIREN).toBe('');
  });

  describe('émission', () => {
    const TTC = 199.45;
    const emettre = (id: string, corps: object = {}) =>
      appel('post', `/factures/${id}/emission`, {
        TTC,
        SansEmail: false,
        ...corps,
      });
    const nbPdf = async () =>
      (await readdir(dossier, { recursive: true, withFileTypes: true })).filter(
        (e) => e.isFile(),
      ).length;
    const reglerAssociation = () =>
      appel('put', '/parametres/association', {
        Nom: 'Club Essai',
        Adresse1: '1 rue haute',
        Adresse2: '',
        CP: '68000',
        Ville: 'Colmar',
        Email: 'club@exemple.fr',
        SIRET: '73282932000074',
        APE: '',
      }).expect(200);
    const client = async (email = true) => {
      const id = await membre({ Nom: 'Martin', Prenom: 'Anne' });
      await appel('post', `/membres/${id}/adresses`, {
        Adresse1: '2 rue basse',
        Adresse2: '',
        CP: '67000',
        Ville: 'Strasbourg',
        Pays: 'France',
      }).expect(201);

      if (email) {
        await appel('post', `/membres/${id}/contacts`, {
          Nature: 'Mail perso',
          Coordonnee: 'anne@exemple.fr',
          Principal: true,
        }).expect(201);
      }

      return id;
    };

    it('signale ce qui manque, puis refuse d’émettre sans rien enregistrer', async () => {
      const avant = await nbPdf();
      const f = await creer(await membre({ Entreprise: 'Club' }));
      const { body } = await appel(
        'get',
        `/factures/${f.PK_UUID}/controle`,
      ).expect(200);
      expect(body.SansEmail).toBe(true);
      expect(body.Avertissements.join()).toContain('SIREN');
      const texte = body.Problemes.join('\n');
      expect(texte).toContain('SIRET');
      expect(texte).toContain('Adresse de facturation');
      const refus = await emettre(f.PK_UUID, { SansEmail: true }).expect(409);
      expect(refus.body.message).toContain('SIRET');
      expect(await prisma.documents.count()).toBe(0);
      expect((await prisma.factures.findFirstOrThrow()).Statut).toBe(0);
      expect(await nbPdf()).toBe(avant);
      // L'épreuve reste possible, sans XML
      const epreuve = await appel('get', `/factures/${f.PK_UUID}/pdf`)
        .buffer(true)
        .expect(200)
        .expect('Content-Type', 'application/pdf');
      expect(epreuve.body.toString('latin1')).toMatch(/^%PDF-/);
      expect(epreuve.body.toString('latin1')).not.toContain('factur-x');
    });

    it('émet une facture : numéro, PDF Factur-X, sceau ; elle est ensuite figée', async () => {
      await reglerAssociation();
      const id = await client();
      const f = await creer(id);
      await prisma.factures.updateMany({
        data: { DateEmission: new Date('2020-01-01') },
      });
      await emettre(f.PK_UUID, { TTC: 199.44 })
        .expect(409)
        .expect((r) => expect(r.body.message).toContain('a changé'));
      await emettre(f.PK_UUID, { SansEmail: 'oui' }).expect(400);
      const { body } = await emettre(f.PK_UUID).expect(200);
      const annee = new Date().getFullYear();
      expect(body).toMatchObject({
        IDFacture: `${annee}-00001`,
        Statut: 2,
        TTC,
      });
      expect(body.DateEmission).not.toBe('2020-01-01');
      const { Checksum } = await prisma.factures.findFirstOrThrow();
      expect(Checksum).toMatch(/^v1:[0-9a-f]{64}$/);
      const lire = () =>
        appel('get', `/factures/${f.PK_UUID}/pdf`).buffer(true).expect(200);
      const pdf = await lire();
      expect(pdf.headers['content-disposition']).toContain(`${annee}-00001`);
      expect(pdf.body.toString('latin1')).toContain('factur-x.xml');
      await emettre(f.PK_UUID).expect(409);
      await appel('get', `/factures/${f.PK_UUID}/controle`).expect(409);
      await appel('put', `/factures/${f.PK_UUID}`, saisie()).expect(409);
      await appel('delete', `/factures/${f.PK_UUID}`).expect(409);
      // Le client peut disparaître : la facture et son PDF restent, à l'identique
      await appel('delete', `/membres/${id}`).expect(204);
      expect((await lire()).body.equals(pdf.body)).toBe(true);
      const document = await prisma.documents.findFirstOrThrow();
      expect(document).toMatchObject({ Nom: `${annee}-00001`, RefTable: 16 });
      await http().get(`/factures/${f.PK_UUID}/pdf`).expect(401);
    });

    it('régime mixte : lignes taxées et exonérées sur une même facture', async () => {
      await reglerAssociation();
      const regime = async (ExonerationTVA: string) => {
        const { body } = await appel('get', '/parametres/facturation');
        await appel('put', '/parametres/facturation', {
          ...body,
          ExonerationTVA,
        }).expect(200);
      };
      const activite = (Code: string, TauxTVA: number, MotifTVA?: string) =>
        appel('post', '/activites', {
          Code,
          Description: Code,
          Tarif: 10,
          TauxTVA,
          MotifTVA,
          Prestation: true,
          Duree: 1,
        });
      await prisma.activites.deleteMany();
      await activite('Zero', 0).expect(201);
      await regime('mixte');
      await activite('Rien', 0).expect(400);
      await activite('Cours', 20, '261-7').expect((r) =>
        expect(r.body).toMatchObject({ TauxTVA: 0, MotifTVA: '261-7' }),
      );
      const id = await client();
      const Lignes = [
        ligne({ Quantite: 1, MontantHT: 100 }),
        ligne({ Quantite: 1, MontantHT: 50, MotifTVA: '261-7' }),
        ligne({ Quantite: 1, MontantHT: 50, TauxTVA: 0 }),
      ];
      const f = await creer(id, { Lignes, Remise: 0 });
      expect(f.Totaux).toMatchObject({ HT: 200, TVA: 20, TTC: 220 });
      expect(f.Lignes.map((l: { MotifTVA: string }) => l.MotifTVA)).toEqual([
        '',
        '261-7',
        '',
      ]);
      const aRevoir = async () =>
        (await appel('get', '/factures/tva-a-revoir').expect(200)).body;
      expect(await aRevoir()).toEqual({
        Activites: ['Zero'],
        Brouillons: 1,
        Devis: 0,
      });
      await emettre(f.PK_UUID, { TTC: 220 })
        .expect(409)
        .expect((r) => expect(r.body.message).toContain('Ligne 3'));
      Lignes[2].MotifTVA = '261-4';
      await appel(
        'put',
        `/factures/${f.PK_UUID}`,
        saisie({ Lignes, Remise: 0 }),
      ).expect(200);
      expect((await aRevoir()).Brouillons).toBe(0);
      // Régime changé sur un autre poste : brouillon à enregistrer de nouveau
      await regime('aucune');
      await emettre(f.PK_UUID, { TTC: 220 })
        .expect(409)
        .expect((r) => expect(r.body.message).toContain('régime de TVA'));
      await regime('mixte');
      await prisma.membres.updateMany({ data: { EstUnProspect: true } });
      const controle = await appel('get', `/factures/${f.PK_UUID}/controle`);
      expect(controle.body.Problemes).toEqual([]);
      expect(controle.body.Avertissements.join()).toContain("n'est pas membre");
      const emise = await emettre(f.PK_UUID, { TTC: 220 }).expect(200);
      // Émise : un changement de régime ne la touche pas
      await regime('293B');
      const relue = await appel('get', `/factures/${f.PK_UUID}`).expect(200);
      expect(relue.body).toEqual(emise.body);
      await prisma.activites.deleteMany();
    });

    it('demande un accord pour un client sans e-mail', async () => {
      await reglerAssociation();
      const f = await creer(await client(false));
      const refus = await emettre(f.PK_UUID).expect(409);
      expect(refus.body.message).toContain('e-mail');
      await emettre(f.PK_UUID, { SansEmail: true }).expect(200);
    });

    it('émet plusieurs factures en même temps sans doublon ni trou', async () => {
      await reglerAssociation();
      const id = await client();
      const ids: string[] = [];
      for (let i = 0; i < 6; i++) ids.push((await creer(id)).PK_UUID);
      const reponses = await Promise.all(
        [...ids, ids[0]].map((f) => emettre(f)),
      );
      expect(reponses.map((r) => r.status).sort((a, b) => a - b)).toEqual([
        200, 200, 200, 200, 200, 200, 409,
      ]);
      const factures = await prisma.factures.findMany({
        orderBy: { IDFacture: 'asc' },
      });
      expect(factures.map((f) => f.IDFacture.slice(5))).toEqual([
        '00001',
        '00002',
        '00003',
        '00004',
        '00005',
        '00006',
      ]);
      expect(new Set(factures.map((f) => f.Checksum)).size).toBe(6);
      expect(await prisma.documents.count()).toBe(6);
    });

    it('n’attribue aucun numéro et ne laisse aucun fichier si la base échoue', async () => {
      await reglerAssociation();
      const id = await client();
      const f = await creer(id);
      const avant = await nbPdf();
      await prisma.$executeRawUnsafe(
        `ALTER TABLE "Factures" ADD CONSTRAINT essai CHECK ("Checksum" = '') NOT VALID`,
      );

      try {
        await emettre(f.PK_UUID).expect(500);
      } finally {
        await prisma.$executeRawUnsafe(
          'ALTER TABLE "Factures" DROP CONSTRAINT essai',
        );
      }

      expect(await nbPdf()).toBe(avant);
      expect(await prisma.documents.count()).toBe(0);
      expect(await prisma.factures.findFirstOrThrow()).toMatchObject({
        Statut: 0,
        IDFacture: 'Brouillon - MARTIN Anne',
      });
      // Le numéro n'est pas perdu
      const { body } = await emettre(f.PK_UUID).expect(200);
      expect(body.IDFacture).toMatch(/-00001$/);
    });

    it('refuse si la dernière facture est datée du futur', async () => {
      await reglerAssociation();
      const id = await client();
      const f = await creer(id);
      await prisma.factures.create({
        data: {
          PK_UUID: 'E'.repeat(32),
          IDFacture: '2999-00001',
          Statut: 2,
          DateEmission: new Date('2999-01-01'),
        },
      });
      const refus = await emettre(f.PK_UUID).expect(409);
      expect(refus.body.message).toContain('date du serveur');
    });

    describe('règlements', () => {
      const jour = () => {
        const d = new Date();
        return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
          .map((n) => String(n).padStart(2, '0'))
          .join('-');
      };
      const paiement = (Montant: number, corps: object = {}) => ({
        Montant,
        DateEmission: jour(),
        TypePaiement: 'Virement',
        NumeroCheque: '',
        Banque: '',
        CodeImputation: '',
        CotisationSociale: false,
        ...corps,
      });
      const regler = (id: string, montant: number, corps: object = {}) =>
        appel('post', `/factures/${id}/reglements`, paiement(montant, corps));
      const emise = async () => {
        await reglerAssociation();
        const membreId = await client();
        const id = (await creer(membreId)).PK_UUID as string;
        await emettre(id).expect(200);
        return { id, membreId };
      };
      const sommeCaisse = async () => {
        const { _sum } = await prisma.caisse.aggregate({
          _sum: { MontantTTC: true, MontantTVA: true, MontantHT: true },
        });
        return [_sum.MontantHT, _sum.MontantTVA, _sum.MontantTTC].map((d) =>
          (d?.toNumber() ?? 0).toFixed(2),
        );
      };

      it('passe de « émise » à « payée », avec la caisse et sa TVA', async () => {
        const { id, membreId } = await emise();
        const impayees = async () =>
          (await appel('get', '/factures?filtre=impayees').expect(200)).body;
        // Nombre affiché sur l'onglet Factures de la fiche : factures restant à payer
        const aPayer = async () =>
          (await appel('get', `/membres/${membreId}`).expect(200)).body
            .NbFacturesAPayer as number;
        expect(await impayees()).toMatchObject([{ Reste: TTC, Statut: 2 }]);
        expect(await aPayer()).toBe(1);
        const un = await regler(id, 50, {
          TypePaiement: 'Chèque',
          NumeroCheque: ' 123 ',
          Banque: 'Banque A',
          CodeImputation: '706',
          CotisationSociale: true,
        }).expect(201);
        expect(un.body).toMatchObject({ Statut: 3, Reste: 149.45, TTC });
        expect(un.body.Reglements).toMatchObject([
          {
            Acompte: false,
            Montant: 50,
            NumeroCheque: '123',
            Banque: 'Banque A',
            Fige: false,
          },
        ]);
        const [mouvement] = await prisma.caisse.findMany();
        expect(mouvement).toMatchObject({
          ReglementUUID: un.body.Reglements[0].PK_UUID,
          Recette: true,
          CodeImputation: '706',
          CotisationSociale: true,
          Description: `${un.body.IDFacture} - Chèque 123`,
        });
        await regler(id, 149.46)
          .expect(400)
          .expect((r) => expect(r.body.message).toContain('149,45'));
        expect(await impayees()).toHaveLength(1);
        expect(await aPayer()).toBe(1);
        const deux = await regler(id, 149.45).expect(201);
        expect(deux.body).toMatchObject({ Statut: 4, Reste: 0 });
        expect(await sommeCaisse()).toEqual(['176.34', '23.11', '199.45']);
        expect(await impayees()).toHaveLength(0);
        expect(await aPayer()).toBe(0);
        await regler(id, 1).expect(409);
        const codes = await appel('get', '/factures/imputations').expect(200);
        expect(codes.body).toEqual(['706']);
        await http().get('/factures/imputations').expect(401);
        await http().post(`/factures/${id}/reglements`).expect(401);
      });

      it('refuse les saisies incorrectes', async () => {
        const { id } = await emise();
        await regler(id, 0).expect(400);
        await regler(id, -1).expect(400);
        await regler(id, 1.001).expect(400);
        await regler(id, 1, { DateEmission: '2999-01-01' }).expect(400);
        await regler(id, 1, { DateEmission: '2026-02-30' }).expect(400);
        await regler(id, 1, { TypePaiement: 'Troc' }).expect(400);
        await regler('F'.repeat(32), 1).expect(404);
        expect(await prisma.caisse.count()).toBe(0);
      });

      it('n’accepte jamais plus que le reste, même en même temps', async () => {
        const { id } = await emise();
        const reponses = await Promise.all(
          Array.from({ length: 5 }, () => regler(id, 60)),
        );
        expect(reponses.filter((r) => r.status === 201)).toHaveLength(3);
        expect((await sommeCaisse())[2]).toBe('180.00');
        expect(await prisma.reglements.count()).toBe(3);
      });

      it('corrige ou retire un règlement avec une trace, sauf s’il est vérifié', async () => {
        const { id } = await emise();
        const { body } = await regler(id, TTC).expect(201);
        const url = `/factures/${id}/reglements/${body.Reglements[0].PK_UUID}`;
        const { Checksum } = await prisma.factures.findFirstOrThrow();
        await appel('put', url, paiement(100)).expect(400);
        await appel('put', url, { ...paiement(100), Motif: ' ' }).expect(400);
        await appel('put', url, { ...paiement(200), Motif: 'x' }).expect(400);
        await appel('put', url, { ...paiement(TTC), Motif: 'x' }).expect(400);
        const corrige = await appel('put', url, {
          ...paiement(100),
          Motif: 'Erreur de montant',
        }).expect(200);
        expect(corrige.body).toMatchObject({
          Statut: 3,
          Reste: 99.45,
          Corrections: [
            {
              Par: 'JD',
              Motif: 'Erreur de montant',
              Date: jour(),
              Avant: { Montant: TTC },
              Apres: { Montant: 100 },
            },
          ],
        });
        expect((await sommeCaisse())[2]).toBe('100.00');
        await prisma.caisse.updateMany({ data: { Verifie: true } });
        await appel('put', url, { ...paiement(50), Motif: 'x' }).expect(409);
        await appel('post', `${url}/retrait`, { Motif: 'x' }).expect(409);
        await prisma.caisse.updateMany({ data: { Verifie: false } });
        await appel('post', `${url}/retrait`, {}).expect(400);
        const retire = await appel('post', `${url}/retrait`, {
          Motif: 'Mauvaise facture',
        }).expect(200);
        expect(retire.body).toMatchObject({
          Statut: 2,
          Reste: TTC,
          Reglements: [],
        });
        expect(retire.body.Corrections).toHaveLength(2);
        expect(await prisma.caisse.count()).toBe(0);
        await appel('post', `${url}/retrait`, { Motif: 'x' }).expect(404);
        // Le sceau de la facture ne dépend pas des règlements
        expect((await prisma.factures.findFirstOrThrow()).Checksum).toBe(
          Checksum,
        );
      });

      it('acompte : saisi sur le brouillon, imprimé puis figé à l’émission', async () => {
        await reglerAssociation();
        const membreId = await client();
        const id = (await creer(membreId)).PK_UUID as string;
        await regler(id, 199.46).expect(400);
        const f = await regler(id, 60, { TypePaiement: 'Espèce' }).expect(201);
        expect(f.body).toMatchObject({ Statut: 0, Acompte: 60, Reste: 139.45 });
        const [acompte] = f.body.Reglements;
        expect(acompte).toMatchObject({ Acompte: true, Fige: false });
        const url = `/factures/${id}/reglements/${acompte.PK_UUID}`;
        const corrige = await appel('put', url, {
          ...paiement(50),
          Motif: 'Erreur',
        }).expect(200);
        expect(corrige.body.Acompte).toBe(50);
        const [avant] = await prisma.caisse.findMany();
        expect(avant.Description).not.toMatch(/martin/i);
        // De l'argent est en caisse : ni le brouillon ni le client ne se suppriment
        await appel('delete', `/factures/${id}`).expect(409);
        await appel('delete', `/membres/${membreId}`).expect(409);
        const { body } = await emettre(id).expect(200);
        expect(body).toMatchObject({ Statut: 2, Acompte: 50, Reste: 149.45 });
        expect(body.Reglements).toMatchObject([{ Fige: true }]);
        const [apres] = await prisma.caisse.findMany();
        expect(apres.Description).toBe(
          `Acompte facture ${body.IDFacture} - Virement`,
        );
        await appel('put', url, { ...paiement(10), Motif: 'x' }).expect(409);
        await regler(id, 149.45).expect(201);
        expect(await sommeCaisse()).toEqual(['176.34', '23.11', '199.45']);
      });

      it('acompte égal au total : facture payée dès l’émission', async () => {
        await reglerAssociation();
        const id = (await creer(await client())).PK_UUID as string;
        await regler(id, TTC).expect(201);
        const { body } = await emettre(id).expect(200);
        expect(body).toMatchObject({ Statut: 4, Reste: 0 });
      });

      it('reçu : seulement si tout est payé, gardé, annulé par une correction', async () => {
        const { id, membreId } = await emise();
        const url = `/factures/${id}/recu`;
        await regler(id, 100).expect(201);
        await appel('post', url).expect(409);
        await appel('get', url).expect(404);
        const { body } = await regler(id, 99.45).expect(201);
        const [a, b] = await Promise.all([
          appel('post', url),
          appel('post', url),
        ]);
        expect([a.status, b.status]).toEqual([200, 200]);
        expect(a.body.QuittanceNumero).toBe(1);
        const lire = () => appel('get', url).buffer(true).expect(200);
        const pdf = await lire();
        expect(pdf.body.toString('latin1')).toMatch(/^%PDF-/);
        // Le PDF de la facture reste celui de la facture
        const facture = await appel('get', `/factures/${id}/pdf`).buffer(true);
        expect(facture.body.toString('latin1')).toContain('factur-x.xml');
        const corrige = await appel(
          'put',
          `/factures/${id}/reglements/${body.Reglements[0].PK_UUID}`,
          {
            ...paiement(body.Reglements[0].Montant, { TypePaiement: 'CB' }),
            Motif: 'Nature',
          },
        ).expect(200);
        expect(corrige.body).toMatchObject({ Statut: 4, QuittanceNumero: 0 });
        await appel('get', url).expect(404);
        const nouveau = await appel('post', url).expect(200);
        expect(nouveau.body.QuittanceNumero).toBe(2);
        expect(await prisma.documents.count({ where: { RefTable: 17 } })).toBe(
          2,
        );
        // Client supprimé : le reçu enregistré reste lisible
        await appel('delete', `/membres/${membreId}`).expect(204);
        await lire();
      });

      it('membre : un reçu ne remplace pas le PDF de sa facture', async () => {
        const { id, membreId } = await emise();
        await regler(id, TTC).expect(201);
        await appel('post', `/factures/${id}/recu`).expect(200);
        await prisma.documents.deleteMany({ where: { RefTable: 16 } });
        await appel('delete', `/membres/${membreId}`).expect(409);
      });

      describe("factures d'acompte déduites (S4)", () => {
        const acompteEmis = async (membreId: string) => {
          const id = (
            await creer(membreId, {
              Type: 386,
              Lignes: [ligne({ Quantite: 1, MontantHT: 50 })],
              Remise: 0,
            })
          ).PK_UUID as string;
          await emettre(id, { TTC: 60 }).expect(200);
          return id;
        };
        const deduire = (id: string, Factures: string[]) =>
          appel('put', `/factures/${id}/acomptes-deduits`, { Factures });
        const annuler = (id: string, ARembourser = 0) =>
          appel('post', `/factures/${id}/avoir`, {
            Motif: 'Erreur',
            ARembourser,
            SansEmail: false,
          });

        it('déduit une facture d’acompte, émet la finale, la règle, puis libère l’acompte à l’annulation', async () => {
          await reglerAssociation();
          const membreId = await client();
          const acompte = await acompteEmis(membreId);
          const autre = await acompteEmis(await client());
          const finale = (await creer(membreId)).PK_UUID as string;

          const { body: liste } = await appel(
            'get',
            `/factures/${finale}/acomptes-deductibles`,
          ).expect(200);
          expect(liste).toEqual([
            expect.objectContaining({
              PK_UUID: acompte,
              TTC: 60,
              TVA: 10,
              Reste: 60,
              Choisie: false,
            }),
          ]);
          await deduire(finale, [autre]).expect(409);
          await deduire(finale, ['X']).expect(400);
          const { body: fiche } = await deduire(finale, [acompte]).expect(200);
          expect(fiche).toMatchObject({ Deduit: 60, TTC, Reste: 139.45 });
          expect(fiche.AcomptesDeduits).toMatchObject([
            { PK_UUID: acompte, Choisie: true },
          ]);
          // Ni facture d'acompte qui déduit, ni annulation de l'acompte tant qu'il est déduit
          await appel('put', `/factures/${finale}`, saisie({ Type: 386 }))
            .expect(409)
            .expect((r) => expect(r.body.message).toContain('retirer'));
          await deduire(acompte, []).expect(409); // émise : plus un brouillon
          await annuler(acompte)
            .expect(409)
            .expect((r) => expect(r.body.message).toContain('brouillon'));
          const controle = await appel(
            'get',
            `/factures/${finale}/controle`,
          ).expect(200);
          expect(controle.body.Problemes).toEqual([]);

          const { body: emise } = await emettre(finale).expect(200);
          expect(emise).toMatchObject({ Statut: 2, TTC, Reste: 139.45 });
          const lue = (await appel('get', `/factures/${acompte}`)).body;
          expect(lue.DeduiteDans).toMatchObject({
            PK_UUID: finale,
            IDFacture: emise.IDFacture,
          });
          await annuler(acompte)
            .expect(409)
            .expect((r) => expect(r.body.message).toContain(emise.IDFacture));

          // Le règlement solde la finale ; sa TVA en caisse ne reprend pas celle de l'acompte
          const reglee = await regler(finale, 139.45).expect(201);
          expect(reglee.body).toMatchObject({ Statut: 4, Reste: 0 });
          const mouvement = await prisma.caisse.findFirstOrThrow({
            where: { ReglementUUID: reglee.body.Reglements[0].PK_UUID },
          });
          expect(mouvement.MontantTVA.toNumber()).toBeCloseTo(
            emise.Totaux.TVA - 10,
            2,
          );
          await appel('post', `/factures/${finale}/recu`).expect(200);
          expect(
            (await appel('get', '/factures?filtre=impayees')).body.map(
              (f: { PK_UUID: string }) => f.PK_UUID,
            ),
          ).not.toContain(finale);

          // Finale annulée : l'acompte se déduit de nouveau, « Refaire » le reprend d'office
          await annuler(finale, 139.45).expect(201);
          const refaite = (
            await appel('post', `/factures/${finale}/refaire`).expect(201)
          ).body;
          expect(refaite.AcomptesDeduits).toMatchObject([{ PK_UUID: acompte }]);
          // Le lien passe au nouveau brouillon ; la finale annulée garde la déduction dans son PDF scellé
          expect(
            (await appel('get', `/factures/${finale}`)).body.AcomptesDeduits,
          ).toEqual([]);
          // Brouillon supprimé : l'acompte redevient libre
          await appel('delete', `/factures/${refaite.PK_UUID}`).expect(204);
          expect(
            (
              await prisma.factures.findUniqueOrThrow({
                where: { PK_UUID: acompte },
              })
            ).DeduiteDansUUID,
          ).toBeNull();
          const nouvelle = (await creer(membreId)).PK_UUID as string;
          await deduire(nouvelle, [acompte]).expect(200);
          await annuler(acompte).expect(409);
          await deduire(nouvelle, []).expect(200);
          expect(
            (
              await prisma.factures.findUniqueOrThrow({
                where: { PK_UUID: acompte },
              })
            ).DeduiteDansUUID,
          ).toBeNull();
          await annuler(acompte).expect(201);
          expect(
            (await appel('get', `/factures/${nouvelle}/acomptes-deductibles`))
              .body,
          ).toEqual([]);
          // Liens déplacés : aucun sceau touché (le PDF scellé porte la déduction)
          const sceaux = (await appel('get', '/factures/sceaux').expect(200))
            .body;
          expect(sceaux.Anomalies).toEqual([]);
        });

        it('refuse d’émettre si la déduction dépasse le total', async () => {
          await reglerAssociation();
          const membreId = await client();
          const acomptes = [
            await acompteEmis(membreId),
            await acompteEmis(membreId),
            await acompteEmis(membreId),
            await acompteEmis(membreId),
          ];
          const finale = (await creer(membreId)).PK_UUID as string;
          await deduire(finale, acomptes).expect(200);
          await emettre(finale)
            .expect(409)
            .expect((r) =>
              expect(r.body.message).toContain('dépassent le total TTC'),
            );
        });
      });

      describe('avoirs', () => {
        const annuler = (id: string, corps: object = {}) =>
          appel('post', `/factures/${id}/avoir`, {
            Motif: 'Erreur de client',
            ARembourser: 0,
            SansEmail: false,
            ...corps,
          });
        const texte = (r: { body: { message: string } }) => r.body.message;

        it('annule une facture non payée par un avoir numéroté et scellé', async () => {
          const { id, membreId } = await emise();
          const origine = (await appel('get', `/factures/${id}`)).body;
          const avant = await prisma.factures.findFirstOrThrow();
          const controle = await appel(
            'get',
            `/factures/${id}/avoir/controle`,
          ).expect(200);
          expect(controle.body).toEqual({
            Problemes: [],
            SansEmail: false,
            ARembourser: 0,
          });
          await annuler(id, { Motif: ' ' }).expect(400);
          // Le régime de TVA a changé : l'avoir reprend la TVA de la facture
          const { body: reglages } = await appel(
            'get',
            '/parametres/facturation',
          );
          await appel('put', '/parametres/facturation', {
            ...reglages,
            ExonerationTVA: '261',
          }).expect(200);
          const { body: avoir } = await annuler(id).expect(201);
          expect(avoir).toMatchObject({
            Type: 381,
            Statut: 4,
            HT: origine.HT,
            TVA: origine.TVA,
            TTC,
            Reste: 0,
            Origine: { PK_UUID: id, IDFacture: origine.IDFacture },
          });
          expect(avoir.IDFacture).toMatch(/-00002$/);
          expect(avoir.Remarque).toContain(
            `Annulation de la facture ${origine.IDFacture} du `,
          );
          expect(avoir.Remarque).toContain('Erreur de client');
          expect(avoir.Lignes).toHaveLength(2);
          const pdf = await appel('get', `/factures/${avoir.PK_UUID}/pdf`)
            .buffer(true)
            .expect(200);
          expect(pdf.headers['content-disposition']).toContain('Avoir');
          expect(pdf.body.toString('latin1')).toContain('factur-x.xml');
          const annulee = (await appel('get', `/factures/${id}`)).body;
          expect(annulee).toMatchObject({
            Statut: 5,
            Reste: 0,
            Avoir: { PK_UUID: avoir.PK_UUID, IDFacture: avoir.IDFacture },
          });
          // Ni le contenu ni le sceau de la facture ne changent
          const apres = await prisma.factures.findUniqueOrThrow({
            where: { PK_UUID: id },
          });
          expect({ ...apres, Statut: 2 }).toEqual(avant);
          await annuler(id)
            .expect(409)
            .expect((r) => expect(texte(r)).toContain('déjà annulée'));
          await annuler(avoir.PK_UUID).expect(409);
          await regler(id, 1).expect(409);
          await regler(avoir.PK_UUID, 1).expect(409);
          await appel('post', `/factures/${avoir.PK_UUID}/recu`).expect(409);
          const liste = async (filtre: string) =>
            (await appel('get', `/factures?filtre=${filtre}`)).body.length;
          expect([await liste('avoirs'), await liste('impayees')]).toEqual([
            1, 0,
          ]);
          // Tout a son PDF : le client peut être supprimé
          await appel('delete', `/membres/${membreId}`).expect(204);
        });

        it('facture payée : la somme versée se rembourse sur l’avoir', async () => {
          await reglerAssociation();
          const id = (await creer(await client())).PK_UUID as string;
          await regler(id, 50).expect(201);
          await emettre(id).expect(200);
          await regler(id, 70).expect(201);
          await annuler(id)
            .expect(409)
            .expect((r) => expect(texte(r)).toContain('règlements ont changé'));
          expect(await prisma.factures.count()).toBe(1);
          const { body: avoir } = await annuler(id, {
            ARembourser: 120,
          }).expect(201);
          expect(avoir).toMatchObject({ Statut: 2, Reste: 120 });
          const annulee = (await appel('get', `/factures/${id}`)).body;
          expect(
            annulee.Reglements.every((r: { Fige: boolean }) => r.Fige),
          ).toBe(true);
          await appel(
            'post',
            `/factures/${id}/reglements/${annulee.Reglements[1].PK_UUID}/retrait`,
            { Motif: 'x' },
          ).expect(409);
          await regler(avoir.PK_UUID, 120.01)
            .expect(400)
            .expect((r) => expect(texte(r)).toContain('rembourser'));
          const un = await regler(avoir.PK_UUID, 100).expect(201);
          expect(un.body).toMatchObject({ Statut: 3, Reste: 20 });
          expect(un.body.Reglements[0].Montant).toBe(100);
          const corrige = await appel(
            'put',
            `/factures/${avoir.PK_UUID}/reglements/${un.body.Reglements[0].PK_UUID}`,
            { ...paiement(90), Motif: 'Erreur' },
          ).expect(200);
          expect(corrige.body.Reste).toBe(30);
          const fin = await regler(avoir.PK_UUID, 30).expect(201);
          expect(fin.body).toMatchObject({ Statut: 4, Reste: 0 });
          // La caisse revient à zéro, TVA comprise
          expect(await sommeCaisse()).toEqual(['0.00', '0.00', '0.00']);
          const mouvement = await prisma.caisse.findFirstOrThrow({
            where: { MontantTTC: -90 },
          });
          expect(mouvement).toMatchObject({
            Recette: true,
            Description: `Remboursement, avoir ${avoir.IDFacture} - Virement`,
          });
        });

        it('refuse un brouillon, un client supprimé, et deux annulations à la fois', async () => {
          const { id, membreId } = await emise();
          const brouillon = (await creer(membreId)).PK_UUID as string;
          await annuler(brouillon).expect(409);
          await appel('get', `/factures/${brouillon}/avoir/controle`).expect(
            409,
          );
          await appel('post', `/factures/${id}/refaire`).expect(409);
          const reponses = await Promise.all([annuler(id), annuler(id)]);
          expect(reponses.map((r) => r.status).sort((a, b) => a - b)).toEqual([
            201, 409,
          ]);
          expect(await prisma.factures.count({ where: { Type: 381 } })).toBe(1);
          // La facture refaite repart en brouillon, au même contenu
          const { body } = await appel(
            'post',
            `/factures/${id}/refaire`,
          ).expect(201);
          expect(body).toMatchObject({
            Statut: 0,
            Type: 380,
            TTC,
            Acompte: 0,
            Origine: null,
            Reglements: [],
          });
          const autre = await emettre(brouillon).expect(200);
          await appel('delete', `/membres/${membreId}`).expect(204);
          await annuler(autre.body.PK_UUID)
            .expect(409)
            .expect((r) => expect(texte(r)).toContain('client a été supprimé'));
          await http().post(`/factures/${id}/avoir`).expect(401);
        });
      });
    });
  });
});
