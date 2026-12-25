import { ExportInvalide } from './conversion-xdata';
import type { OptionsConversion } from './conversion-tables';
import { lireDateExport, planifierTables } from './conversion-tables';
import type { Fiche, Manifeste, Tables } from './tables-4d';
import { lireManifeste, lireTables, TABLES_4D } from './tables-4d';

/** Identifiant de 32 caractères hexadécimaux tiré d'un nom court. */
const id = (n: string) =>
  Buffer.from(n).toString('hex').toUpperCase().padEnd(32, '0').slice(0, 32);

const vides = (): Tables =>
  Object.fromEntries(TABLES_4D.map((t) => [t, [] as Fiche[]])) as Tables;

const OPTIONS: OptionsConversion = {
  ExonerationTVA: '293B',
  MotifExoneration: '261-7',
  InitialesExistantes: ['ADM'],
};

const membre = (n: string, champs: Fiche = {}): Fiche => ({
  PK_UUID: id(n),
  Regroupement: id(n),
  Famille: id(n),
  Nom: n.toUpperCase(),
  Prenom: 'Jean',
  Civilite: true,
  Actif: true,
  Photo: null,
  ...champs,
});

const facture = (n: string, champs: Fiche = {}): Fiche => ({
  PK_UUID: id(n),
  MembreUUID: id('m1'),
  DateEmission: '2025-03-01',
  Statut: 4,
  IDFacture: `DUPONT Je - 2025-1`,
  Checksum: 'A'.repeat(64),
  TotalHT: 50,
  TotalTVA: 0,
  Type: 0,
  ...champs,
});

describe('lecture de l’export', () => {
  const manifeste: Manifeste = {
    Format: 'simplyasso-reprise',
    Version: 1,
    Le: '2026-12-25T16:37:36Z',
    XData: 0,
    Tables: { Membres: 1 },
    Fichiers: 0,
    Anomalies: [],
  };
  const textes = (membres: unknown) =>
    Object.fromEntries(
      TABLES_4D.map((t) => [
        t,
        JSON.stringify(
          t === 'Membres' ? membres : { Table: t, Nombre: 0, Fiches: [] },
        ),
      ]),
    );

  it('refuse un autre manifeste', () => {
    expect(() => lireManifeste('{"Format":"simplyasso-xdata"}')).toThrow(
      ExportInvalide,
    );
    expect(lireManifeste(JSON.stringify(manifeste)).Tables.Membres).toBe(1);
  });

  it('exige toutes les tables, complètes, aux identifiants valides', () => {
    const ok = { Table: 'Membres', Nombre: 1, Fiches: [membre('m1')] };
    expect(lireTables(manifeste, textes(ok)).Membres).toHaveLength(1);
    const { Caisse: _, ...sansCaisse } = textes(ok);
    expect(() => lireTables(manifeste, sansCaisse)).toThrow(
      'Caisse.json manque',
    );
    expect(() => lireTables(manifeste, textes({ ...ok, Nombre: 2 }))).toThrow(
      'incomplet',
    );
    expect(() =>
      lireTables(
        manifeste,
        textes({ ...ok, Fiches: [{ ...membre('m1'), PK_UUID: 'x' }] }),
      ),
    ).toThrow('identifiant');
  });

  it('remet les fiches dans l’ordre de 4D', () => {
    const t = lireTables(
      { ...manifeste, Tables: {} },
      textes({
        Table: 'Membres',
        Nombre: 2,
        Fiches: [
          { ...membre('b'), Rang4D: 9 },
          { ...membre('a'), Rang4D: 2 },
        ],
      }),
    );
    expect(t.Membres.map((m) => m.PK_UUID)).toEqual([id('a'), id('b')]);
  });

  it('ne lit que des dates réelles', () => {
    expect(lireDateExport('2025-02-28')).toEqual(new Date('2025-02-28'));
    expect(lireDateExport('2025-02-30')).toBeNull();
    expect(lireDateExport(null)).toBeNull();
  });
});

