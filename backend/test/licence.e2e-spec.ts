import { generateKeyPairSync } from 'node:crypto';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configurerApplication } from '../src/configurer-application';
import {
  signerLicence,
  signerTarif,
  textePublic,
  type Licence,
} from '../src/licence/cle-licence';
import {
  ajouterJours,
  JETON_CLE_PUBLIQUE,
  MESSAGE_LECTURE_SEULE,
} from '../src/licence/licence.regles';
import { aujourdhui, lireDate } from '../src/membres/membres.regles';
import { PrismaService } from '../src/prisma/prisma.service';
import { JETON_ADRESSE_TARIF } from '../src/licence/tarif.service';
import { FauxSmtp } from './faux-smtp';

// Ces tests VIDENT des tables : base dédiée obligatoire, dont le nom finit par _test
const url = process.env.DATABASE_URL_TEST ?? '';

if (!url || !new URL(url).pathname.endsWith('_test')) {
  throw new Error(
    'DATABASE_URL_TEST doit désigner une base dont le nom finit par _test',
  );
}

/** Clés jetables : la vraie clé privée de l'éditeur n'est jamais dans le dépôt. */
const editeur = generateKeyPairSync('ed25519');
const LICENCE: Licence = {
  numero: '0001',
  nom: 'Les Amis du Moulin',
  identifiant: 'W751234567',
  emise: '2026-12-24',
  serie: 0,
};
const ID_FICHE = '4C4943454E4345000000000000000001';

