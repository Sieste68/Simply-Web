export interface Utilisateur {
  PK_UUID: string;
  Initiales: string;
  Nom: string;
  Prenom: string;
  Email: string;
  /** Gère les utilisateurs et les réglages sensibles. */
  Administrateur: boolean;
  /** Peut corriger la caisse quand l'option de Contrôle des sceaux la réserve. */
  Corrections: boolean;
}

export interface MembreListe {
  PK_UUID: string;
  NomComplet: string;
  Nom: string;
  Prenom: string;
  Entreprise: string;
  /** Vrai pour Monsieur. */
  Civilite: boolean;
  TypeProspect: string | null;
  DatedeNaissance: string | null;
  DateInscription: string | null;
  Licence: string;
  CM: boolean;
  Assurance: boolean;
  DroitImage: boolean;
  SIREN: string;
  /** Prospect seulement ; vide sinon. */
  SIRET: string;
  NumTVA: string;
  /** Adresse de courrier (celle du membre « Facturation à »). */
  Adresse: {
    Adresse1: string;
    Adresse2: string;
    CP: string;
    Ville: string;
    Pays: string;
  } | null;
  Actif: boolean;
  EstUnProspect: boolean;
  DateSortie: string | null;
  /** Téléphone principal, puis e-mail principal. */
  Contacts: string[];
  /** Nom du membre « Facturation à » quand les contacts sont les siens. */
  ContactsDe: string | null;
  /** Téléphone et e-mail principaux, pris comme `Contacts`. */
  Telephone: string | null;
  Email: string | null;
  Ville: string | null;
  /** Noms des membres de rattachement ; null s'il n'est rattaché qu'à lui-même. */
  FactureA: string | null;
  AssocieA: string | null;
  /** Noms des groupes du membre. */
  Groupes: string[];
  /** Factures émises non soldées dont la fiche est le payeur ; null s'il n'y en a pas. */
  Impayes: { Nombre: number; Reste: number } | null;
}

/** Membre de la liste en détail (GET /membres/details), pour l'impression et l'export. */
export interface MembreDetail {
  PK_UUID: string;
  NomComplet: string;
  Nom: string;
  Prenom: string;
  Entreprise: string;
  Civilite: boolean;
  SIREN: string;
  SIRET: string;
  NumTVA: string;
  Actif: boolean;
  EstUnProspect: boolean;
  TypeProspect: string | null;
  DatedeNaissance: string | null;
  DateInscription: string | null;
  DateSortie: string | null;
  Licence: string;
  CM: boolean;
  Assurance: boolean;
  DroitImage: boolean;
  PhotoEnregistree: boolean;
  Adresse: {
    Adresse1: string;
    Adresse2: string;
    CP: string;
    Ville: string;
    Pays: string;
  } | null;
  Contacts: { Nature: string; Coordonnee: string; Principal: boolean }[];
  ContactsDe: string | null;
  FactureA: string | null;
  AssocieA: string | null;
  /** Noms des groupes du membre. */
  Groupes: string[];
  /** Factures émises non soldées dont la fiche est le payeur ; null s'il n'y en a pas. */
  Impayes: { Nombre: number; Reste: number } | null;
}

export interface Lien {
  PK_UUID: string;
  NomComplet: string;
}

export interface Adresse {
  PK_UUID: string;
  Adresse1: string;
  Adresse2: string;
  CP: string;
  Ville: string;
  Pays: string;
  DefautCourrier: boolean;
  DefautFacturation: boolean;
}

export interface Contact {
  PK_UUID: string;
  Nature: string;
  Coordonnee: string;
  Principal: boolean;
}

/** Dates au format AAAA-MM-JJ. */
export interface FicheMembre {
  PK_UUID: string;
  NomComplet: string;
  Nom: string;
  Prenom: string;
  Entreprise: string;
  /** Vrai = Monsieur, faux = Madame. */
  Civilite: boolean;
  Actif: boolean;
  EstUnProspect: boolean;
  TypeProspect: string | null;
  DatedeNaissance: string | null;
  DateInscription: string | null;
  DateSortie: string | null;
  Notes: string | null;
  /** Client entreprise ; vide s'il est inconnu. */
  SIREN: string;
  /** Prospect seulement (organisme public : Chorus Pro) ; vide sinon. */
  SIRET: string;
  /** N° de TVA intracommunautaire, prospect seulement ; vide sinon. */
  NumTVA: string;
  Licence: string;
  DroitImage: boolean;
  Assurance: boolean;
  CM: boolean;
  FactureA: Lien | null;
  AssocieA: Lien | null;
  NbFamille: number;
  /** Documents de la fiche elle-même (onglet Documents). */
  NbDocuments: number;
  /** Factures émises pas encore soldées, hors avoirs (celles du « Facturation à »). */
  NbFacturesAPayer: number;
  RibEnregistre: boolean;
  PhotoEnregistree: boolean;
  Adresses: Adresse[];
  Contacts: Contact[];
}