describe('planifierTables', () => {
  it('reprend les membres, rattache à lui-même un membre lié à un disparu et liste les photos', () => {
    const t = vides();
    t.Membres = [
      membre('m1', { Photo: 'fichiers/Membres-X-Photo.png' }),
      membre('m2', { Regroupement: id('disparu'), Famille: '' }),
    ];
    const plan = planifierTables(t, OPTIONS);
    const m2 = plan.Donnees.Membres[1];
    expect(m2.Regroupement).toBe(id('m2'));
    expect(m2.Famille).toBe(id('m2'));
    expect(plan.Donnees.Membres[0]).toMatchObject({ Photo: null, SIREN: '' });
    expect(plan.Fichiers).toEqual([
      {
        Source: 'fichiers/Membres-X-Photo.png',
        Dossier: 'photos',
        Table: 'Membres',
        PK_UUID: id('m1'),
      },
    ]);
    expect(plan.Avertissements.join()).toContain('1 — Rattachements');
  });

  it('écarte les adresses et contacts des membres supprimés ; première adresse par défaut ; téléphones mis en forme', () => {
    const t = vides();
    t.Membres = [membre('m1')];
    t.Adresses = [
      { PK_UUID: id('a1'), MembreUUID: id('m1'), CP: '68000' },
      { PK_UUID: id('a2'), MembreUUID: id('m1') },
      { PK_UUID: id('a3'), MembreUUID: id('supprime') },
    ];
    t.Contacts = [
      {
        PK_UUID: id('c1'),
        MembreUUID: id('m1'),
        Nature: 'Tél mobile',
        Coordonnee: '0601020304',
        Principal: true,
      },
      {
        PK_UUID: id('c2'),
        MembreUUID: id('m1'),
        Nature: 'Tél perso',
        Coordonnee: '1234567',
        Principal: true,
      },
      {
        PK_UUID: id('c3'),
        MembreUUID: id('m1'),
        Nature: 'Mail perso',
        Coordonnee: 'pas-un-mail',
        Principal: false,
      },
      {
        PK_UUID: id('c4'),
        MembreUUID: id('supprime'),
        Nature: 'Autre',
        Coordonnee: 'x',
      },
    ];
    const plan = planifierTables(t, OPTIONS);
    expect(
      plan.Donnees.Adresses.map((a) => [a.DefautCourrier, a.DefautFacturation]),
    ).toEqual([
      [true, true],
      [false, false],
    ]);
    const [c1, c2, c3] = plan.Donnees.Contacts;
    expect(plan.Donnees.Contacts).toHaveLength(3);
    expect(c1).toMatchObject({ Coordonnee: '06 01 02 03 04', Principal: true });
    expect(c2).toMatchObject({ Coordonnee: '1234567', Principal: false });
    expect(c3.Coordonnee).toBe('pas-un-mail');
    const avis = plan.Avertissements.join('\n');
    expect(avis).toContain('Téléphones non reconnus');
    expect(avis).toContain('E-mails invalides');
    expect(avis).toContain('principaux en trop');
    expect(plan.Ignores).toEqual(
      expect.arrayContaining([
        { Libelle: 'Adresses de membres supprimés dans 4D', Nombre: 1 },
        { Libelle: 'Contacts de membres supprimés dans 4D', Nombre: 1 },
      ]),
    );
  });

  it('déduit le motif de TVA du régime pour un taux nul', () => {
    const t = vides();
    t.Activites = [
      { PK_UUID: id('a0'), Code: 'GYM', TauxTVA: 0, Tarif: 120.5 },
      { PK_UUID: id('a1'), Code: 'LOC', TauxTVA: 20, Tarif: 10 },
    ];
    const motif = (o: Partial<OptionsConversion>) =>
      planifierTables(t, { ...OPTIONS, ...o }).Donnees.Activites.map(
        (a) => a.MotifTVA,
      );
    expect(motif({})).toEqual(['293B', '']);
    expect(motif({ ExonerationTVA: '261' })).toEqual(['261-7', '']);
    expect(motif({ ExonerationTVA: 'aucune' })).toEqual(['', '']);
    expect(planifierTables(t, OPTIONS).Donnees.Activites[0].Tarif).toBe(
      '120.50',
    );
    expect(
      planifierTables(t, { ...OPTIONS, ExonerationTVA: 'aucune' })
        .Avertissements[0],
    ).toContain("sans motif d'exonération");
  });

  it('écarte les participations dont le membre ou l’activité a disparu', () => {
    const t = vides();
    t.Membres = [membre('m1')];
    t.Activites = [{ PK_UUID: id('a1'), Code: 'GYM' }];
    t.Participations = [
      { PK_UUID: id('p1'), MembreUUID: id('m1'), ActiviteUUID: id('a1') },
      { PK_UUID: id('p2'), MembreUUID: id('m1'), ActiviteUUID: id('a9') },
    ];
    const plan = planifierTables(t, OPTIONS);
    expect(plan.Donnees.Participations.map((p) => p.PK_UUID)).toEqual([
      id('p1'),
    ]);
  });

  it('reprend les factures telles quelles : type 380, membre disparu vide, PDF à reconstituer, factures à sceller', () => {
    const t = vides();
    t.Membres = [membre('m1')];
    t.Factures = [
      facture('f1'),
      facture('f2', { MembreUUID: id('supprime') }),
      facture('f3', {
        Statut: 1,
        IDFacture: 'DUPONT Je - 2025-2',
        Checksum: '',
      }),
      facture('f5', {
        IDFacture: '2026-00002',
        Checksum: '',
        Statut: 2,
        Type: 380,
      }),
      facture('f4', {
        IDFacture: '2026-00001',
        Checksum: '',
        Statut: 2,
        Type: 380,
      }),
      facture('f6', { IDFacture: '2026-00003', Statut: 4, Type: 380 }),
    ];
    t.Documents = [
      {
        PK_UUID: id('d1'),
        RefTable: 16,
        RefUUID: id('f1'),
        Nom: '2025-1',
        Doc: 'fichiers/d1.pdf',
        Extension: '.pdf',
      },
      {
        PK_UUID: id('d2'),
        RefTable: 16,
        RefUUID: id('f2'),
        Nom: 'f2_imp',
        Doc: 'fichiers/d2.pdf',
        Extension: '.pdf',
      },
      {
        PK_UUID: id('d3'),
        RefTable: 16,
        RefUUID: id('supprimee'),
        Nom: 'x',
        Doc: 'fichiers/d3.pdf',
        Extension: '.pdf',
      },
      {
        PK_UUID: id('d4'),
        RefTable: 16,
        RefUUID: id('f6'),
        Nom: 'vide',
        Doc: null,
        Extension: '.pdf',
      },
    ];
    const plan = planifierTables(t, OPTIONS);
    const F = plan.Donnees.Factures;
    expect(F.map((f) => f.Type)).toEqual([380, 380, 380, 380, 380, 380]);
    expect(F[1].MembreUUID).toBeNull();
    expect(F[0]).toMatchObject({ Checksum: 'A'.repeat(64), TotalHT: '50.00' });
    // f2 : seul un PDF « _imp » (non fiable) ; f3 brouillon : rien à reconstituer
    expect(plan.PdfAReconstituer).toEqual([
      id('f2'),
      id('f5'),
      id('f4'),
      id('f6'),
    ]);
    expect(plan.ASceller).toEqual([id('f4'), id('f5')]);
    expect(plan.Donnees.Documents.map((d) => d.PK_UUID)).toEqual([
      id('d1'),
      id('d2'),
    ]);
    expect(plan.Donnees.Documents[0].Doc).toBeNull();
    expect(plan.Fichiers.map((f) => f.Source)).toEqual([
      'fichiers/d1.pdf',
      'fichiers/d2.pdf',
    ]);
    const avis = plan.Avertissements.join('\n');
    expect(avis).toContain('1 — Factures de membres supprimés');
    expect(avis).toContain('Brouillons de 4D déjà numérotés');
    expect(avis).toContain('Numéros de facture en double');
  });

  it('numérote les lignes dans l’ordre de 4D et écarte celles d’une facture disparue', () => {
    const t = vides();
    t.Factures = [facture('f1'), facture('f2')];
    t.LignesFacture = [
      {
        PK_UUID: id('l1'),
        FactureUUID: id('f1'),
        Quantite: 2,
        MontantHT: 25,
        TauxTVA: 0,
      },
      {
        PK_UUID: id('l2'),
        FactureUUID: id('f2'),
        Quantite: 1,
        MontantHT: 50,
        TauxTVA: 20,
      },
      {
        PK_UUID: id('l3'),
        FactureUUID: id('f1'),
        Quantite: 1,
        MontantHT: 0,
        TauxTVA: 0,
      },
      {
        PK_UUID: id('l4'),
        FactureUUID: id('fx'),
        Quantite: 1,
        MontantHT: 1,
        TauxTVA: 0,
      },
    ];
    const L = planifierTables(t, OPTIONS).Donnees.LignesFacture;
    expect(L.map((l) => [l.PK_UUID, l.Ordre, l.MotifTVA])).toEqual([
      [id('l1'), 1, '293B'],
      [id('l2'), 1, ''],
      [id('l3'), 2, '293B'],
    ]);
  });

  it('caisse et règlements : imputation de la caisse, orphelins repris sans facture, lien retiré vers une pièce disparue', () => {
    const t = vides();
    t.Factures = [facture('f1')];
    t.Reglements = [
      {
        PK_UUID: id('r1'),
        FactureUUID: id('f1'),
        Montant: 50,
        CodeImputation: '',
        DateEmission: '2025-03-02',
      },
      {
        PK_UUID: id('r2'),
        FactureUUID: id('disparue'),
        Montant: 30,
        CodeImputation: 'GYM',
        DateEmission: '2189-12-10',
      },
    ];
    t.Caisse = [
      {
        PK_UUID: id('k1'),
        ReglementUUID: id('r1'),
        MontantTTC: 40,
        CodeImputation: 'ADHESION',
        DateEmission: '2025-03-02',
        TypePaiement: 'Chèque',
      },
      {
        PK_UUID: id('k2'),
        ReglementUUID: id('f1'),
        MontantTTC: 10,
        CodeImputation: 'ADHESION',
        DateEmission: '2025-03-01',
        TypePaiement: 'Chèque',
      },
      {
        PK_UUID: id('k3'),
        ReglementUUID: id('rien'),
        MontantTTC: 5,
        DateEmission: '2025-03-01',
        TypePaiement: 'Espèce',
      },
      {
        PK_UUID: id('k4'),
        ReglementUUID: null,
        MontantTTC: 5,
        DateEmission: null,
        TypePaiement: '',
      },
      // Date de vérification seule (retirée) ; vérifié et scellé dans 4D (gardée)
      {
        PK_UUID: id('k5'),
        DateEmission: '2020-11-02',
        DateCloture: '2020-11-02',
        Verifie: false,
        Checksum: '',
        TypePaiement: 'Virement',
      },
      {
        PK_UUID: id('k6'),
        DateEmission: '2021-01-04',
        DateCloture: '2021-01-31',
        Verifie: true,
        Checksum: 'C'.repeat(64),
        TypePaiement: 'Chèque',
      },
    ];
    const plan = planifierTables(t, OPTIONS);
    const [r1, r2] = plan.Donnees.Reglements;
    expect(r1).toMatchObject({
      FactureUUID: id('f1'),
      CodeImputation: 'ADHESION',
    });
    expect(r2).toMatchObject({ FactureUUID: null, CodeImputation: 'GYM' });
    expect(plan.Donnees.Caisse.map((k) => k.ReglementUUID)).toEqual([
      id('r1'),
      id('f1'),
      null,
      null,
      null,
      null,
    ]);
    expect(plan.Donnees.Caisse[0].RangVerification).toBeNull();
    expect(plan.Donnees.Caisse.slice(4).map((k) => k.DateCloture)).toEqual([
      null,
      new Date('2021-01-31'),
    ]);
    const avis = plan.Avertissements.join('\n');
    for (const m of [
      'Règlements de factures supprimées',
      "l'imputation différente",
      'montant différent',
      'futur lointain',
      'liés à une pièce supprimée',
      'sans date',
      'sans mode de paiement',
      'ni vérifiés ni scellés',
    ])
      expect(avis).toContain(m);
  });

  it('utilisateurs : mot de passe mis à part, administrateur = AccesStructure, compte du lanceur gardé', () => {
    const t = vides();
    t.XUtilisateurs = [
      {
        PK_UUID: id('u1'),
        Initiales: 'PB',
        Nom: 'B',
        Passoire: 'secret',
        AccesStructure: true,
        Email: 'pb@exemple.fr',
      },
      {
        PK_UUID: id('u2'),
        Initiales: 'JD',
        Nom: 'D',
        Passoire: '',
        AccesStructure: false,
        Email: '',
      },
      { PK_UUID: id('u3'), Initiales: 'adm', Nom: 'A', Passoire: 'x' },
    ];
    const plan = planifierTables(t, OPTIONS);
    expect(plan.Donnees.XUtilisateurs).toHaveLength(2);
    expect(plan.Donnees.XUtilisateurs[0]).toMatchObject({
      Passoire: '',
      Administrateur: true,
      AccesStructure: true,
    });
    expect(plan.Donnees.XUtilisateurs[1].Administrateur).toBe(false);
    expect([...plan.MotsDePasse]).toEqual([[id('u1'), 'secret']]);
    expect(JSON.stringify(plan.Donnees)).not.toContain('secret');
    expect(plan.Ignores[0].Libelle).toContain('compte déjà créé');
    expect(plan.Avertissements.join()).toContain('sans mot de passe');
  });

  it('dons : cerfaDon converti, membre retrouvé par nom et code postal, reçu 4D marqué', () => {
    const t = vides();
    t.Membres = [membre('m1', { Nom: 'MARTIN', Prenom: 'Lucie' })];
    t.Adresses = [{ PK_UUID: id('a1'), MembreUUID: id('m1'), CP: '68000' }];
    t.Donateurs = [
      {
        PK_UUID: id('d1'),
        Civilite: 'Madame',
        Nom: 'Martin',
        Prenom: 'Lucie',
        DateDuDon: '2025-05-01',
        Montant: 100,
        ImpressionCERFA: '2025-05-02',
        ID_Don: '7',
        cerfaDon: {
          Adresse: '1 rue',
          CP: '68000',
          Commune: 'Colmar',
          Cheque: 1,
          donManuel: 1,
          natureNumeraire: 1,
        },
      },
      {
        PK_UUID: id('d2'),
        Civilite: '',
        Nom: 'Société X',
        Prenom: '',
        Montant: 0,
        ID_Don: '8',
        cerfaDon: { natureAutres: 1, Cheque: 1 },
      },
    ];
    const [d1, d2] = planifierTables(t, OPTIONS).Donnees.Donateurs;
    expect(d1).toMatchObject({
      MembreUUID: id('m1'),
      Entreprise: false,
      ID_Don: '00007',
      Montant: '100.00',
      cerfaDon: {
        Adresse1: '1 rue',
        CP: '68000',
        Ville: 'Colmar',
        Nature: 'numeraire',
        Forme: 'manuel',
        TypePaiement: 'Chèque',
        Recu4D: '2025-05-02',
      },
    });
    expect(d2).toMatchObject({
      MembreUUID: null,
      Entreprise: true,
      cerfaDon: { Nature: 'autres', TypePaiement: '' },
    });
  });

  it('bureau : mandat vide écarté, date d’AG remplacée par celle qui élit', () => {
    const t = vides();
    t.CA = [
      {
        PK_UUID: id('vide'),
        DateDebut: null,
        DateFin: null,
        DateAG: null,
        Description: null,
      },
      {
        PK_UUID: id('c2'),
        DateDebut: '2024-06-01',
        DateFin: null,
        DateAG: '2025-06-01',
        Description: 'B',
      },
      {
        PK_UUID: id('c1'),
        DateDebut: '2023-06-01',
        DateFin: '2024-06-01',
        DateAG: '2024-06-01',
        Description: 'A',
      },
      {
        PK_UUID: id('c3'),
        DateDebut: '2025-11-10',
        DateFin: null,
        DateAG: '2025-11-03',
        Description: 'C',
      },
    ];
    t.CA_Membres = [
      {
        PK_UUID: id('p1'),
        CA_UUID: id('c1'),
        Nom: 'X',
        MembreUUID: id('supprime'),
      },
      { PK_UUID: id('p2'), CA_UUID: id('vide2') },
    ];
    const plan = planifierTables(t, OPTIONS);
    const ag = (n: string) =>
      plan.Donnees.CA.find((c) => c.PK_UUID === id(n))?.DateAG;
    expect(plan.Donnees.CA.map((c) => c.PK_UUID)).toEqual([
      id('c1'),
      id('c2'),
      id('c3'),
    ]);
    // c1 : premier mandat, AG qui élit inconnue → son début ; c2 : AG de c1 ; c3 : AG avant le début, gardée
    expect(ag('c1')).toEqual(new Date('2023-06-01'));
    expect(ag('c2')).toEqual(new Date('2024-06-01'));
    expect(ag('c3')).toEqual(new Date('2025-11-03'));
    expect(plan.Donnees.CA_Membres).toEqual([
      expect.objectContaining({ PK_UUID: id('p1'), MembreUUID: null }),
    ]);
  });

  it('groupes, messages et pièces jointes', () => {
    const t = vides();
    t.Membres = [membre('m1')];
    t.Groupes = [{ PK_UUID: id('g1'), Nom: 'Bénévoles' }];
    t.Associations = [
      { PK_UUID: id('s1'), MembreUUID: id('m1'), GroupeUUID: id('g1') },
      { PK_UUID: id('s2'), MembreUUID: id('m1'), GroupeUUID: id('g9') },
    ];
    t.Messages = [
      {
        PK_UUID: id('msg'),
        MembreUUID: id('m1'),
        ObjetMessage: 'Info',
        HeureEnvoi: 3600,
        NbPJ: 1,
      },
    ];
    t.Destinataires = [
      { PK_UUID: id('de'), MembreUUID: id('m1'), MessageUUID: id('msg') },
    ];
    t.Documents = [
      {
        PK_UUID: id('pj'),
        RefTable: 29,
        RefUUID: id('msg'),
        Nom: 'pj',
        Doc: 'fichiers/pj.pdf',
        Extension: '.pdf',
      },
    ];
    const D = planifierTables(t, OPTIONS).Donnees;
    expect(D.Associations).toHaveLength(1);
    expect(D.Messages[0]).toMatchObject({ HeureEnvoi: 3600, RefUUID: null });
    expect(D.Destinataires[0].Adresse).toBe('');
    expect(D.Documents[0]).toMatchObject({ RefTable: 29, RefUUID: id('msg') });
  });
});