describe('Licence (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let admin: string;
  let simple: string;
  let smtp: FauxSmtp;
  let port: number;
  /** Fichier public du tarif, servi localement : 199 €, signé avec la clé jetable. */
  let siteTarif: Server;
  const ancienneUrl = process.env.DATABASE_URL;

  const http = () => request(app.getHttpServer());
  const fiche = (Initiales: string) => ({
    Initiales,
    Nom: 'Dupont',
    Prenom: 'Jean',
    Email: 'jd@exemple.fr',
    MotDePasse: 'Secret-2026!x',
    Confirmation: 'Secret-2026!x',
  });
  const connecter = async (Initiales: string) =>
    (
      await http()
        .post('/connexion')
        .send({ Initiales, MotDePasse: 'Secret-2026!x' })
        .expect(200)
    ).headers['set-cookie'][0].split(';')[0] as string;
  /** Essai commencé il y a `jours` jours (date vue : aujourd'hui, sauf indication). */
  const essaiDepuis = async (jours: number, vue = aujourdhui()) => {
    await http().get('/licence').set('Cookie', admin).expect(200);
    await prisma.xData.update({
      where: { PK_UUID: ID_FICHE },
      data: {
        XDate: lireDate(ajouterJours(aujourdhui(), -jours)),
        XDateSup: lireDate(vue),
      },
    });
  };
  const nouveauMembre = (cookie: string) =>
    http()
      .post('/membres')
      .set('Cookie', cookie)
      .send({ Nom: 'Martin', Prenom: 'Léa', Actif: true });

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    smtp = new FauxSmtp();
    port = await smtp.demarrer();
    const fichierTarif = JSON.stringify({
      tarif: signerTarif(
        {
          montant: 199,
          lettres: 'cent quatre-vingt-dix-neuf euros',
          date: '2027-01-01',
        },
        editeur.privateKey,
      ),
    });
    siteTarif = createServer((_requete, reponse) => {
      reponse.setHeader('Content-Type', 'application/json');
      reponse.end(fichierTarif);
    });
    await new Promise<void>((pret) => siteTarif.listen(0, '127.0.0.1', pret));
    const portTarif = (siteTarif.address() as AddressInfo).port;
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(JETON_CLE_PUBLIQUE)
      .useValue(textePublic(editeur.privateKey))
      .overrideProvider(JETON_ADRESSE_TARIF)
      .useValue(`http://127.0.0.1:${portTarif}/tarif.json`)
      .compile();
    app = module.createNestApplication();
    configurerApplication(app);
    await app.init();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.xSessions.deleteMany();
    await prisma.xUtilisateurs.deleteMany();
    await prisma.xTentatives.deleteMany();
    await prisma.contacts.deleteMany();
    await prisma.adresses.deleteMany();
    await prisma.membres.updateMany({
      data: { Regroupement: null, Famille: null },
    });
    await prisma.membres.deleteMany();
    await prisma.xData.deleteMany();
    await http()
      .post('/premier-utilisateur')
      .send({ ...fiche('AD'), ConditionsAcceptees: true })
      .expect(201);
    admin = await connecter('AD');
    await http()
      .post('/utilisateurs')
      .set('Cookie', admin)
      .send(fiche('US'))
      .expect(201);
    simple = await connecter('US');
  });

  afterAll(async () => {
    await app?.close();
    await smtp?.arreter();
    await new Promise((fin) => siteTarif?.close(fin));
    process.env.DATABASE_URL = ancienneUrl;
  });

  it("commence l'essai de 60 jours à la première ouverture", async () => {
    const { body } = await http()
      .get('/licence')
      .set('Cookie', simple)
      .expect(200);

    expect(body).toMatchObject({
      Statut: 'essai',
      DureeEssai: 60,
      DebutEssai: aujourdhui(),
      FinEssai: ajouterJours(aujourdhui(), 60),
      JoursRestants: 60,
      Licence: null,
      Probleme: '',
    });
    await nouveauMembre(simple).expect(201);
  });

  it("passe en lecture seule après l'essai : consulter et régler oui, modifier non", async () => {
    await essaiDepuis(60);

    expect(
      (await http().get('/licence').set('Cookie', simple).expect(200)).body,
    ).toMatchObject({ Statut: 'lecture-seule', JoursRestants: 0 });
    const refus = await nouveauMembre(simple).expect(403);
    expect(refus.body.message).toBe(MESSAGE_LECTURE_SEULE);
    await http()
      .delete('/membres/00000000000000000000000000000000')
      .set('Cookie', admin)
      .expect(403);

    // Toujours permis : lire, se connecter, régler, se déconnecter
    await http().get('/membres').set('Cookie', simple).expect(200);
    await connecter('US');
    await http()
      .put('/parametres/association')
      .set('Cookie', admin)
      .send({
        Nom: 'Les Amis du Moulin',
        Adresse1: '',
        Adresse2: '',
        CP: '',
        Ville: '',
        Email: '',
        SIRET: '',
        APE: '',
      })
      .expect(200);
    await http().post('/deconnexion').set('Cookie', simple).expect(204);
  });

  it("ne dit rien de la licence à qui n'est pas connecté", async () => {
    await essaiDepuis(90);
    await http()
      .post('/membres')
      .send({ Nom: 'Martin', Prenom: 'Léa', Actif: true })
      .expect(401);
  });

  it("ne prolonge pas l'essai quand l'horloge du serveur recule", async () => {
    // Début il y a 10 jours, mais une date plus récente de 55 jours a déjà été vue
    await essaiDepuis(10, ajouterJours(aujourdhui(), 55));

    expect(
      (await http().get('/licence').set('Cookie', simple).expect(200)).body,
    ).toMatchObject({ Statut: 'lecture-seule', JoursRestants: 0 });
    await nouveauMembre(simple).expect(403);
  });

  it('lève la lecture seule avec une clé valable, saisie par un administrateur', async () => {
    await essaiDepuis(75);
    const cle = signerLicence(LICENCE, editeur.privateKey);

    // Pas un administrateur
    await http()
      .put('/licence')
      .set('Cookie', simple)
      .send({ Cle: cle })
      .expect(403);

    // Clé modifiée, ou d'une autre clé privée : refusée, sans rien changer
    const modifiee = await http()
      .put('/licence')
      .set('Cookie', admin)
      .send({ Cle: cle.slice(0, -2) + (cle.endsWith('AA') ? 'BA' : 'AA') })
      .expect(400);
    expect(modifiee.body.message).toContain("n'est pas valable");
    const autre = generateKeyPairSync('ed25519');
    await http()
      .put('/licence')
      .set('Cookie', admin)
      .send({ Cle: signerLicence(LICENCE, autre.privateKey) })
      .expect(400);
    await http()
      .put('/licence')
      .set('Cookie', admin)
      .send({ Cle: 'ABCDEF123456789' })
      .expect(400);
    await nouveauMembre(simple).expect(403);

    // Clé valable, collée avec un retour à la ligne
    const { body } = await http()
      .put('/licence')
      .set('Cookie', admin)
      .send({ Cle: `${cle.slice(0, 50)}\n${cle.slice(50)}` })
      .expect(200);
    expect(body).toMatchObject({
      Statut: 'licencie',
      Licence: {
        numero: '0001',
        nom: 'Les Amis du Moulin',
        identifiant: 'W751234567',
        TypeIdentifiant: 'RNA',
        serie: 0,
        Par: 'AD',
      },
      Ecarts: [],
    });
    await nouveauMembre(simple).expect(201);
  });

  it('signale un nom différent de celui des Paramètres, sans bloquer', async () => {
    await http()
      .put('/parametres/association')
      .set('Cookie', admin)
      .send({
        Nom: 'Club du Lavoir',
        Adresse1: '',
        Adresse2: '',
        CP: '',
        Ville: '',
        Email: '',
        SIRET: '',
        APE: '',
      })
      .expect(200);
    const { body } = await http()
      .put('/licence')
      .set('Cookie', admin)
      .send({ Cle: signerLicence(LICENCE, editeur.privateKey) })
      .expect(200);

    expect(body.Statut).toBe('licencie');
    expect(body.Ecarts).toEqual([
      'La licence est au nom de « Les Amis du Moulin », les Paramètres indiquent « Club du Lavoir ».',
    ]);
  });

  it("prépare le bon de commande et l'envoie à l'éditeur sur demande d'un administrateur", async () => {
    const association = {
      Nom: 'Les Amis du Moulin',
      Adresse1: '1 rue du Moulin',
      Adresse2: '',
      CP: '69001',
      Ville: 'Lyon',
      Email: 'contact@amis-du-moulin.fr',
      SIRET: '',
      APE: '',
    };
    await http()
      .put('/parametres/association')
      .set('Cookie', admin)
      .send(association)
      .expect(200);

    // Sans identifiant : la commande le signale
    let { body } = await http()
      .get('/licence/commande')
      .set('Cookie', simple)
      .expect(200);
    expect(body.Manques).toHaveLength(1);
    expect(body.Editeur.Email).toBe('info@association-qualisoft.eu');

    // Sans messagerie réglée : envoi refusé
    await http()
      .post('/licence/commande')
      .set('Cookie', admin)
      .send({ Evolutions: '', Informee: true })
      .expect(409);

    await http()
      .put('/parametres/messagerie')
      .set('Cookie', admin)
      .send({
        Hote: '127.0.0.1',
        Port: port,
        Utilisateur: 'asso',
        MotDePasse: 'mdp-smtp',
        Expediteur: 'club@exemple.fr',
        NomExpediteur: 'Club Test',
      })
      .expect(200);
    await http()
      .post('/licence/commande')
      .set('Cookie', admin)
      .send({ Evolutions: '', Informee: true })
      .expect(400);

    await http()
      .put('/parametres/association')
      .set('Cookie', admin)
      .send({ ...association, SIRET: '73282932000009' })
      .expect(200);
    ({ body } = await http()
      .get('/licence/commande')
      .set('Cookie', simple)
      .expect(200));
    expect(body.Manques).toEqual([]);
    expect(body.Texte).toContain('SIREN 732829320');
    // Tarif publié par l'éditeur (fichier signé), et non celui de l'application
    expect(body.Editeur.Tarif).toBe(199);
    expect(body.Texte).toContain(
      '199 € TTC (cent quatre-vingt-dix-neuf euros)',
    );

    // Pas un administrateur
    await http()
      .post('/licence/commande')
      .set('Cookie', simple)
      .send({ Evolutions: '', Informee: true })
      .expect(403);

    // Permis même en lecture seule : c'est la façon d'en sortir
    await essaiDepuis(80);
    smtp.messages.length = 0;
    await http()
      .post('/licence/commande')
      .set('Cookie', admin)
      .send({ Evolutions: 'Export comptable', Informee: false })
      .expect(204);
    expect(smtp.messages).toHaveLength(1);
    expect(smtp.messages[0].destinataires).toEqual([
      'info@association-qualisoft.eu',
    ]);
    expect(smtp.messages[0].contenu).toContain('Export comptable');
  });

  it("fait accepter les conditions d'utilisation au premier utilisateur, et les garde relisibles", async () => {
    // Le texte se lit sans être connecté (écran du premier utilisateur)
    const texte = await http().get('/conditions-utilisation').expect(200);
    expect(texte.body.Version).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(texte.body.Sections[0].Titre).toBe('Important');
    expect(JSON.stringify(texte.body)).toContain(
      'limités au prix payé pour la licence',
    );

    // Acceptation enregistrée avec le premier utilisateur (beforeEach)
    const { body } = await http()
      .get('/conditions-utilisation/acceptation')
      .set('Cookie', simple)
      .expect(200);
    expect(body).toMatchObject({
      Version: texte.body.Version,
      Par: 'Jean Dupont',
    });
    expect(Date.now() - Date.parse(body.Le)).toBeLessThan(60_000);
    await http().get('/conditions-utilisation/acceptation').expect(401);

    // Sans acceptation : refusé, rien n'est créé
    await prisma.xSessions.deleteMany();
    await prisma.xUtilisateurs.deleteMany();
    await prisma.xData.deleteMany();
    const { ConditionsAcceptees: _oui, ...sans } = {
      ...fiche('AD'),
      ConditionsAcceptees: true,
    };
    for (const corps of [sans, { ...sans, ConditionsAcceptees: false }]) {
      const refus = await http()
        .post('/premier-utilisateur')
        .send(corps)
        .expect(400);
      expect(JSON.stringify(refus.body)).toContain(
        "Acceptez les conditions d'utilisation",
      );
    }
    expect(await prisma.xUtilisateurs.count()).toBe(0);
    expect(await prisma.xData.count()).toBe(0);
  });
});
