import type { Prisma } from '../generated/prisma/client';
import { normaliserTelephone } from '../membres/membres.regles';
import type { MotifExoneration, RegimeTVA } from '../parametres/tva.regles';
import { EMAIL_REGEX } from '../utilisateurs/utilisateurs.regles';
import type { Ligne } from './conversion-xdata';
import type { Fiche, Tables } from './tables-4d';

/**
 * Conversion des tables de 4D (export-reprise) en fiches du web, sans base : le service écrit le plan qui en sort.
 * Règles : docs/ANALYSE_REPRISE.md (décisions A à H et §7 du 25/12/2026). Identifiants de 4D gardés.
 * - Fiches qui ne valent rien sans leur parent (adresses, contacts, participations, associations, lignes) : non reprises si le parent manque.
 * - Pièces comptables (factures, règlements, caisse) : toujours reprises, lien vide si le parent manque.
 * - Fichiers (photos, documents) et mots de passe : listés à part, traités par le service (stockage, hachage, chiffrement).
 */

/** Régime de TVA repris de la fiche Configuration de 4D (voir conversion-xdata). */
export interface OptionsConversion {
  ExonerationTVA: RegimeTVA;
  MotifExoneration: MotifExoneration;
  /** Initiales des comptes déjà créés dans le web (celui qui lance la reprise compris) : l'utilisateur 4D de mêmes initiales n'est pas repris. */
  InitialesExistantes: string[];
}

/** Fichier de l'export à enregistrer, puis à noter dans la fiche. */
export interface FichierAReprendre {
  /** Chemin dans le dossier export-reprise (fichiers/…). */
  Source: string;
  Dossier: 'photos' | 'documents';
  /** Fiche qui recevra le chemin : Membres.Photo ou Documents.Doc. */
  Table: 'Membres' | 'Documents';
  PK_UUID: string;
}

export interface RIBAReprendre {
  /** Identifiant du membre (InfoBancaire.PK_UUID). */
  PK_UUID: string;
  Banque: string;
  IBAN: string;
  BIC: string;
}

export interface Donnees {
  XUtilisateurs: Prisma.XUtilisateursCreateManyInput[];
  Membres: Prisma.MembresCreateManyInput[];
  Adresses: Prisma.AdressesCreateManyInput[];
  Contacts: Prisma.ContactsCreateManyInput[];
  Interactions: Prisma.InteractionsCreateManyInput[];
  Activites: Prisma.ActivitesCreateManyInput[];
  Participations: Prisma.ParticipationsCreateManyInput[];
  Factures: Prisma.FacturesCreateManyInput[];
  LignesFacture: Prisma.LignesFactureCreateManyInput[];
  Reglements: Prisma.ReglementsCreateManyInput[];
  Caisse: Prisma.CaisseCreateManyInput[];
  Devis: Prisma.DevisCreateManyInput[];
  LignesDevis: Prisma.LignesDevisCreateManyInput[];
  Donateurs: Prisma.DonateursCreateManyInput[];
  CA: Prisma.CACreateManyInput[];
  CA_Membres: Prisma.CA_MembresCreateManyInput[];
  Groupes: Prisma.GroupesCreateManyInput[];
  Associations: Prisma.AssociationsCreateManyInput[];
  Messages: Prisma.MessagesCreateManyInput[];
  Destinataires: Prisma.DestinatairesCreateManyInput[];
  Documents: Prisma.DocumentsCreateManyInput[];
}

export interface PlanTables {
  Donnees: Donnees;
  /** Mots de passe de 4D, en clair (gardés ainsi par 4D) : à hacher à l'import, jamais écrits ailleurs. */
  MotsDePasse: Map<string, string>;
  /** RIB déchiffrés par 4D : à chiffrer à l'import. */
  RIB: RIBAReprendre[];
  Fichiers: FichierAReprendre[];
  /** Factures émises sans PDF : PDF reconstitué à l'import (décision 3 du §7). */
  PdfAReconstituer: string[];
  /** Factures AAAA-NNNNN émises sans sceau, dans l'ordre des numéros : scellées à l'import (décision 4 du §7). */
  ASceller: string[];
  Repris: Ligne[];
  Ignores: Ligne[];
  Avertissements: string[];
}

// Numéros de table de 4D (Documents.RefTable)
const TABLE_FACTURES = 16;
const TABLE_RECUS = 17;
const TABLE_BUREAU = 21;
const TABLE_MESSAGES = 29;
const TABLE_DEVIS = 30;
const TABLE_INTERACTIONS = 37;

const STATUT_EMISE = 2;
const NUMERO_WEB = /^\d{4}-\d{5}$/;

// --- Lecture prudente des valeurs de l'export

