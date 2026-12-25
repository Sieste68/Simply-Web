import { INestApplication } from '@nestjs/common';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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

const jour = () => {
  const d = new Date();
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-');
};

describe('Reçu fiscal d’une cotisation (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let cookie: string;
  let dossier: string;

  const http = () => request(app.getHttpServer());
  const appel = (
    methode: 'get' | 'post' | 'put' | 'delete',
    chemin: string,
    corps?: object,
  ) => http()[methode](chemin).set('Cookie', cookie).send(corps);

  const vider = async () => {
    await prisma.xSessions.deleteMany();
    await prisma.xTentatives.deleteMany();
    await prisma.xUtilisateurs.deleteMany();
    await prisma.caisse.deleteMany();
    await prisma.reglements.deleteMany();
    await prisma.lignesFacture.deleteMany();
    await prisma.$executeRaw`UPDATE "Factures" SET "FactureOrigineUUID" = NULL, "DeduiteDansUUID" = NULL`;
    await prisma.factures.deleteMany();
    await prisma.documents.deleteMany();
    await prisma.donateurs.deleteMany();
    await prisma.recusFiscaux.deleteMany();
    await prisma.activites.deleteMany();
    await prisma.contacts.deleteMany();
    await prisma.adresses.deleteMany();
    await prisma.membres.updateMany({
      data: { Regroupement: null, Famille: null },
    });
    await prisma.membres.deleteMany();
    await prisma.xData.deleteMany();
  };

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    dossier = await mkdtemp(join(tmpdir(), 'cotisations-'));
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
    if (prisma) await vider();
    await app?.close();
    if (dossier) await rm(dossier, { recursive: true });
  });

  /** Association, reçus fiscaux, activité de cotisation, membre ; facture émise de 96 € dont 36 € de cotisation. */
  const factureEmise = async () => {
    await appel('put', '/parametres/association', {
      Nom: 'Club Test',
      Adresse1: '1 rue du Test',
      Adresse2: '',
      CP: '67000',
      Ville: 'Strasbourg',
      Email: 'club@exemple.fr',
      SIRET: '73282932000074',
      APE: '',
    }).expect(200);
    await appel('put', '/parametres/recus-fiscaux', {
      NumeroRNA: '',
      Pays: 'France',
      Objet: 'Pratique du yoga',
      TypeOrganisme: 'utilitePublique',
      TypeAutre: '',
      DateDecret: '2020-01-02',
      DatePublication: '2020-01-10',
      DateArrete: '',
      DateAgrement: '',
      Article200: true,
      Article978: false,
      Article238: false,
      SignataireNom: 'Jean Dupont',
      SignataireQualite: 'Président',
      DroitConfirme: true,
    }).expect(200);
    const activite = {
      Code: 'COTIS',
      Description: 'Cotisation',
      Tarif: 30,
      TauxTVA: 20,
      Prestation: true,
      Duree: 1,
    };
    const { body: cotis } = await appel('post', '/activites', {
      ...activite,
      CotisationRecu: true,
    }).expect(201);
    expect(cotis.CotisationRecu).toBe(true);
    // Absente de la requête : inchangée
    const { body: modifiee } = await appel(
      'put',
      `/activites/${cotis.PK_UUID}`,
      { ...activite, Description: 'Cotisation annuelle' },
    ).expect(200);
    expect(modifiee.CotisationRecu).toBe(true);

    const membre = (
      await appel('post', '/membres', {
        Actif: true,
        Nom: 'Martin',
        Prenom: 'Anne',
        Civilite: false,
      }).expect(201)
    ).body.PK_UUID as string;
    await appel('post', `/membres/${membre}/adresses`, {
      Adresse1: '2 rue basse',
      Adresse2: '',
      CP: '67000',
      Ville: 'Strasbourg',
      Pays: 'France',
    }).expect(201);
    await appel('post', `/membres/${membre}/contacts`, {
      Nature: 'Mail perso',
      Coordonnee: 'anne@exemple.fr',
      Principal: true,
    }).expect(201);
    const ligne = (corps: object) => ({
      MotifTVA: '',
      Quantite: 1,
      TauxTVA: 20,
      ...corps,
    });
    const { body: f } = await appel('post', '/factures', {
      MembreUUID: membre,
      Type: 380,
      Lignes: [
        ligne({
          CodeActivite: 'COTIS',
          Description: 'Cotisation',
          MontantHT: 30,
        }),
        ligne({ CodeActivite: 'YOGA', Description: 'Cours', MontantHT: 50 }),
      ],
      Remise: 0,
      RemiseCalculee: 0,
      Remarque: '',
    }).expect(201);
    await appel('post', `/factures/${f.PK_UUID}/emission`, {
      TTC: 96,
      SansEmail: false,
    }).expect(200);
    return { id: f.PK_UUID as string, membre };
  };

  const verifierCaisse = async () => {
    const lignes = await prisma.caisse.findMany({
      where: { Verifie: false, DateCloture: null },
    });
    await appel('post', '/caisse/verification', {
      Mouvements: lignes.map((l) => l.PK_UUID),
      Total:
        lignes.reduce(
          (t, l) => t + Math.round(l.MontantTTC.toNumber() * 100),
          0,
        ) / 100,
    }).expect(204);
  };

  it('prépare le don de la cotisation, puis délivre le reçu ; la facture est alors protégée', async () => {
    const { id, membre } = await factureEmise();
    const analyse = () =>
      appel('get', `/factures/${id}/cotisation`).expect(200);

    expect((await analyse()).body.Problemes.join(' ')).toContain(
      'entièrement payée',
    );
    await appel('post', `/factures/${id}/reglements`, {
      Montant: 96,
      DateEmission: jour(),
      TypePaiement: 'Chèque',
      NumeroCheque: '123',
      Banque: '',
      CodeImputation: '',
      CotisationSociale: false,
    }).expect(201);
    expect((await analyse()).body.Problemes.join(' ')).toContain(
      'vérifiés en caisse',
    );
    await appel('post', `/factures/${id}/cotisation`).expect(409);

    await verifierCaisse();
    const { body: pret } = await analyse();
    expect(pret).toEqual({
      Montant: 36,
      Parts: [
        {
          Annee: Number(jour().slice(0, 4)),
          DateDuDon: jour(),
          Montant: 36,
          TypePaiement: 'Chèque',
        },
      ],
      Exclu: 0,
      Problemes: [],
      Dons: [],
    });

    const { body: prepare } = await appel(
      'post',
      `/factures/${id}/cotisation`,
    ).expect(200);
    expect(prepare.Dons).toHaveLength(1);
    expect(prepare.Problemes.join(' ')).toContain('déjà préparé');
    await appel('post', `/factures/${id}/cotisation`).expect(409);
    const donId = prepare.Dons[0].PK_UUID as string;
    const { body: don } = await appel('get', `/dons/${donId}`).expect(200);
    expect(don).toMatchObject({
      FactureUUID: id,
      MembreUUID: membre,
      Nom: 'MARTIN',
      Prenom: 'Anne',
      Civilite: 'Madame',
      Montant: 36,
      Nature: 'numeraire',
      Forme: 'autres',
      TypePaiement: 'Chèque',
      Email: 'anne@exemple.fr',
      CP: '67000',
      Mouvement: null,
    });
    expect(don.Detail).toContain('Cotisation, facture');
    // Aucun mouvement de caisse en plus : l'argent y est déjà
    expect(await prisma.caisse.count()).toBe(1);

    // Protection : facture, règlements et caisse figés tant que le don existe
    const reglement = await prisma.reglements.findFirstOrThrow();
    const mouvement = await prisma.caisse.findFirstOrThrow();
    const refus = [
      await appel('post', `/factures/${id}/avoir`, {
        Motif: 'Erreur',
        ARembourser: 96,
        SansEmail: false,
      }).expect(409),
      await appel(
        'post',
        `/factures/${id}/reglements/${reglement.PK_UUID}/retrait`,
        { Motif: 'Erreur' },
      ).expect(409),
      await appel('post', `/caisse/${mouvement.PK_UUID}/annulation`, {
        Motif: 'Chèque refusé',
      }).expect(409),
    ];
    for (const r of refus) {
      expect(r.body.message).toContain("retirer d'abord le don");
    }

    // Le reçu se délivre comme celui de tout don
    const { body: recu } = await appel('post', `/dons/${donId}/recu`).expect(
      200,
    );
    expect(recu.Recu.Numero).toMatch(/^\d{4}-00001$/);
    const apres = await appel('post', `/factures/${id}/avoir`, {
      Motif: 'Erreur',
      ARembourser: 96,
      SansEmail: false,
    }).expect(409);
    expect(apres.body.message).toContain("annuler d'abord le reçu");

    // Don de cotisation : il ne se modifie pas, il se retire puis se prépare de nouveau
    await appel('post', `/dons/${donId}/recu/annulation`, {
      Motif: 'Essai',
    }).expect(200);
    const champs = [
      'MembreUUID',
      'Entreprise',
      'Civilite',
      'Nom',
      'Prenom',
      'FormeJuridique',
      'SIREN',
      'Email',
      'Adresse1',
      'Adresse2',
      'CP',
      'Ville',
      'Pays',
      'DateDuDon',
      'Nature',
      'Forme',
      'Detail',
      'TypePaiement',
      'NumeroCheque',
    ];
    const correction = await appel('put', `/dons/${donId}`, {
      ...Object.fromEntries(champs.map((c) => [c, don[c]])),
      Montant: 40,
      CodeImputation: '',
    });
    expect(correction.status).toBe(409);
    expect(correction.body.message).toContain('cotisation');
    await appel('post', `/dons/${donId}/retrait`, { Motif: 'Essai' }).expect(
      204,
    );
    expect((await analyse()).body.Problemes).toEqual([]);
  });

  it('compte les chèques-vacances, écrits en clair sur le reçu ; écarte la participation du CE', async () => {
    const { id } = await factureEmise();
    const regler = (Montant: number, TypePaiement: string) =>
      appel('post', `/factures/${id}/reglements`, {
        Montant,
        DateEmission: jour(),
        TypePaiement,
        NumeroCheque: '',
        Banque: '',
        CodeImputation: '',
        CotisationSociale: false,
      }).expect(201);
    await regler(48, 'Chèque vacance (ANCV)');
    await regler(24, 'Espèce');
    await regler(24, 'Participation CE');
    await verifierCaisse();
    // 36 € de cotisation sur 96 € : le quart payé par le CE est écarté
    const { body } = await appel('get', `/factures/${id}/cotisation`).expect(
      200,
    );
    expect(body).toMatchObject({
      Montant: 36,
      Exclu: 9,
      Problemes: [],
      Parts: [{ Montant: 27, TypePaiement: 'Chèque vacance (ANCV)' }],
    });
    const { body: prepare } = await appel(
      'post',
      `/factures/${id}/cotisation`,
    ).expect(200);
    await appel('post', `/dons/${prepare.Dons[0].PK_UUID}/recu`).expect(200);
    const recu = await prisma.recusFiscaux.findFirstOrThrow();
    expect(recu.Contenu).toMatchObject({
      Paiements: [],
      PaiementsAutres: 'Chèque vacance (ANCV)',
    });
    // Contrôle des sceaux des reçus : le contenu relu redonne le même sceau
    const { body: sceaux } = await appel('get', '/dons/sceaux').expect(200);
    expect(sceaux.Anomalies).toEqual([]);
  });

  it('refuse une facture sans ligne de cotisation', async () => {
    const { id } = await factureEmise();
    await prisma.activites.updateMany({ data: { CotisationRecu: false } });
    expect(
      (
        await appel('get', `/factures/${id}/cotisation`).expect(200)
      ).body.Problemes.join(' '),
    ).toContain("Aucune ligne de cette facture n'est une cotisation");
    await appel('get', '/factures/INCONNUE/cotisation').expect(404);
  });
});