export interface Activite {
  PK_UUID: string;
  Code: string;
  Description: string;
  Tarif: number;
  /** En pourcentage : 20 pour 20 %. */
  TauxTVA: number;
  /** Motif d'exonération ; vide si le taux s'applique. */
  MotifTVA: string;
  /** Vrai : prestation, sans dates. */
  Prestation: boolean;
  DateDebut: string | null;
  DateFin: string | null;
  /** « Quantité » à l'écran. */
  Duree: number;
  /** Cotisation sans contrepartie réelle : la facture payée peut donner un reçu fiscal. */
  CotisationRecu: boolean;
  NbParticipations: number;
}

export interface Participant {
  PK_UUID: string;
  MembreUUID: string;
  NomComplet: string;
  Present: boolean;
  Detail: string;
  DatePresta: string | null;
}

export interface Candidat {
  PK_UUID: string;
  NomComplet: string;
  Entreprise: boolean;
  Actif: boolean;
  EstUnProspect: boolean;
  DateSortie: string | null;
}

export interface ParticipationMembre {
  PK_UUID: string;
  ActiviteUUID: string;
  Code: string;
  Description: string;
  /** Remplace la description dans la fiche du membre. */
  Detail: string;
  Prestation: boolean;
  DatePresta: string | null;
  DateDebut: string | null;
  DateFin: string | null;
  Duree: number;
  Present: boolean;
}

export interface Rib {
  Banque: string;
  IBAN: string;
  BIC: string;
}

export interface Interaction {
  PK_UUID: string;
  Quand: string | null;
  Nature: string;
  Sujet: string;
  Commentaire: string | null;
}

export interface DocumentJoint {
  PK_UUID: string;
  Nom: string;
  Extension: string;
}

/** Interaction qui a des pièces jointes, rappelée dans l'onglet Documents de la fiche (lecture seule). */
export interface InteractionAvecDocuments {
  PK_UUID: string;
  Quand: string | null;
  Nature: string;
  Sujet: string;
  Documents: DocumentJoint[];
}

/** Montants en euros. */
export interface FactureListe {
  PK_UUID: string;
  MembreUUID: string | null;
  IDFacture: string;
  /** Vide si le client a été supprimé. */
  NomClient: string;
  DateEmission: string | null;
  Statut: number;
  Type: number;
  /** Après remise. */
  HT: number;
  TVA: number;
  TTC: number;
  /** Reste à payer, acompte et règlements déduits ; avoir : reste à rembourser. */
  Reste: number;
}

/** Message déjà envoyé au client. */
export interface Envoi {
  PK_UUID: string;
  Date: string | null;
  /** En secondes depuis minuit. */
  Heure: number | null;
  Destinataire: string;
  Objet: string;
}

/** Message proposé pour l'envoi d'une facture ou d'un devis. */
export interface PreparationEnvoi {
  MessagerieReglee: boolean;
  /** Vide si le client n'a pas d'adresse e-mail. */
  Destinataire: string;
  Objet: string;
  Texte: string;
  PieceJointe: string;
  /** Du plus récent au plus ancien. */
  Envois: Envoi[];
  /** Copie cachée à l'association proposée (réglage par défaut) et son adresse (vide : impossible). */
  CopieAssociation: boolean;
  EmailAssociation: string;
}

/** Dates au format AAAA-MM-JJ. */
export interface DevisListe {
  PK_UUID: string;
  MembreUUID: string | null;
  /** Vide tant que le devis n'est pas émis. */
  IDDevis: string;
  /** Vide si le client a été supprimé. */
  NomClient: string;
  DateEmission: string | null;
  ValidTo: string | null;
  /** Émis, sans réponse, et fin de validité dépassée. */
  Expire: boolean;
  Statut: number;
  /** Après remise. */
  HT: number;
  TVA: number;
  TTC: number;
}

export interface FicheDevis
  extends
    DevisListe,
    Pick<
      FicheFacture,
      | 'Remise'
      | 'RemiseCalculee'
      | 'Remarque'
      | 'CodeService'
      | 'NumeroEngagement'
      | 'Client'
      | 'Lignes'
      | 'Totaux'
    > {
  /** Devis accepté : la facture qui en vient, si elle n'a pas été supprimée. */
  Facture: Pick<FactureListe, 'PK_UUID' | 'IDFacture' | 'Statut'> | null;
}