const texte = (v: unknown, max = 255): string =>
  (typeof v === 'string'
    ? v
    : typeof v === 'number' || typeof v === 'boolean'
      ? String(v)
      : ''
  ).slice(0, max);

/** Texte long facultatif : vide → null. */
const texteLibre = (v: unknown): string | null => texte(v, 1_000_000) || null;

const oui = (v: unknown): boolean => v === true || v === 1;

const entier = (v: unknown): number => {
  const n = Math.trunc(Number(v));
  return Number.isFinite(n) ? n : 0;
};

/** Montant numeric(12,2), arrondi au centime, en texte (pas de nombre à virgule flottante). */
const montant = (v: unknown): string =>
  (Math.round((Number(v) || 0) * 100) / 100).toFixed(2);

const taux = (v: unknown): string => String(Number(v) || 0);

/** Date AAAA-MM-JJ réelle (pas de 30 février) ; sinon null. */
export function lireDateExport(v: unknown): Date | null {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v) ? d : null;
}
const date = lireDateExport;

const uuid = (v: unknown): string | null =>
  typeof v === 'string' && /^[0-9A-F]{32}$/.test(v) ? v : null;

const cle = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/gi, '')
    .toLowerCase();

/** Rang (1, 2…) de chaque fiche parmi celles du même parent, dans l'ordre de 4D. */
function rangs(fiches: Fiche[], parent: string): Map<string, number> {
  const compte = new Map<string, number>();
  const rang = new Map<string, number>();
  for (const f of fiches) {
    const p = texte(f[parent]);
    const n = (compte.get(p) ?? 0) + 1;
    compte.set(p, n);
    rang.set(f.PK_UUID as string, n);
  }
  return rang;
}

