import type { Export4D, Fiche4D } from './conversion-xdata';
import { ExportInvalide, lireExport, planifier } from './conversion-xdata';

const fiche = (champs: Partial<Fiche4D>): Fiche4D => ({
  PK_UUID: 'A'.repeat(32),
  XNom: '',
  XType: '',
  XDate: null,
  XHeure: 0,
  XEntier: 0,
  XValeur: 0,
  XAlpha: '',
  XTexte: '',
  XTexteSup: '',
  XBool: false,
  XBoolSup: false,
  XDateSup: null,
  TailleBlob: 0,
  XObjet: null,
  XImage: null,
  XImageSup: null,
  XBlob: null,
  ...champs,
});

const exporter = (Fiches: Fiche4D[]): Export4D => ({
  Format: 'simplyasso-xdata',
  Version: 1,
  Le: '2026-12-25T09:41:39Z',
  Nombre: Fiches.length,
  Anomalies: [],
  Fiches,
});

const CONFIGURATION = fiche({
  PK_UUID: 'C'.repeat(32),
  XNom: 'Configuration',
  XType: 'Configuration',
  XObjet: {
    nom: 'Club Essai',
    Adresse1: '1 rue haute',
    CP: '68000',
    Ville: 'Colmar',
    emailAdress: 'club@exemple.fr',
    siret: '73282932000074',
    numIntraComm: '',
    Windependant: true,
    horsChampTVA: false,
    moyenPaiement: '30',
    news_delais: '720',
    option_news: true,
    option_news_actifs: true,
    devisActif: false,
    smtp: {
      host: 'smtp.exemple.fr',
      port: 587,
      user: 'club',
      password: 'secret',
    },
  },
});

describe('lireExport', () => {
  it('refuse un autre fichier', () => {
    expect(() => lireExport('pas du json')).toThrow(ExportInvalide);
    expect(() => lireExport('{"Format":"autre"}')).toThrow(ExportInvalide);
    expect(() =>
      lireExport(JSON.stringify({ ...exporter([]), Nombre: 3 })),
    ).toThrow('incomplet');
  });
});

describe('planifier', () => {
  it('convertit la Configuration de 4D, sans le mot de passe', () => {
    const plan = planifier(exporter([CONFIGURATION]));
    const objet = (nom: string) =>
      plan.Reglages.find((r) => r.Cle.XNom === nom)?.XObjet;
    expect(objet('Association')).toMatchObject({
      Nom: 'Club Essai',
      SIRET: '73282932000074',
      Email: 'club@exemple.fr',
    });
    expect(objet('Facturation')).toMatchObject({
      ExonerationTVA: '293B',
      TauxTVADefaut: 0,
      MoyenPaiement: '30',
    });
    expect(objet('Options')).toMatchObject({
      DevisActif: false,
      PostItDelaiJours: 720,
      PostItAuDemarrage: true,
    });
    expect(objet('Messagerie')).toMatchObject({
      Hote: 'smtp.exemple.fr',
      Port: 587,
      MotDePasse: '',
    });
    expect(JSON.stringify(plan)).not.toContain('secret');
  });

  it('recopie post-it, archives et sceaux ; ignore le reste', () => {
    const plan = planifier(
      exporter([
        fiche({
          PK_UUID: '1'.repeat(32),
          XNom: 'News de Anne',
          XType: 'MsgNews',
          XTexte: '<span style="x">Bonjour</span><br/>à tous',
          XTexteSup: '24/12/2026 à 10:30:15',
        }),
        fiche({
          PK_UUID: '2'.repeat(32),
          XNom: 'Archivage Suppression',
          XType: 'MARTIN Anne',
          XObjet: { facturesConservees: [] },
        }),
        fiche({
          PK_UUID: '3'.repeat(32),
          XNom: 'Checksum',
          XObjet: { UUID: 'x' },
        }),
        fiche({
          PK_UUID: '4'.repeat(32),
          XNom: 'mes données privées',
          XBlob: { Nature: 'exclu' },
        }),
        fiche({
          PK_UUID: '5'.repeat(32),
          XNom: 'LB XUtilisateursPE',
          XType: 'LBXUtilisateurs',
        }),
      ]),
    );
    expect(plan.Ajouts).toHaveLength(3);
    expect(plan.Ajouts[0]).toMatchObject({
      XTexte: 'Bonjour\nà tous',
      XHeure: 10 * 3600 + 30 * 60 + 15,
    });
    expect(plan.Ajouts[1]).toMatchObject({
      XType: 'Membre',
      XObjet: { NomComplet: 'MARTIN Anne' },
    });
    expect(plan.Ajouts[2]).toMatchObject({ XType: 'Archive 4D' });
    expect(plan.Ignores.map((l) => l.Libelle)).toEqual(
      expect.arrayContaining([
        'Clé RSA de 4D (jamais reprise)',
        "Préférences d'affichage des listes de 4D",
      ]),
    );
  });

  it('prend le type d’organisme coché pour les reçus', () => {
    const plan = planifier(
      exporter([
        fiche({
          XNom: 'Association',
          XType: '15380*03',
          XObjet: {
            btType10: 1,
            art200: 1,
            art238: 0,
            objet: 'Aide',
            DateDecret: '0000-00-00',
          },
        }),
      ]),
    );
    expect(plan.Reglages[0].XObjet).toMatchObject({
      TypeOrganisme: 'aidePersonnes',
      Article200: true,
      Article238: false,
      DateDecret: '',
    });
  });
});
