import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configurerApplication } from '../src/configurer-application';
import { PrismaService } from '../src/prisma/prisma.service';
import { nouvelUuid } from '../src/utilisateurs/utilisateurs.regles';
import { unzipSync } from 'fflate';

// Ces tests VIDENT des tables : base dédiée obligatoire, dont le nom finit par _test
const url = process.env.DATABASE_URL_TEST ?? '';

if (!url || !new URL(url).pathname.endsWith('_test')) {
  throw new Error(
    'DATABASE_URL_TEST doit désigner une base dont le nom finit par _test',
  );
}

interface Personne {
  PK_UUID: string;
  MembreUUID: string | null;
  Civilite: string;
  Nom: string;
  Prenom: string;
  Fonction: string;
  Libelle: string;
  MembreSupprime: boolean;
  Declaration: Record<string, string> | null;
}

interface Fiche {
  PK_UUID: string;
  DateDebut: string | null;
  DateFin: string | null;
  DateAG: string | null;
  Description: string;
  EnCours: boolean;
  NbPersonnes: number;
  Chevauchements: string[];
  DateDeclaration: string | null;
  DateRecepisse: string | null;
  EtatDeclaration: string;
  Echeance: string | null;
  Personnes: Personne[];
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

describe('Bureau (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let cookie: string;
  let dossier: string;

  const http = () => request(app.getHttpServer());
  const agir = (
    methode: 'get' | 'post' | 'put' | 'delete',
    chemin = '',
    corps?: object,
  ) => http()[methode](`/bureau${chemin}`).set('Cookie', cookie).send(corps);

  const jour = (decalage: number) => {
    const d = new Date();
    d.setDate(d.getDate() + decalage);
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
      .map((n) => String(n).padStart(2, '0'))
      .join('-');
  };

  const membre = async (
    Nom: string,
    Prenom: string,
    Civilite: boolean,
    Entreprise = '',
  ) => {
    const PK_UUID = nouvelUuid();
    await prisma.membres.create({
      data: { PK_UUID, Nom, Prenom, Civilite, Entreprise, Actif: true },
    });
    return PK_UUID;
  };

  const mandat = async (corps: object): Promise<Fiche> =>
    (await agir('post', '', corps).expect(201)).body as Fiche;

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    dossier = await mkdtemp(join(tmpdir(), 'bureau-'));
    process.env.DOSSIER_FICHIERS = dossier;
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    configurerApplication(app);
    await app.init();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.xSessions.deleteMany();
    await prisma.xTentatives.deleteMany();
    await prisma.xUtilisateurs.deleteMany();
    await prisma.cA_Membres.deleteMany();
    await prisma.cA.deleteMany();
    await prisma.documents.deleteMany();
    // Laissés par d'autres fichiers de tests selon l'ordre de passage : retirés avant les membres
    await prisma.destinataires.deleteMany();
    await prisma.messages.deleteMany();
    await prisma.contacts.deleteMany();
    await prisma.adresses.deleteMany();
    await prisma.membres.updateMany({
      data: { Regroupement: null, Famille: null },
    });
    await prisma.membres.deleteMany();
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

  afterAll(async () => {
    await app?.close();
    if (dossier) await rm(dossier, { recursive: true });
  });

  it('exige une connexion', () => http().get('/bureau').expect(401));

  it('contrôle les dates et signale le mandat en cours', async () => {
    await agir('post', '', {
      DateDebut: '2026-06-01',
      DateFin: '2026-05-31',
    }).expect(400);
    await agir('post', '', { DateDebut: '2026-02-30' }).expect(400);

    // Fin future permise
    const fiche = await mandat({
      DateDebut: jour(-10),
      DateFin: jour(700),
      DateAG: jour(-10),
      Description: '  Bureau élu  ',
    });
    expect(fiche).toMatchObject({
      DateFin: jour(700),
      Description: 'Bureau élu',
      EnCours: true,
      NbPersonnes: 0,
      Chevauchements: [],
      Personnes: [],
    });

    const ancien = await mandat({
      DateDebut: '2020-01-01',
      DateFin: '2021-12-31',
    });
    expect(ancien.EnCours).toBe(false);

    // Liste : du plus récent au plus ancien
    const liste = (await agir('get').expect(200)).body as Fiche[];
    expect(liste.map((m) => m.PK_UUID)).toEqual([
      fiche.PK_UUID,
      ancien.PK_UUID,
    ]);

    // Chevauchement signalé sans blocage
    const autre = await mandat({ DateDebut: jour(-5) });
    expect(autre.Chevauchements).toEqual([fiche.PK_UUID]);

    await agir('put', `/${ancien.PK_UUID}`, {
      DateDebut: '2020-01-01',
      DateFin: '2019-12-31',
    }).expect(400);
    await agir('get', `/${nouvelUuid()}`).expect(404);
  });

  it('gère les personnes : fonction, ordre, doublon, entreprise', async () => {
    const { PK_UUID: id } = await mandat({ DateDebut: '2025-01-01' });
    const marie = await membre('MARTIN', 'Marie', false);
    const paul = await membre('DURAND', 'Paul', true);
    const societe = await membre('', '', true, 'ACME');

    const candidats = (await agir('get', `/${id}/candidats`).expect(200))
      .body as { PK_UUID: string }[];
    expect(candidats.map((c) => c.PK_UUID).sort()).toEqual(
      [marie, paul].sort(),
    );

    await agir('post', `/${id}/personnes`, {
      MembreUUID: paul,
      Fonction: 'trésorier',
    }).expect(201);
    let fiche = (
      await agir('post', `/${id}/personnes`, {
        MembreUUID: marie,
        Fonction: ' présidente ',
      }).expect(201)
    ).body as Fiche;

    expect(fiche.Personnes).toMatchObject([
      {
        MembreUUID: marie,
        Civilite: 'Madame',
        Nom: 'MARTIN',
        Fonction: 'Président',
        Libelle: 'Présidente',
        MembreSupprime: false,
      },
      { MembreUUID: paul, Fonction: 'Trésorier', Libelle: 'Trésorier' },
    ]);
    expect(fiche.NbPersonnes).toBe(2);

    await agir('post', `/${id}/personnes`, {
      MembreUUID: marie,
      Fonction: 'Secrétaire',
    }).expect(409);
    await agir('post', `/${id}/personnes`, {
      MembreUUID: societe,
      Fonction: 'Secrétaire',
    }).expect(400);
    await agir('post', `/${id}/personnes`, {
      MembreUUID: paul,
      Fonction: '',
    }).expect(400);

    expect(
      ((await agir('get', `/${id}/candidats`).expect(200)).body as unknown[])
        .length,
    ).toBe(0);

    // Fonction libre : l'orthographe déjà utilisée est reprise
    const paulLigne = fiche.Personnes[1].PK_UUID;
    await agir('put', `/${id}/personnes/${paulLigne}`, {
      Fonction: 'Chargé de communication',
    }).expect(200);
    fiche = (
      await agir('put', `/${id}/personnes/${paulLigne}`, {
        Fonction: 'CHARGE DE COMMUNICATION',
      }).expect(200)
    ).body as Fiche;
    expect(fiche.Personnes[1].Fonction).toBe('Chargé de communication');

    const fonctions = (await agir('get', '/fonctions').expect(200))
      .body as string[];
    expect(fonctions[0]).toBe('Président');
    expect(fonctions.at(-1)).toBe('Chargé de communication');

    fiche = (await agir('delete', `/${id}/personnes/${paulLigne}`).expect(200))
      .body as Fiche;
    expect(fiche.Personnes.map((p) => p.MembreUUID)).toEqual([marie]);
    await agir('delete', `/${id}/personnes/${paulLigne}`).expect(404);
  });

  it('suit le nom de la fiche membre et garde la copie à sa suppression', async () => {
    const { PK_UUID: id } = await mandat({ DateDebut: '2025-01-01' });
    const marie = await membre('MARTIN', 'Marie', false);
    await agir('post', `/${id}/personnes`, {
      MembreUUID: marie,
      Fonction: 'Secrétaire',
    }).expect(201);

    await prisma.membres.update({
      where: { PK_UUID: marie },
      data: { Nom: 'LEROY' },
    });
    let fiche = (await agir('get', `/${id}`).expect(200)).body as Fiche;
    expect(fiche.Personnes[0].Nom).toBe('LEROY');

    await http().delete(`/membres/${marie}`).set('Cookie', cookie).expect(204);
    fiche = (await agir('get', `/${id}`).expect(200)).body as Fiche;
    expect(fiche.Personnes[0]).toMatchObject({
      Civilite: 'Madame',
      Nom: 'LEROY',
      Prenom: 'Marie',
      MembreSupprime: true,
    });
  });

  it('crée un nouveau mandat depuis le plus récent', async () => {
    await agir('post', '/nouveau', {
      DateAG: '2026-01-01',
      ClorePrecedent: true,
    }).expect(409);

    await mandat({ DateDebut: '2018-01-01', DateFin: '2019-12-31' });
    const recent = await mandat({
      DateDebut: '2024-01-01',
      DateAG: '2025-12-06',
      Description: 'Bureau 2024',
    });
    const marie = await membre('MARTIN', 'Marie', false);
    await agir('post', `/${recent.PK_UUID}/personnes`, {
      MembreUUID: marie,
      Fonction: 'Président',
    }).expect(201);

    await agir('post', '/nouveau', {
      DateAG: '2024-01-01',
      ClorePrecedent: true,
    }).expect(400);

    // Sans clôture : chevauchement signalé
    const sansCloture = (
      await agir('post', '/nouveau', {
        DateAG: '2025-12-06',
        ClorePrecedent: false,
      }).expect(201)
    ).body as Fiche;
    expect(sansCloture.Chevauchements).toContain(recent.PK_UUID);
    await agir('delete', `/${sansCloture.PK_UUID}`).expect(204);

    const nouveau = (
      await agir('post', '/nouveau', {
        DateAG: '2025-12-06',
        ClorePrecedent: true,
      }).expect(201)
    ).body as Fiche;
    // Début et date d'AG : le jour de l'AG qui élit le nouveau bureau
    expect(nouveau).toMatchObject({
      DateDebut: '2025-12-06',
      DateFin: null,
      DateAG: '2025-12-06',
      Description: 'Bureau 2024',
      Chevauchements: [],
    });
    expect(nouveau.Personnes).toMatchObject([
      { MembreUUID: marie, Fonction: 'Président', Libelle: 'Présidente' },
    ]);

    const ancien = (await agir('get', `/${recent.PK_UUID}`).expect(200))
      .body as Fiche;
    // Passation le jour de l'AG : fin du précédent le même jour, sans chevauchement
    expect(ancien.DateFin).toBe('2025-12-06');
    expect(ancien.Chevauchements).toEqual([]);
    expect(ancien.Personnes).toHaveLength(1);
  });

  it('termine le mandat précédent le jour où un nouveau commence', async () => {
    const ancien = await mandat({ DateDebut: '2020-01-01' });
    const ferme = await mandat({
      DateDebut: '2010-01-01',
      DateFin: '2012-01-01',
    });
    const recent = await mandat({
      DateDebut: '2023-06-10',
      DateAG: '2023-06-10',
    });
    const lire = async (id: string) =>
      (await agir('get', `/${id}`).expect(200)).body as Fiche;
    // Le précédent sans fin se termine ce jour-là ; même jour : passation, pas un chevauchement
    expect(await lire(ancien.PK_UUID)).toMatchObject({
      DateFin: '2023-06-10',
      Chevauchements: [],
    });
    expect(recent.Chevauchements).toEqual([]);
    // Un mandat qui a déjà une fin n'est pas touché
    expect((await lire(ferme.PK_UUID)).DateFin).toBe('2012-01-01');
    // Mandat plus ancien saisi après coup : seul celui qui le précède, sans fin, est terminé
    const intercale = await mandat({ DateDebut: '2015-01-01' });
    expect(intercale.DateFin).toBeNull();
    expect((await lire(ancien.PK_UUID)).DateFin).toBe('2023-06-10');
    // Un jour en commun, au-delà de la passation : chevauchement signalé
    await agir('put', `/${intercale.PK_UUID}`, {
      DateDebut: '2015-01-01',
      DateFin: '2020-01-02',
    }).expect(200);
    expect((await lire(intercale.PK_UUID)).Chevauchements).toEqual([
      ancien.PK_UUID,
    ]);
  });

  it('supprime un mandat, sauf s’il a des documents', async () => {
    const { PK_UUID: id } = await mandat({ DateDebut: '2025-01-01' });
    const marie = await membre('MARTIN', 'Marie', false);
    await agir('post', `/${id}/personnes`, {
      MembreUUID: marie,
      Fonction: 'Président',
    }).expect(201);

    await prisma.documents.create({
      data: { PK_UUID: nouvelUuid(), RefTable: 21, RefUUID: id, Nom: 'PV' },
    });
    await agir('delete', `/${id}`).expect(409);

    await prisma.documents.deleteMany();
    await agir('delete', `/${id}`).expect(204);
    expect(await prisma.cA_Membres.count()).toBe(0);
    await agir('delete', `/${id}`).expect(404);
  });

  it('déclare les dirigeants selon le régime de l’association', async () => {
    const { PK_UUID: id } = await mandat({ DateDebut: '2025-01-01' });
    const marie = await membre('MARTIN', 'Marie', false);
    const fiche = (
      await agir('post', `/${id}/personnes`, {
        MembreUUID: marie,
        Fonction: 'Président',
      }).expect(201)
    ).body as Fiche;
    const ligne = fiche.Personnes[0].PK_UUID;
    expect(fiche.Personnes[0].Declaration).toBeNull();

    const association = {
      Nom: 'Club',
      Adresse1: '1 rue du Stade',
      Adresse2: '',
      CP: '67000',
      Ville: 'Strasbourg',
      Email: '',
      SIRET: '',
      APE: '',
    };
    await http()
      .put('/parametres/association')
      .set('Cookie', cookie)
      .send(association)
      .expect(200);

    // Rien de saisi : le prénom de la fiche est repris, le reste manque
    let liste = (await agir('get', `/${id}/dirigeants`).expect(200)).body as {
      DroitLocal: boolean;
      Association: { Nom: string; Siege: string };
      Dirigeants: Record<string, unknown>[];
    };
    expect(liste.DroitLocal).toBe(false);
    expect(liste.Association).toMatchObject({
      Nom: 'Club',
      Siege: '1 Rue Du Stade, 67000 STRASBOURG',
    });
    expect(liste.Dirigeants[0]).toMatchObject({
      Fonction: 'Présidente',
      Prenoms: 'Marie',
      Manques: ['profession', 'nationalité', 'domicile'],
    });

    const declaration = {
      Prenoms: 'Marie  Louise',
      Profession: 'Infirmière',
      Nationalite: 'Française',
      Adresse1: '3 Rue Haute',
      Adresse2: '',
      CP: '67000',
      Ville: 'Strasbourg',
      Pays: 'France',
      DateNaissance: '',
      LieuNaissance: '',
    };
    await agir('put', `/${id}/personnes/${ligne}/declaration`, {
      ...declaration,
      DateNaissance: '2999-01-01',
    }).expect(400);
    await agir('put', `/${id}/personnes/${ligne}/declaration`, {
      ...declaration,
      Inconnu: 1,
    }).expect(400);
    const apres = (
      await agir(
        'put',
        `/${id}/personnes/${ligne}/declaration`,
        declaration,
      ).expect(200)
    ).body as Fiche;
    expect(apres.Personnes[0].Declaration).toMatchObject({
      Prenoms: 'Marie Louise',
      Profession: 'Infirmière',
    });

    liste = (await agir('get', `/${id}/dirigeants`).expect(200)).body;
    expect(liste.Dirigeants[0]).toMatchObject({
      Prenoms: 'Marie Louise',
      Domicile: '3 Rue Haute, 67000 Strasbourg',
      Manques: [],
    });

    // Droit local : naissance exigée ; l'option reste si elle est absente de la requête
    await http()
      .put('/parametres/association')
      .set('Cookie', cookie)
      .send({ ...association, DroitLocal: true })
      .expect(200);
    await http()
      .put('/parametres/association')
      .set('Cookie', cookie)
      .send(association)
      .expect(200);
    liste = (await agir('get', `/${id}/dirigeants`).expect(200)).body;
    expect(liste.DroitLocal).toBe(true);
    expect(liste.Dirigeants[0].Manques).toEqual([
      'date de naissance',
      'lieu de naissance',
    ]);

    // Nouveau mandat : déclaration recopiée
    const nouveau = (
      await agir('post', '/nouveau', {
        DateAG: '2026-01-01',
        ClorePrecedent: true,
      }).expect(201)
    ).body as Fiche;
    expect(nouveau.Personnes[0].Declaration).toMatchObject({
      Profession: 'Infirmière',
    });

    // Membre supprimé : déclaration effacée, nom gardé
    await http().delete(`/membres/${marie}`).set('Cookie', cookie).expect(204);
    const relue = (await agir('get', `/${id}`).expect(200)).body as Fiche;
    expect(relue.Personnes[0]).toMatchObject({
      Nom: 'MARTIN',
      MembreSupprime: true,
      Declaration: null,
    });
  });

  it('joint, affiche et supprime les documents du mandat', async () => {
    const { PK_UUID: id } = await mandat({ DateDebut: '2025-01-01' });
    const joindre = (nom: string, contenu: Buffer) =>
      http()
        .post(`/bureau/${id}/documents`)
        .set('Cookie', cookie)
        .attach('fichier', contenu, nom);
    const PDF = Buffer.from('%PDF-1.7 procès-verbal');

    await joindre('PV AG.pdf', Buffer.alloc(0)).expect(400);
    const pv = (await joindre('PV AG.pdf', PDF).expect(201)).body as {
      PK_UUID: string;
      Nom: string;
      Extension: string;
    };
    expect(pv).toMatchObject({ Nom: 'PV AG', Extension: '.pdf' });
    // Même nom : numéro ajouté, rien n'est remplacé
    expect((await joindre('pv ag.pdf', PDF).expect(201)).body).toMatchObject({
      Nom: 'pv ag (2)',
    });
    // Même nom, autre extension : gardé tel quel ; tout type accepté
    const word = (
      await joindre('PV AG.docx', Buffer.from('PK contenu Word')).expect(201)
    ).body as { PK_UUID: string; Nom: string };
    expect(word.Nom).toBe('PV AG');

    const liste = (await agir('get', `/${id}/documents`).expect(200)).body as {
      Nom: string;
    }[];
    expect(liste.map((d) => d.Nom)).toEqual(['PV AG', 'PV AG', 'pv ag (2)']);

    const affiche = await agir('get', `/${id}/documents/${pv.PK_UUID}`).expect(
      200,
    );
    expect(affiche.headers['content-type']).toBe('application/pdf');
    expect(affiche.headers['content-disposition']).toMatch(/^inline/);
    const telecharge = await agir(
      'get',
      `/${id}/documents/${word.PK_UUID}`,
    ).expect(200);
    expect(telecharge.headers['content-type']).toBe('application/octet-stream');
    expect(telecharge.headers['content-disposition']).toMatch(/^attachment/);

    // Tous les documents en un ZIP, nommé d'après le début du mandat ; noms identiques numérotés
    const zip = await lireZip(
      http().get(`/bureau/${id}/documents-archive`).set('Cookie', cookie),
    );
    expect(zip.en_tetes['content-disposition']).toBe(
      "attachment; filename*=UTF-8''Documents%20du%20mandat%202025-01-01.zip",
    );
    expect(Object.keys(zip.fichiers).sort()).toEqual([
      'PV AG.docx',
      'PV AG.pdf',
      'pv ag (2).pdf',
    ]);

    // Un autre mandat ne donne pas accès à ces documents
    const autre = await mandat({ DateDebut: '2020-01-01' });
    await agir('get', `/${autre.PK_UUID}/documents-archive`).expect(404);
    await agir('get', `/${autre.PK_UUID}/documents/${pv.PK_UUID}`).expect(404);
    await http()
      .post(`/bureau/${nouvelUuid()}/documents`)
      .set('Cookie', cookie)
      .attach('fichier', PDF, 'x.pdf')
      .expect(404);

    // Mandat avec documents : suppression refusée
    await agir('delete', `/${id}`).expect(409);

    const { Doc } = await prisma.documents.findUniqueOrThrow({
      where: { PK_UUID: word.PK_UUID },
    });
    const surDisque = () =>
      readdir(dirname(join(dossier, Doc!))).then((f) =>
        f.includes(basename(Doc!)),
      );
    expect(await surDisque()).toBe(true);
    await agir('delete', `/${id}/documents/${word.PK_UUID}`).expect(204);
    expect(await surDisque()).toBe(false);
    await agir('delete', `/${id}/documents/${word.PK_UUID}`).expect(404);
    expect(
      ((await agir('get', `/${id}/documents`).expect(200)).body as unknown[])
        .length,
    ).toBe(2);
  });

  it('donne les fonctions occupées par un membre', async () => {
    const marie = await membre('MARTIN', 'Marie', false);
    const paul = await membre('DURAND', 'Paul', true);
    const lire = (id: string) =>
      http().get(`/membres/${id}/bureau`).set('Cookie', cookie);

    expect((await lire(marie).expect(200)).body).toEqual([]);

    const ancien = await mandat({
      DateDebut: '2020-01-01',
      DateFin: '2021-12-31',
      DateAG: '2020-01-01',
    });
    const actuel = await mandat({ DateDebut: jour(-30) });
    for (const [id, Fonction] of [
      [ancien.PK_UUID, 'Trésorier'],
      [actuel.PK_UUID, 'Président'],
    ]) {
      await agir('post', `/${id}/personnes`, {
        MembreUUID: marie,
        Fonction,
      }).expect(201);
    }
    await agir('post', `/${actuel.PK_UUID}/personnes`, {
      MembreUUID: paul,
      Fonction: 'Secrétaire',
    }).expect(201);

    expect((await lire(marie).expect(200)).body).toEqual([
      {
        MandatUUID: actuel.PK_UUID,
        DateDebut: jour(-30),
        DateFin: null,
        DateAG: null,
        EnCours: true,
        Fonction: 'Présidente',
      },
      {
        MandatUUID: ancien.PK_UUID,
        DateDebut: '2020-01-01',
        DateFin: '2021-12-31',
        DateAG: '2020-01-01',
        EnCours: false,
        Fonction: 'Trésorière',
      },
    ]);

    await http().delete(`/membres/${marie}`).set('Cookie', cookie).expect(204);
    await lire(marie).expect(404);
    await lire(nouvelUuid()).expect(404);
  });

  it('suit la déclaration du changement de dirigeants', async () => {
    const marie = await membre('MARTIN', 'Marie', false);
    const paul = await membre('DURAND', 'Paul', true);
    const ancien = await mandat({
      DateDebut: '2020-01-10',
      DateFin: jour(-11),
      DateAG: '2020-01-10',
    });
    await agir('post', `/${ancien.PK_UUID}/personnes`, {
      MembreUUID: marie,
      Fonction: 'Président',
    }).expect(201);
    expect(
      ((await agir('get', `/${ancien.PK_UUID}`).expect(200)).body as Fiche)
        .EtatDeclaration,
    ).toBe('en-retard');

    // Mêmes personnes, mêmes fonctions : rien à déclarer (loi 1901)
    const nouveau = (
      await agir('post', '/nouveau', {
        DateAG: jour(-10),
        ClorePrecedent: false,
      }).expect(201)
    ).body as Fiche;
    expect(nouveau.EtatDeclaration).toBe('sans-objet');
    const etat = async (id: string) =>
      (await agir('get', `/${id}`).expect(200)).body as Fiche;
    // L'ancien n'est plus le plus récent : plus rien n'est signalé
    expect((await etat(ancien.PK_UUID)).EtatDeclaration).toBe('non-renseignee');

    await agir('post', `/${nouveau.PK_UUID}/personnes`, {
      MembreUUID: paul,
      Fonction: 'Trésorier',
    }).expect(201);
    const dates = { DateDebut: jour(-10), DateAG: jour(-10) };
    let fiche = (await agir('put', `/${nouveau.PK_UUID}`, dates).expect(200))
      .body as Fiche;
    expect(fiche.EtatDeclaration).toBe('a-faire');
    expect(fiche.Echeance).not.toBeNull();

    fiche = (
      await agir('put', `/${nouveau.PK_UUID}`, {
        ...dates,
        DateAG: jour(-120),
      }).expect(200)
    ).body as Fiche;
    expect(fiche.EtatDeclaration).toBe('en-retard');

    // Contrôles
    await agir('put', `/${nouveau.PK_UUID}`, {
      ...dates,
      DateRecepisse: jour(-1),
    }).expect(400);
    await agir('put', `/${nouveau.PK_UUID}`, {
      ...dates,
      DateDeclaration: jour(1),
    }).expect(400);
    await agir('put', `/${nouveau.PK_UUID}`, {
      ...dates,
      DateDeclaration: jour(-2),
      DateRecepisse: jour(-3),
    }).expect(400);

    fiche = (
      await agir('put', `/${nouveau.PK_UUID}`, {
        ...dates,
        DateDeclaration: jour(-5),
      }).expect(200)
    ).body as Fiche;
    expect(fiche).toMatchObject({
      DateDeclaration: jour(-5),
      EtatDeclaration: 'declaree',
    });
    // Absentes de la requête : inchangées
    fiche = (
      await agir('put', `/${nouveau.PK_UUID}`, {
        ...dates,
        DateRecepisse: jour(0),
      }).expect(200)
    ).body as Fiche;
    expect(fiche).toMatchObject({
      DateDeclaration: jour(-5),
      DateRecepisse: jour(0),
      EtatDeclaration: 'recue',
    });
    expect((await agir('get').expect(200)).body as Fiche[]).toContainEqual(
      expect.objectContaining({
        PK_UUID: nouveau.PK_UUID,
        EtatDeclaration: 'recue',
      }),
    );
    // null : effacées
    fiche = (
      await agir('put', `/${nouveau.PK_UUID}`, {
        ...dates,
        DateDeclaration: null,
        DateRecepisse: null,
      }).expect(200)
    ).body as Fiche;
    expect(fiche).toMatchObject({
      DateDeclaration: null,
      DateRecepisse: null,
      EtatDeclaration: 'a-faire',
    });

    // Droit local : à déclarer même si les dirigeants sont reconduits
    await agir(
      'delete',
      `/${nouveau.PK_UUID}/personnes/${fiche.Personnes.find((p) => p.MembreUUID === paul)!.PK_UUID}`,
    ).expect(200);
    expect((await etat(nouveau.PK_UUID)).EtatDeclaration).toBe('sans-objet');
    await http()
      .put('/parametres/association')
      .set('Cookie', cookie)
      .send({
        Nom: 'Club',
        Adresse1: '',
        Adresse2: '',
        CP: '',
        Ville: '',
        Email: '',
        SIRET: '',
        APE: '',
        DroitLocal: true,
      })
      .expect(200);
    expect((await etat(nouveau.PK_UUID)).EtatDeclaration).toBe('a-faire');
  });
});