/** Ce qu'il faut savoir avant d'émettre un brouillon. */
export interface ControleFacture {
  /** Empêchent l'émission. */
  Problemes: string[];
  SansEmail: boolean;
  Avertissements: string[];
}

export interface LigneFacture {
  CodeActivite: string;
  Description: string;
  Quantite: number;
  /** Prix unitaire HT. */
  MontantHT: number;
  TauxTVA: number;
  /** Motif d'exonération ; vide si le taux s'applique. */
  MotifTVA: string;
}

export interface TotauxFacture {
  /** Total HT des lignes, avant remise. */
  Lignes: number;
  Remise: number;
  HT: number;
  TVA: number;
  TTC: number;
  Groupes: { TauxTVA: number; Base: number; TVA: number }[];
}

export interface Reglement {
  PK_UUID: string;
  /** Versé avant l'émission, et imprimé sur la facture. */
  Acompte: boolean;
  DateEmission: string | null;
  TypePaiement: string;
  NumeroCheque: string;
  Banque: string;
  CodeImputation: string;
  CotisationSociale: boolean;
  Montant: number;
  /** Ne se corrige plus. */
  Fige: boolean;
  /** Annulé en caisse, ou ligne négative qui annule : les deux se compensent. */
  Annule: boolean;
}

/** Trace d'un règlement corrigé ou retiré. */
export interface CorrectionReglement {
  PK_UUID: string;
  Date: string | null;
  /** Initiales de l'utilisateur. */
  Par: string;
  Motif: string;
  Avant: Omit<Reglement, 'Fige' | 'Acompte' | 'Annule'>;
  /** Null : règlement retiré. */
  Apres: Omit<Reglement, 'Fige' | 'Acompte' | 'Annule'> | null;
}

export type LienFacture = Pick<FactureListe, 'PK_UUID' | 'IDFacture'>;

/** Ce que donnerait l'annulation d'une facture. */
export interface ControleAvoir {
  Problemes: string[];
  SansEmail: boolean;
  /** Déjà versé par le client, en euros. */
  ARembourser: number;
}

/** Facture d'acompte (386) déduite, ou déductible, dans une facture finale ; montants en euros. */
export interface AcompteDeduit {
  PK_UUID: string;
  IDFacture: string;
  DateEmission: string | null;
  TTC: number;
  TVA: number;
  /** Reste à payer sur la facture d'acompte elle-même. */
  Reste: number;
  /** Déjà déduite dans ce brouillon. */
  Choisie: boolean;
}

export interface FicheFacture extends FactureListe {
  Acompte: number;
  /** Facture finale : factures d'acompte déduites. */
  AcomptesDeduits: AcompteDeduit[];
  /** Total TTC déduit. */
  Deduit: number;
  /** Facture d'acompte : facture finale qui la déduit. */
  DeduiteDans: { PK_UUID: string; IDFacture: string; Statut: number } | null;
  /** Reçu en cours ; 0 s'il n'y en a pas. */
  QuittanceNumero: number;
  /** Avoir : facture qu'il annule. */
  Origine: LienFacture | null;
  /** Facture annulée : son avoir. */
  Avoir: LienFacture | null;
  Reglements: Reglement[];
  Corrections: CorrectionReglement[];
  /** En pourcentage ; 0 : remise saisie en euros. */
  Remise: number;
  RemiseCalculee: number;
  Remarque: string;
  /** Acheteur public (Chorus Pro) : code service (BT-10) ; vide sinon. */
  CodeService: string;
  /** N° d'engagement ou de commande de l'acheteur (BT-13) ; vide sinon. */
  NumeroEngagement: string;
  Client: {
    Adresse: Omit<
      Adresse,
      'PK_UUID' | 'DefautCourrier' | 'DefautFacturation'
    > | null;
    Email: string | null;
    SIREN: string;
  };
  Lignes: (LigneFacture & { PK_UUID: string })[];
  Totaux: TotauxFacture;
}

