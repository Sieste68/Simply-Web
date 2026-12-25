import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configurerApplication } from '../src/configurer-application';
import type { RapportImport } from '../src/membres/import/import-membres.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { nouvelUuid } from '../src/utilisateurs/utilisateurs.regles';

// Ces tests VIDENT des tables : base dédiée obligatoire, dont le nom finit par _test
const url = process.env.DATABASE_URL_TEST ?? '';

if (!url || !new URL(url).pathname.endsWith('_test')) {
  throw new Error(
    'DATABASE_URL_TEST doit désigner une base dont le nom finit par _test',
  );
}

describe('Import des membres (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let cookie: string;

  const http = () => request(app.getHttpServer());
  const envoyer = (chemin: string, csv: string, champs: object = {}) => {
    const demande = http()
      .post(`/membres/import/${chemin}`)
      .set('Cookie', cookie);
    for (const [cle, valeur] of Object.entries(champs)) {
      demande.field(cle, String(valeur));
    }
    return demande.attach('fichier', Buffer.from(csv, 'utf8'), 'membres.csv');
  };
  const analyser = async (csv: string) =>
    (await envoyer('analyse', csv).expect(200)).body as RapportImport;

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

  beforeEach(async () => {
    await prisma.xSessions.deleteMany();
    await prisma.xTentatives.deleteMany();
    await prisma.xUtilisateurs.deleteMany();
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
  });

  it('exige une connexion', () =>
    http()
      .post('/membres/import/analyse')
      .attach('fichier', Buffer.from('Nom\nA'), 'a.csv')
      .expect(401));

  it('refuse un fichier illisible', async () => {
    await http()
      .post('/membres/import/analyse')
      .set('Cookie', cookie)
      .expect(400);
    const sansTitre = await envoyer('analyse', 'Martin;Marie\n').expect(400);
    expect((sansTitre.body as { message: string }).message).toMatch(
      /Aucune colonne « Nom »/,
    );
    await envoyer('analyse', 'Nom;Prénom\n').expect(400);
  });

  it("montre l'aperçu sans rien enregistrer, puis importe les lignes valides", async () => {
    const csv = [
      'Nom;Prénom;Civilité;Date de naissance;Adresse;Code postal;Ville;Téléphone;Portable;E-mail;Pointure',
      'martin;marie;Mme;12/04/1975;3 rue haute;67000;strasbourg;03 88 00 00 00;0601020304;Marie@Exemple.fr;38',
      'Durand;Paul;;;;;;;;paul@',
      ';;;;;;;;;',
      'MARTIN;Marie;;;;67000;;;;;',
      ';;;;1 rue x;75001;Paris;;;;',
    ].join('\r\n');
    const apercu = await analyser(csv);

    expect(apercu.Enregistre).toBe(false);
    expect(apercu.Ignorees).toEqual(['Pointure']);
    expect(apercu.Totaux).toEqual({
      creer: 1,
      completer: 0,
      rien: 0,
      refusee: 3,
    });
    expect(apercu.Lignes.map((l) => [l.Numero, l.Action])).toEqual([
      [2, 'creer'],
      [3, 'refusee'],
      [5, 'refusee'],
      [6, 'refusee'],
    ]);
    expect(apercu.Lignes[0].Ajouts).toEqual([
      'nouvelle fiche',
      'adresse',
      'Tél perso',
      'Tél mobile',
      'Mail perso',
    ]);
    expect(apercu.Lignes[1].Erreurs[0]).toMatch(/^Mail perso/);
    expect(apercu.Lignes[2].Erreurs).toEqual(['Même membre que la ligne 2']);
    expect(await prisma.membres.count()).toBe(0);

    // Totaux différents de l'aperçu : refusé
    await envoyer('enregistrement', csv, { Creer: 2, Completer: 0 }).expect(
      409,
    );
    await envoyer('enregistrement', csv, { Creer: 'x', Completer: 0 }).expect(
      400,
    );

    const fait = (
      await envoyer('enregistrement', csv, { Creer: 1, Completer: 0 }).expect(
        200,
      )
    ).body as RapportImport;
    expect(fait.Enregistre).toBe(true);
    const id = fait.Lignes[0].Fiche?.PK_UUID ?? '';

    const fiche = (
      await http().get(`/membres/${id}`).set('Cookie', cookie).expect(200)
    ).body as {
      Nom: string;
      Prenom: string;
      Civilite: boolean;
      Actif: boolean;
      DatedeNaissance: string;
      Adresses: {
        Ville: string;
        Pays: string;
        DefautCourrier: boolean;
        DefautFacturation: boolean;
      }[];
      Contacts: { Nature: string; Coordonnee: string; Principal: boolean }[];
    };
    expect(fiche).toMatchObject({
      Nom: 'MARTIN',
      Prenom: 'Marie',
      Civilite: false,
      Actif: true,
      DatedeNaissance: '1975-04-12',
    });
    expect(fiche.Adresses).toEqual([
      expect.objectContaining({
        Ville: 'Strasbourg',
        Pays: 'France',
        DefautCourrier: true,
        DefautFacturation: true,
      }),
    ]);
    expect(
      fiche.Contacts.map((c) => [c.Nature, c.Coordonnee, c.Principal]).sort(
        (a, b) => String(a[0]).localeCompare(String(b[0])),
      ),
    ).toEqual([
      ['Mail perso', 'marie@exemple.fr', true],
      ['Tél mobile', '06 01 02 03 04', false],
      ['Tél perso', '03 88 00 00 00', true],
    ]);

    const trace = await prisma.xData.findFirstOrThrow({
      where: { XNom: 'Import membres' },
    });
    expect(trace.XAlpha).toBe('membres.csv');
    expect(trace.XObjet).toMatchObject({
      Par: 'JD',
      Crees: 1,
      Refuses: 3,
      Membres: [id],
    });
  });

  it('complète une fiche existante sans rien remplacer', async () => {
    const id = nouvelUuid();
    await prisma.membres.create({
      data: {
        PK_UUID: id,
        Regroupement: id,
        Famille: id,
        Nom: 'LEFÈVRE',
        Prenom: 'André',
        Civilite: true,
        Actif: true,
        DateInscription: new Date('2020-09-01T00:00:00Z'),
      },
    });
    await prisma.adresses.create({
      data: {
        PK_UUID: nouvelUuid(),
        MembreUUID: id,
        Adresse1: '5 Place Kléber',
        CP: '67000',
        Ville: 'Strasbourg',
        Pays: 'France',
        DefautCourrier: true,
        DefautFacturation: true,
      },
    });
    await prisma.contacts.create({
      data: {
        PK_UUID: nouvelUuid(),
        MembreUUID: id,
        Nature: 'Tél mobile',
        Coordonnee: '06 01 02 03 04',
        Principal: true,
      },
    });

    const csv = [
      "Nom,Prénom,Date d'inscription,Date de naissance,Actif,Adresse,CP,Ville,Mobile,Mail perso",
      'Lefevre,andre,01/09/2021,02/03/1960,non,5 place kleber,67000,Strasbourg,06.01.02.03.04,andre@exemple.fr',
      // Homonyme ailleurs : nouvelle fiche
      'Lefevre,andre,,,,1 rue x,13001,Marseille,,',
    ].join('\n');
    const apercu = await analyser(csv);

    expect(apercu.Lignes[0]).toMatchObject({
      Action: 'completer',
      Fiche: { PK_UUID: id, NomComplet: 'LEFÈVRE André' },
      Ajouts: ['date de naissance', 'Mail perso'],
      Avertissements: [
        "Date d'inscription différent, gardé : 01/09/2020",
        'Actif différent, gardé : oui',
      ],
    });
    expect(apercu.Lignes[1].Action).toBe('creer');

    // Complétée à la main entre l'aperçu et l'enregistrement : refusé
    await prisma.membres.update({
      where: { PK_UUID: id },
      data: { DatedeNaissance: new Date('1960-03-02T00:00:00Z') },
    });
    const mail = await prisma.contacts.create({
      data: {
        PK_UUID: nouvelUuid(),
        MembreUUID: id,
        Nature: 'Mail travail',
        Coordonnee: 'andre@exemple.fr',
        Principal: true,
      },
    });
    await envoyer('enregistrement', csv, { Creer: 1, Completer: 1 }).expect(
      409,
    );
    expect(await prisma.membres.count()).toBe(1);
    await prisma.contacts.delete({ where: { PK_UUID: mail.PK_UUID } });
    await prisma.membres.update({
      where: { PK_UUID: id },
      data: { DatedeNaissance: null },
    });

    await envoyer('enregistrement', csv, { Creer: 1, Completer: 1 }).expect(
      200,
    );
    const fiche = await prisma.membres.findUniqueOrThrow({
      where: { PK_UUID: id },
      include: { allContacts: true, allAdresses: true },
    });
    expect(fiche.DateInscription?.toISOString().slice(0, 10)).toBe(
      '2020-09-01',
    );
    expect(fiche.DatedeNaissance?.toISOString().slice(0, 10)).toBe(
      '1960-03-02',
    );
    expect(fiche.Actif).toBe(true);
    expect(fiche.allAdresses).toHaveLength(1);
    expect(
      fiche.allContacts
        .map((c) => [c.Nature, c.Principal])
        .sort((a, b) => String(a[0]).localeCompare(String(b[0]))),
    ).toEqual([
      ['Mail perso', true],
      ['Tél mobile', true],
    ]);

    // Une seconde fois : tout est déjà là
    const encore = await analyser(csv);
    expect(encore.Totaux).toMatchObject({ creer: 0, completer: 0, rien: 2 });

    // Code postal seul : il sert à retrouver la fiche, aucune adresse n'est ajoutée
    const cp = await analyser('Nom;Prénom;CP\nLefèvre;André;67000\n');
    expect(cp.Lignes[0]).toMatchObject({ Action: 'rien', Ajouts: [] });
  });

  it('refuse une ligne qui désigne plusieurs fiches', async () => {
    for (let i = 0; i < 2; i++) {
      const id = nouvelUuid();
      await prisma.membres.create({
        data: {
          PK_UUID: id,
          Regroupement: id,
          Famille: id,
          Nom: 'PETIT',
          Prenom: 'Léa',
          Actif: true,
        },
      });
    }
    const apercu = await analyser('Nom;Prénom\nPetit;Léa\n');
    expect(apercu.Lignes[0].Erreurs).toEqual([
      '2 fiches correspondent : à compléter à la main',
    ]);
  });
});