/** Construit le plan de reprise des tables. */
export function planifierTables(
  t: Tables,
  options: OptionsConversion,
): PlanTables {
  const plan: PlanTables = {
    Donnees: {
      XUtilisateurs: [],
      Membres: [],
      Adresses: [],
      Contacts: [],
      Interactions: [],
      Activites: [],
      Participations: [],
      Factures: [],
      LignesFacture: [],
      Reglements: [],
      Caisse: [],
      Devis: [],
      LignesDevis: [],
      Donateurs: [],
      CA: [],
      CA_Membres: [],
      Groupes: [],
      Associations: [],
      Messages: [],
      Destinataires: [],
      Documents: [],
    },
    MotsDePasse: new Map(),
    RIB: [],
    Fichiers: [],
    PdfAReconstituer: [],
    ASceller: [],
    Repris: [],
    Ignores: [],
    Avertissements: [],
  };
  const D = plan.Donnees;
  const ignores = new Map<string, number>();
  const ignorer = (raison: string, n = 1) =>
    n > 0 && ignores.set(raison, (ignores.get(raison) ?? 0) + n);
  /** Avertissement compté : « 3 e-mails invalides… » */
  const signales = new Map<string, number>();
  const signaler = (message: string, n = 1) =>
    n > 0 && signales.set(message, (signales.get(message) ?? 0) + n);
  const avertir = (m: string) => plan.Avertissements.push(m);

  const ids = (nom: keyof Tables) => new Set(t[nom].map((f) => f.PK_UUID));
  const membres = ids('Membres');
  const activites = ids('Activites');
  const factures = ids('Factures');
  const reglements = ids('Reglements');
  const donateurs = ids('Donateurs');
  const devis = ids('Devis');
  const groupes = ids('Groupes');
  const messages = ids('Messages');
  const interactions = ids('Interactions');

  /** TVA d'une activité ou d'une ligne de 4D (pas de motif dans 4D) : motif déduit du régime pour un taux 0. */
  const tva = (v: unknown): { TauxTVA: string; MotifTVA: string } => {
    const tx = Number(v) || 0;
    if (tx !== 0) return { TauxTVA: taux(tx), MotifTVA: '' };
    const MotifTVA =
      options.ExonerationTVA === '293B'
        ? '293B'
        : options.ExonerationTVA === '261' || options.ExonerationTVA === 'mixte'
          ? options.MotifExoneration
          : '';
    return { TauxTVA: '0', MotifTVA };
  };
  let sansMotif = 0;

  // --- Utilisateurs (décision B1)
  for (const f of t.XUtilisateurs) {
    const Initiales = texte(f.Initiales, 5);
    if (options.InitialesExistantes.some((i) => cle(i) === cle(Initiales))) {
      ignorer(
        `Utilisateur 4D aux initiales d'un compte déjà créé dans Simply Asso Web (${Initiales}) : ce compte est gardé`,
      );
      continue;
    }
    if (
      D.XUtilisateurs.some((u) => cle(u.Initiales ?? '') === cle(Initiales))
    ) {
      ignorer(`Utilisateur 4D aux initiales déjà reprises (${Initiales})`);
      continue;
    }
    const mdp = typeof f.Passoire === 'string' ? f.Passoire : '';
    if (mdp) plan.MotsDePasse.set(f.PK_UUID as string, mdp);
    else
      signaler(
        'Utilisateurs 4D sans mot de passe : repris sans mot de passe utilisable (« mot de passe oublié » ou administrateur)',
      );
    if (!texte(f.Email))
      signaler(
        'Utilisateurs 4D sans e-mail : « mot de passe oublié » impossible pour eux',
      );
    D.XUtilisateurs.push({
      PK_UUID: f.PK_UUID as string,
      Nom: texte(f.Nom, 50),
      Prenom: texte(f.Prenom, 25),
      Initiales,
      Passoire: '',
      Anniversaire: texte(f.Anniversaire, 5),
      Mec: oui(f.Mec),
      NomJeuneFille: texte(f.NomJeuneFille, 50),
      Email: texte(f.Email),
      MotsClefs: null,
      ID4DUtilisateur: entier(f.ID4DUtilisateur),
      AccesStructure: oui(f.AccesStructure),
      Administrateur: oui(f.AccesStructure),
    });
  }

  // --- Membres
  let famillesRemises = 0;
  for (const f of t.Membres) {
    const id = f.PK_UUID as string;
    const lien = (v: unknown) => {
      const u = uuid(v);
      if (u && membres.has(u)) return u;
      if (texte(v) !== '') famillesRemises++;
      return id;
    };
    if (!texte(f.Nom).trim() && !texte(f.Entreprise).trim())
      signaler('Membres sans nom ni entreprise (repris tels quels)');
    const photo = texte(f.Photo, 1024);
    if (photo) {
      plan.Fichiers.push({
        Source: photo,
        Dossier: 'photos',
        Table: 'Membres',
        PK_UUID: id,
      });
    }
    D.Membres.push({
      PK_UUID: id,
      Regroupement: lien(f.Regroupement),
      Nom: texte(f.Nom),
      Prenom: texte(f.Prenom),
      Civilite: oui(f.Civilite),
      Actif: oui(f.Actif),
      DatedeNaissance: date(f.DatedeNaissance),
      DateInscription: date(f.DateInscription),
      DateSortie: date(f.DateSortie),
      EstUnProspect: oui(f.EstUnProspect),
      TypeProspect: texteLibre(f.TypeProspect),
      Notes: texteLibre(f.Notes),
      Photo: null,
      Entreprise: texte(f.Entreprise),
      SIREN: '',
      Licence: texte(f.Licence),
      DroitImage: oui(f.DroitImage),
      Assurance: oui(f.Assurance),
      CM: oui(f.CM),
      Famille: lien(f.Famille),
      DateSuppression: null,
    });
  }
  signaler(
    'Rattachements (« Facturation à », « Associé à ») vers un membre disparu : membre rattaché à lui-même',
    famillesRemises,
  );

  // --- Adresses : première de chaque membre = courrier et facturation
  const avecAdresse = new Set<string>();
  for (const f of t.Adresses) {
    const m = uuid(f.MembreUUID);
    if (!m || !membres.has(m)) {
      ignorer('Adresses de membres supprimés dans 4D');
      continue;
    }
    const premiere = !avecAdresse.has(m);
    avecAdresse.add(m);
    D.Adresses.push({
      PK_UUID: f.PK_UUID as string,
      MembreUUID: m,
      Adresse1: texte(f.Adresse1),
      Adresse2: texte(f.Adresse2),
      CP: texte(f.CP, 10),
      Ville: texte(f.Ville, 50),
      Pays: texte(f.Pays, 30),
      DefautCourrier: premiere,
      DefautFacturation: premiere,
    });
  }

  // --- Contacts : téléphones remis en forme, un seul principal par type
  const principaux = new Set<string>();
  for (const f of t.Contacts) {
    const m = uuid(f.MembreUUID);
    if (!m || !membres.has(m)) {
      ignorer('Contacts de membres supprimés dans 4D');
      continue;
    }
    const Nature = texte(f.Nature);
    let Coordonnee = texte(f.Coordonnee);
    if (/^t[ée]l/i.test(Nature) && Coordonnee.trim()) {
      const forme = normaliserTelephone(Coordonnee);
      if (forme) Coordonnee = forme;
      else signaler('Téléphones non reconnus (gardés tels quels)');
    } else if (/mail/i.test(Nature) && !EMAIL_REGEX.test(Coordonnee.trim())) {
      signaler('E-mails invalides (gardés tels quels)');
    }
    const type = /^t[ée]l/i.test(Nature)
      ? 'Tél'
      : /mail/i.test(Nature)
        ? 'Mail'
        : 'Autre';
    let Principal = oui(f.Principal);
    if (Principal && principaux.has(`${m}/${type}`)) {
      Principal = false;
      signaler(
        "Contacts principaux en trop (un seul par type : le premier l'est resté)",
      );
    }
    if (Principal) principaux.add(`${m}/${type}`);
    D.Contacts.push({
      PK_UUID: f.PK_UUID as string,
      Nature,
      Coordonnee,
      Principal,
      MembreUUID: m,
    });
  }

  // --- RIB (déchiffrés par 4D)
  for (const f of t.InfoBancaire) {
    const id = f.PK_UUID as string;
    const infos = (f.Infos ?? {}) as Record<string, unknown>;
    if (!membres.has(id)) {
      ignorer('RIB de membres supprimés dans 4D');
    } else if (infos.Erreur || !texte(infos.IBAN)) {
      ignorer('RIB illisibles dans 4D (non déchiffrés)');
    } else {
      plan.RIB.push({
        PK_UUID: id,
        Banque: texte(infos.Banque),
        IBAN: texte(infos.IBAN).replace(/\s/g, '').toUpperCase(),
        BIC: texte(infos.BIC).replace(/\s/g, '').toUpperCase(),
      });
    }
  }

  // --- Interactions
  for (const f of t.Interactions) {
    const m = uuid(f.MembreUUID);
    if (!m || !membres.has(m)) {
      ignorer('Interactions de membres supprimés dans 4D');
      continue;
    }
    D.Interactions.push({
      PK_UUID: f.PK_UUID as string,
      MembreUUID: m,
      Quand: date(f.Quand),
      Sujet: texte(f.Sujet),
      Commentaire: texteLibre(f.Commentaire),
      Nature: texte(f.Nature),
    });
  }

  // --- Activités
  for (const f of t.Activites) {
    const v = tva(f.TauxTVA);
    if (v.TauxTVA === '0' && !v.MotifTVA) sansMotif++;
    D.Activites.push({
      PK_UUID: f.PK_UUID as string,
      Code: texte(f.Code, 10),
      Description: texte(f.Description),
      Tarif: montant(f.Tarif),
      ...v,
      Prestation: oui(f.Prestation),
      DateDebut: date(f.DateDebut),
      DateFin: date(f.DateFin),
      Duree: entier(f.Duree),
    });
  }

  // --- Participations
  for (const f of t.Participations) {
    const m = uuid(f.MembreUUID);
    const a = uuid(f.ActiviteUUID);
    if (!m || !membres.has(m)) {
      ignorer('Participations de membres supprimés dans 4D');
      continue;
    }
    if (!a || !activites.has(a)) {
      ignorer('Participations à des activités supprimées dans 4D');
      continue;
    }
    D.Participations.push({
      PK_UUID: f.PK_UUID as string,
      MembreUUID: m,
      ActiviteUUID: a,
      Present: oui(f.Present),
      Detail: texteLibre(f.Detail),
      DatePresta: date(f.DatePresta),
    });
  }

  // --- Documents valables (avant les factures : PDF manquants)
  const pdfFacture = new Set<string>();
  for (const f of t.Documents) {
    const RefTable = entier(f.RefTable);
    const ref = uuid(f.RefUUID);
    const doc = texte(f.Doc, 1024);
    const parent =
      RefTable === TABLE_FACTURES
        ? factures
        : RefTable === TABLE_DEVIS
          ? devis
          : RefTable === TABLE_MESSAGES
            ? messages
            : RefTable === TABLE_INTERACTIONS
              ? interactions
              : null;
    if (!doc) {
      ignorer('Documents vides dans 4D (sans fichier)');
      continue;
    }
    if (parent && (!ref || !parent.has(ref))) {
      ignorer('Documents dont la fiche a été supprimée dans 4D');
      continue;
    }
    if (
      ![
        TABLE_FACTURES,
        TABLE_RECUS,
        TABLE_BUREAU,
        TABLE_MESSAGES,
        TABLE_DEVIS,
        TABLE_INTERACTIONS,
      ].includes(RefTable)
    )
      signaler(`Documents d'une table 4D inconnue du web (repris sans écran)`);
    const Nom = texte(f.Nom);
    if (RefTable === TABLE_FACTURES && ref && !/_imp$/i.test(Nom))
      pdfFacture.add(ref);
    D.Documents.push({
      PK_UUID: f.PK_UUID as string,
      RefTable,
      RefUUID: ref,
      Nom,
      Doc: null,
      Extension: texte(f.Extension),
    });
    plan.Fichiers.push({
      Source: doc,
      Dossier: 'documents',
      Table: 'Documents',
      PK_UUID: f.PK_UUID as string,
    });
  }

  // --- Factures (décision D1 : telles quelles, figées dès le statut 2)
  const numeros = new Map<string, number>();
  for (const f of t.Factures) {
    const id = f.PK_UUID as string;
    const m = uuid(f.MembreUUID);
    const Statut = entier(f.Statut);
    const IDFacture = texte(f.IDFacture);
    const Checksum = texte(f.Checksum);
    const emise = Statut >= STATUT_EMISE && !/^brouillon/i.test(IDFacture);
    numeros.set(IDFacture, (numeros.get(IDFacture) ?? 0) + 1);
    if (!m || !membres.has(m))
      signaler('Factures de membres supprimés dans 4D (reprises sans membre)');
    if (emise && !pdfFacture.has(id)) plan.PdfAReconstituer.push(id);
    if (emise && NUMERO_WEB.test(IDFacture) && !Checksum)
      plan.ASceller.push(id);
    if (emise && !Checksum && !NUMERO_WEB.test(IDFacture))
      signaler(
        'Factures émises sans sceau dans 4D, à l’ancien format de numéro (hors contrôle des sceaux)',
      );
    if (!emise && Statut >= 1 && IDFacture && !/^brouillon/i.test(IDFacture))
      signaler(
        'Brouillons de 4D déjà numérotés (renumérotés par le web à leur émission)',
      );
    D.Factures.push({
      PK_UUID: id,
      MembreUUID: m && membres.has(m) ? m : null,
      DateEmission: date(f.DateEmission),
      Statut,
      IDinterne: entier(f.IDinterne),
      IDFacture,
      QuittanceNumero: entier(f.QuittanceNumero),
      dateQuittance: date(f.dateQuittance),
      TotalHT: montant(f.TotalHT),
      Remarque: texteLibre(f.Remarque),
      Checksum,
      TotalTVA: montant(f.TotalTVA),
      RemiseCalculee: montant(f.RemiseCalculee),
      Acompte: montant(f.Acompte),
      Remise: montant(f.Remise),
      Reouverture: date(f.Reouverture),
      Reouv_commentaire: texte(f.Reouv_commentaire),
      // 4D : 0 = facture ordinaire
      Type: entier(f.Type) || 380,
      FactureOrigineUUID: null,
      DevisUUID: null,
      DeduiteDansUUID: null,
    });
  }
  plan.ASceller.sort((a, b) => {
    const n = (id: string) =>
      texte(t.Factures.find((f) => f.PK_UUID === id)?.IDFacture);
    return n(a).localeCompare(n(b));
  });
  signaler(
    'Numéros de facture en double dans 4D (gardés : le web ne numérote que la suite AAAA-NNNNN)',
    [...numeros.values()].filter((n) => n > 1).length,
  );

  // --- Lignes de facture : Ordre = rang dans 4D
  const ordreLF = rangs(t.LignesFacture, 'FactureUUID');
  for (const f of t.LignesFacture) {
    const p = uuid(f.FactureUUID);
    if (!p || !factures.has(p)) {
      ignorer('Lignes de factures supprimées dans 4D');
      continue;
    }
    const v = tva(f.TauxTVA);
    D.LignesFacture.push({
      PK_UUID: f.PK_UUID as string,
      FactureUUID: p,
      CodeActivite: texte(f.CodeActivite),
      Description: texte(f.Description, 1_000_000),
      Quantite: entier(f.Quantite),
      MontantHT: montant(f.MontantHT),
      ...v,
      Ordre: ordreLF.get(f.PK_UUID as string) ?? 1,
    });
  }

  // --- Caisse : lien gardé vers un règlement, une facture (acompte) ou un don
  const imputationCaisse = new Map<string, string>();
  for (const f of t.Caisse) {
    let lien = uuid(f.ReglementUUID);
    if (
      lien &&
      !reglements.has(lien) &&
      !factures.has(lien) &&
      !donateurs.has(lien)
    ) {
      signaler(
        'Mouvements de caisse liés à une pièce supprimée dans 4D (lien retiré)',
      );
      lien = null;
    }
    const CodeImputation = texte(f.CodeImputation);
    if (lien && reglements.has(lien) && !imputationCaisse.has(lien))
      imputationCaisse.set(lien, CodeImputation);
    if (!date(f.DateEmission)) signaler('Mouvements de caisse sans date');
    if (!texte(f.TypePaiement))
      signaler('Mouvements de caisse sans mode de paiement');
    // Date de vérification saisie sans vérification (ni case, ni sceau) : le web figerait le mouvement
    // et son contrôle le dirait « vérifié hors du logiciel » ; il reste modifiable, comme dans 4D
    const verifie4D = oui(f.Verifie) || texte(f.Checksum) !== '';
    if (!verifie4D && date(f.DateCloture))
      signaler(
        'Mouvements de caisse avec une date de vérification, mais ni vérifiés ni scellés dans 4D (date retirée : ils restent modifiables)',
      );
    D.Caisse.push({
      PK_UUID: f.PK_UUID as string,
      ReglementUUID: lien,
      DateEmission: date(f.DateEmission),
      Description: texte(f.Description, 1_000_000),
      MontantHT: montant(f.MontantHT),
      MontantTVA: montant(f.MontantTVA),
      MontantTTC: montant(f.MontantTTC),
      CodeImputation,
      Recette: oui(f.Recette),
      DateCloture: verifie4D ? date(f.DateCloture) : null,
      Verifie: oui(f.Verifie),
      RangVerification: null,
      AnnuleUUID: null,
      Checksum: texte(f.Checksum),
      PieceNumero: texte(f.PieceNumero),
      CotisationSociale: oui(f.CotisationSociale),
      TypePaiement: texte(f.TypePaiement),
      NumeroCheque: texte(f.NumeroCheque),
    });
  }

  // --- Règlements (décision E1 : imputation de la caisse ; orphelins repris sans facture)
  const montantCaisse = new Map<string, number>();
  for (const f of t.Caisse) {
    const r = uuid(f.ReglementUUID);
    if (r && reglements.has(r))
      montantCaisse.set(
        r,
        (montantCaisse.get(r) ?? 0) + (Number(f.MontantTTC) || 0),
      );
  }
  for (const f of t.Reglements) {
    const id = f.PK_UUID as string;
    const p = uuid(f.FactureUUID);
    if (!p || !factures.has(p))
      signaler(
        'Règlements de factures supprimées dans 4D (repris sans facture)',
      );
    let CodeImputation = texte(f.CodeImputation);
    const enCaisse = imputationCaisse.get(id);
    if (enCaisse !== undefined && enCaisse !== CodeImputation) {
      signaler(
        "Règlements à l'imputation différente de leur mouvement de caisse (celle de la caisse est reprise)",
      );
      CodeImputation = enCaisse;
    }
    const mc = montantCaisse.get(id);
    if (mc !== undefined && montant(mc) !== montant(f.Montant))
      signaler(
        'Règlements au montant différent de leur mouvement de caisse (gardés tels quels)',
      );
    const quand = date(f.DateEmission);
    if (quand && quand.getUTCFullYear() > new Date().getUTCFullYear() + 1)
      signaler(
        'Règlements datés dans un futur lointain (date gardée, à corriger)',
      );
    D.Reglements.push({
      PK_UUID: id,
      FactureUUID: p && factures.has(p) ? p : null,
      DateCloture: date(f.DateCloture),
      TypePaiement: texte(f.TypePaiement),
      Montant: montant(f.Montant),
      RecuEspece: texte(f.RecuEspece),
      NumeroCheque: texte(f.NumeroCheque),
      Banque: texte(f.Banque),
      CotisationSociale: oui(f.CotisationSociale),
      CodeImputation,
      DateEmission: quand,
      AnnuleUUID: null,
    });
  }

  // --- Devis et lignes
  for (const f of t.Devis) {
    const m = uuid(f.MembreUUID);
    if (!m || !membres.has(m))
      signaler('Devis de membres supprimés dans 4D (repris sans membre)');
    D.Devis.push({
      PK_UUID: f.PK_UUID as string,
      MembreUUID: m && membres.has(m) ? m : null,
      DateEmission: date(f.DateEmission),
      Statut: entier(f.Statut),
      Remarque: texteLibre(f.Remarque),
      TotalHT: montant(f.TotalHT),
      TotalTVA: montant(f.TotalTVA),
      IDDevis: texte(f.IDDevis),
      ValidTo: date(f.ValidTo),
      Remise: montant(f.Remise),
      RemiseCalculee: montant(f.RemiseCalculee),
    });
  }
  const ordreLD = rangs(t.LignesDevis, 'DevisUUID');
  for (const f of t.LignesDevis) {
    const p = uuid(f.DevisUUID);
    if (!p || !devis.has(p)) {
      ignorer('Lignes de devis supprimés dans 4D');
      continue;
    }
    D.LignesDevis.push({
      PK_UUID: f.PK_UUID as string,
      DevisUUID: p,
      CodeActivite: texte(f.CodeActivite),
      Description: texte(f.Description, 1_000_000),
      Quantite: entier(f.Quantite),
      MontantHT: montant(f.MontantHT),
      ...tva(f.TauxTVA),
      Ordre: ordreLD.get(f.PK_UUID as string) ?? 1,
    });
  }

  // --- Dons (cerfaDon de 4D → format web ; décision F1)
  const cpMembre = new Map<string, Set<string>>();
  for (const a of t.Adresses) {
    const m = texte(a.MembreUUID);
    if (!cpMembre.has(m)) cpMembre.set(m, new Set());
    cpMembre.get(m)!.add(cle(texte(a.CP)));
  }
  for (const f of t.Donateurs) {
    const c = (f.cerfaDon ?? {}) as Record<string, unknown>;
    const coche = (k: string) => Number(c[k]) === 1 || c[k] === true;
    const Entreprise = !texte(f.Civilite).trim() && !texte(f.Prenom).trim();
    const paiement = coche('Espece')
      ? 'Espèce'
      : coche('Cheque')
        ? 'Chèque'
        : coche('Virement')
          ? 'Virement'
          : '';
    const Nature = coche('natureNumeraire')
      ? 'numeraire'
      : coche('natureTitre')
        ? 'titres'
        : coche('natureAutres')
          ? 'autres'
          : paiement
            ? 'numeraire'
            : 'autres';
    if (Nature !== 'numeraire' && paiement)
      signaler(
        'Dons de 4D en nature mais avec un mode de paiement coché (nature gardée, à vérifier)',
      );
    if (Nature === 'autres')
      signaler('Dons en nature sans description (à compléter avant le reçu)');
    const Forme = coche('Authentique')
      ? 'authentique'
      : coche('Seing')
        ? 'seing'
        : coche('donAutres')
          ? 'autres'
          : 'manuel';
    const CP = texte(c.CP, 10);
    // Membre retrouvé : même nom et prénom, et ce code postal dans ses adresses (un seul candidat)
    const candidats = t.Membres.filter(
      (m) =>
        cle(texte(m.Nom)) === cle(texte(f.Nom)) &&
        cle(texte(m.Prenom)) === cle(texte(f.Prenom)) &&
        (!CP ||
          cpMembre.get(texte(m.Regroupement))?.has(cle(CP)) ||
          cpMembre.get(m.PK_UUID as string)?.has(cle(CP))),
    );
    const recu4D = date(f.ImpressionCERFA);
    D.Donateurs.push({
      PK_UUID: f.PK_UUID as string,
      Civilite: Entreprise ? '' : texte(f.Civilite),
      Nom: texte(f.Nom),
      Prenom: Entreprise ? '' : texte(f.Prenom),
      DateDuDon: date(f.DateDuDon),
      Montant: montant(f.Montant),
      ImpressionCERFA: recu4D,
      cerfaDon: {
        FormeJuridique: '',
        SIREN: '',
        Email: '',
        Adresse1: texte(c.Adresse),
        Adresse2: '',
        CP,
        Ville: texte(c.Commune),
        Pays: 'France',
        Nature,
        Forme,
        Detail: '',
        TypePaiement: Nature === 'numeraire' ? paiement : '',
        NumeroCheque: '',
        ...(recu4D && { Recu4D: recu4D.toISOString().slice(0, 10) }),
      },
      Checksum: texte(f.Checksum),
      ID_Don: texte(f.ID_Don).padStart(5, '0'),
      Entreprise,
      MembreUUID:
        candidats.length === 1 ? (candidats[0].PK_UUID as string) : null,
      RecuUUID: null,
    });
  }

  // --- Bureau : fiches vides écartées ; date d'AG = celle qui élit (décision du 24/12/2026)
  const personnes = new Set(t.CA_Membres.map((p) => texte(p.CA_UUID)));
  const mandats = t.CA.filter((f) => {
    const vide =
      !date(f.DateDebut) &&
      !date(f.DateFin) &&
      !date(f.DateAG) &&
      !texte(f.Description).trim() &&
      !personnes.has(f.PK_UUID as string);
    if (vide) ignorer('Mandats vides dans 4D');
    return !vide;
  }).sort((a, b) =>
    texte(a.DateDebut || '0000').localeCompare(texte(b.DateDebut || '0000')),
  );
  mandats.forEach((f, i) => {
    const debut = date(f.DateDebut);
    const ag = date(f.DateAG);
    let DateAG = ag;
    // 4D (CA_DupliquerCA) : l'AG qui termine le mandat ; une AG avant le début est déjà celle qui l'élit
    if (ag && debut && ag > debut) {
      DateAG = i > 0 ? date(mandats[i - 1].DateAG) : debut;
      signaler(
        "Mandats dont la date d'AG de 4D (AG qui termine) est remplacée par celle qui les élit",
      );
    }
    D.CA.push({
      PK_UUID: f.PK_UUID as string,
      DateDebut: debut,
      DateFin: date(f.DateFin),
      DateAG,
      Description: texteLibre(f.Description),
      DateDeclaration: null,
      DateRecepisse: null,
    });
  });
  const mandatsRepris = new Set(D.CA.map((c) => c.PK_UUID));
  for (const f of t.CA_Membres) {
    const ca = uuid(f.CA_UUID);
    if (!ca || !mandatsRepris.has(ca)) {
      ignorer('Personnes de mandats supprimés dans 4D');
      continue;
    }
    const m = uuid(f.MembreUUID);
    D.CA_Membres.push({
      PK_UUID: f.PK_UUID as string,
      CA_UUID: ca,
      Civilite: texteLibre(f.Civilite),
      Nom: texteLibre(f.Nom),
      Prenom: texteLibre(f.Prenom),
      Fonction: texteLibre(f.Fonction),
      MembreUUID: m && membres.has(m) ? m : null,
    });
  }

  // --- Groupes (décision G1)
  for (const f of t.Groupes)
    D.Groupes.push({ PK_UUID: f.PK_UUID as string, Nom: texte(f.Nom) });
  for (const f of t.Associations) {
    const m = uuid(f.MembreUUID);
    const g = uuid(f.GroupeUUID);
    if (!m || !membres.has(m) || !g || !groupes.has(g)) {
      ignorer(
        'Appartenances à un groupe dont le membre ou le groupe a été supprimé dans 4D',
      );
      continue;
    }
    D.Associations.push({
      PK_UUID: f.PK_UUID as string,
      MembreUUID: m,
      GroupeUUID: g,
    });
  }

  // --- Messages envoyés (historique)
  for (const f of t.Messages) {
    const m = uuid(f.MembreUUID);
    D.Messages.push({
      PK_UUID: f.PK_UUID as string,
      MembreUUID: m && membres.has(m) ? m : null,
      Texte: texteLibre(f.Texte),
      ObjetMessage: texte(f.ObjetMessage),
      DateEnvoi: date(f.DateEnvoi),
      HeureEnvoi: entier(f.HeureEnvoi),
      EnvoiRealise: oui(f.EnvoiRealise),
      NbPJ: entier(f.NbPJ),
      RefUUID: null,
    });
  }
  for (const f of t.Destinataires) {
    const msg = uuid(f.MessageUUID);
    if (!msg || !messages.has(msg)) {
      ignorer('Destinataires de messages supprimés dans 4D');
      continue;
    }
    const m = uuid(f.MembreUUID);
    D.Destinataires.push({
      PK_UUID: f.PK_UUID as string,
      MembreUUID: m && membres.has(m) ? m : null,
      MessageUUID: msg,
      onError: oui(f.onError),
      Adresse: '',
    });
  }

  if (sansMotif)
    avertir(
      `${sansMotif} activité(s) à 0 % sans motif d'exonération (régime « aucune ») : à corriger dans la fiche de l'activité.`,
    );
  if (plan.PdfAReconstituer.length)
    avertir(
      `${plan.PdfAReconstituer.length} facture(s) émise(s) sans PDF dans 4D : un PDF « Reconstitution d'une facture de Simply Asso 4D » sera produit (adresse du jour de la reprise).`,
    );
  if (plan.ASceller.length)
    avertir(
      `${plan.ASceller.length} facture(s) au format AAAA-NNNNN émise(s) sans sceau dans 4D : scellée(s) à la reprise.`,
    );
  for (const [message, n] of signales) avertir(`${n} — ${message}.`);

  const libelles: [keyof Donnees, string][] = [
    ['XUtilisateurs', 'Utilisateurs'],
    ['Membres', 'Membres'],
    ['Adresses', 'Adresses'],
    ['Contacts', 'Contacts'],
    ['Interactions', 'Interactions'],
    ['Activites', 'Activités'],
    ['Participations', 'Participations'],
    ['Factures', 'Factures et avoirs'],
    ['LignesFacture', 'Lignes de factures'],
    ['Reglements', 'Règlements'],
    ['Caisse', 'Mouvements de caisse'],
    ['Devis', 'Devis'],
    ['LignesDevis', 'Lignes de devis'],
    ['Donateurs', 'Dons'],
    ['CA', 'Mandats du bureau'],
    ['CA_Membres', 'Personnes des mandats'],
    ['Groupes', 'Groupes'],
    ['Associations', 'Appartenances aux groupes'],
    ['Messages', 'Messages envoyés'],
    ['Destinataires', 'Destinataires des messages'],
    ['Documents', 'Documents'],
  ];
  plan.Repris = [
    ...libelles.map(([k, Libelle]) => ({ Libelle, Nombre: D[k].length })),
    { Libelle: 'RIB', Nombre: plan.RIB.length },
    {
      Libelle: 'Photos des membres',
      Nombre: plan.Fichiers.filter((f) => f.Dossier === 'photos').length,
    },
  ].filter((l) => l.Nombre > 0);
  plan.Ignores = [...ignores.entries()]
    .map(([Libelle, Nombre]) => ({ Libelle, Nombre }))
    .sort((a, b) => b.Nombre - a.Nombre);
  return plan;
}