/** Recette ou dépense du journal de caisse. */
export interface Mouvement {
  PK_UUID: string;
  /** Faux : dépense. */
  Recette: boolean;
  DateEmission: string | null;
  Description: string;
  /** Négatif pour un remboursement. */
  MontantHT: number;
  MontantTVA: number;
  MontantTTC: number;
  TypePaiement: string;
  NumeroCheque: string;
  CodeImputation: string;
  PieceNumero: string;
  CotisationSociale: boolean;
  /** Ne se modifie plus. */
  Verifie: boolean;
  DateVerification: string | null;
  /** `annule` : compensé par un autre mouvement ; `inverse` : celui qui compense. */
  Annulation: 'annule' | 'inverse' | null;
  /** Vient d'une facture ou d'un don : se corrige depuis sa fiche. */
  Lie: boolean;
  /** `IDFacture` vide pour un brouillon. */
  Facture: LienFacture | null;
  Don: { PK_UUID: string; ID_Don: string } | null;
  NbJustificatifs: number;
}

/** HT et TVA inconnus pour un règlement corrigé dans sa facture. */
type ValeursCorrigees = Omit<
  Mouvement,
  | 'PK_UUID'
  | 'Verifie'
  | 'DateVerification'
  | 'Annulation'
  | 'Lie'
  | 'Facture'
  | 'Don'
  | 'NbJustificatifs'
  | 'MontantHT'
  | 'MontantTVA'
> & { MontantHT: number | null; MontantTVA: number | null; Banque: string };

/** Trace d'un mouvement modifié ou retiré. */
export interface CorrectionCaisse {
  PK_UUID: string;
  Date: string | null;
  /** Initiales de l'utilisateur. */
  Par: string;
  /** Raison d'un retrait, ou justificatif supprimé ; vide pour une modification. */
  Motif: string;
  Avant: ValeursCorrigees;
  /** Null : mouvement retiré. */
  Apres: ValeursCorrigees | null;
}

/** Nature du don, comme sur le modèle de reçu des particuliers. */
export type NatureDon = 'numeraire' | 'titres' | 'abandon' | 'frais' | 'autres';
export type FormeDon = 'manuel' | 'authentique' | 'seing' | 'autres';

export interface Don {
  PK_UUID: string;
  /** Numéro du don, différent de celui du reçu fiscal. */
  ID_Don: string;
  MembreUUID: string | null;
  /** Don venu de la cotisation de cette facture : il ne se modifie pas (le retirer, puis le refaire depuis la facture). */
  FactureUUID: string | null;
  /** Vrai : `Nom` est la dénomination. */
  Entreprise: boolean;
  Civilite: string;
  Nom: string;
  Prenom: string;
  FormeJuridique: string;
  SIREN: string;
  Email: string;
  Adresse1: string;
  Adresse2: string;
  CP: string;
  Ville: string;
  Pays: string;
  DateDuDon: string | null;
  Montant: number;
  Nature: NatureDon;
  Forme: FormeDon;
  Detail: string;
  TypePaiement: string;
  NumeroCheque: string;
  /** null : pas d'argent, ou option « don sans mouvement de caisse ». */
  Mouvement: {
    PK_UUID: string;
    CodeImputation: string;
    Verifie: boolean;
  } | null;
  /** Compensé par un mouvement inverse : ne compte plus. */
  Annule: boolean;
  /** Reçu fiscal en vigueur : le don ne se modifie plus tant qu'il existe. */
  Recu: { PK_UUID: string; Numero: string; DateEmission: string } | null;
  /** Numéros des reçus annulés de ce don. */
  RecusAnnules: string[];
}

/** Dons sans reçu d'un même donateur sur une période : un reçu annuel ou par période. */
export interface GroupeRecu {
  Donateur: string;
  Entreprise: boolean;
  MembreUUID: string | null;
  CP: string;
  Ville: string;
  /** Triés par date. */
  Dons: {
    PK_UUID: string;
    ID_Don: string;
    DateDuDon: string;
    Montant: number;
  }[];
  Montant: number;
  /** Ce qui empêche le reçu ; vide s'il peut être délivré. */
  Probleme: string;
}

/** Chiffres de la déclaration annuelle des dons (article 222 bis du CGI) ; montants en euros. */
export interface Recapitulatif {
  Du: string;
  Au: string;
  Montant: number;
  /** À l'euro le plus proche. */
  MontantDeclare: number;
  Recus: number;
  Particuliers: { Montant: number; Recus: number };
  Entreprises: { Montant: number; Recus: number };
  SansRecu: { Dons: number; Montant: number };
  HorsPeriode: string[];
}

/** Ligne du registre des reçus fiscaux, annulés compris. */
export interface LigneRegistre {
  Numero: string;
  DateEmission: string;
  Entreprise: boolean;
  Donateur: string;
  /** Numéros des dons couverts. */
  Dons: string[];
  Montant: number;
  Annulation: { Date: string; Par: string; Motif: string } | null;
}
