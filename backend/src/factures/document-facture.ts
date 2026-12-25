import { MOYENS_PAIEMENT } from '../parametres/parametres.regles';
import type { Facturation } from '../parametres/parametres.service';
import type { Totaux } from './factures.regles';

/** Vendeur ou client, tel qu'imprimé sur la facture. */
export interface Partie {
  Nom: string;
  SIREN: string;
  /** Client prospect (organisme public) : SIRET, BT-46 ; absent ou vide sinon. */
  SIRET?: string;
  NumTVA: string;
  Adresse1: string;
  Adresse2: string;
  CP: string;
  Ville: string;
  /** Nom du pays, imprimé s'il n'est pas la France. */
  Pays: string;
  /** Code ISO à deux lettres ; null si le pays n'est pas reconnu. */
  CodePays: string | null;
  Email: string;
}

export interface LigneDocument {
  CodeActivite: string;
  Description: string;
  Quantite: number;
  /** HT, en centimes. */
  PrixUnitaire: number;
  TauxTVA: number;
  /** Motif d'exonération ; vide si le taux s'applique. */
  MotifTVA: string;
}

/**
 * Contenu complet d'une facture : seule source du PDF et du XML, qui disent donc la même chose.
 * Un devis a la même forme, avec `Devis`, et n'a pas de XML.
 */
export interface DocumentFacture {
  /** Vide pour un brouillon. */
  Numero: string;
  Type: number;
  /** Format AAAA-MM-JJ. */
  Date: string;
  Echeance: string;
  Vendeur: Partie;
  SIRET: string;
  APE: string;
  Assurance: string;
  Client: Partie;
  Lignes: LigneDocument[];
  /** En centimes. */
  Totaux: Totaux;
  /** Déjà versé, en centimes. */
  Acompte: number;
  /**
   * Facture finale (cadre S4) : factures d'acompte déduites, TTC et TVA en centimes.
   * Leur TTC s'ajoute au « déjà payé » (BT-113) ; chacune est citée (BG-3).
   */
  AcomptesDeduits?: {
    Numero: string;
    Date: string;
    TTC: number;
    TVA: number;
  }[];
  Regime: Pick<Facturation, 'ExonerationTVA' | 'MotifExoneration'>;
  MoyenPaiement: string;
  Banque: string;
  IBAN: string;
  BIC: string;
  Remarque: string;
  /** Acheteur public (Chorus Pro) : code service (BT-10) et n° d'engagement (BT-13) ; vides sinon. */
  CodeService: string;
  NumeroEngagement: string;
  /** Avoir seulement : facture annulée (BT-25 et BT-26). */
  Origine?: { Numero: string; Date: string };
  /** Avoir : ce que le client avait déjà versé, en centimes. */
  ARembourser?: number;
  /** Devis seulement : fin de validité (AAAA-MM-JJ) et conditions de l'association. */
  Devis?: { ValidTo: string; Conditions: string };
  /** Mentions obligatoires (BR-FR-05), avec leur code BT-21. */
  Mentions: { Code: 'PMT' | 'PMD' | 'AAB'; Texte: string }[];
  Logo?: Buffer;
  ImageRib?: Buffer;
  /** Reprise de 4D : facture émise dans 4D sans PDF, redessinée d'après ses données (jamais l'original). */
  Reconstitution?: boolean;
}

/** Mention imprimée sur une facture de 4D redessinée à la reprise. */
export const MENTION_RECONSTITUTION =
  "Reconstitution d'une facture de Simply Asso 4D - n'est pas l'original";

/** Déjà payé (BT-113), en centimes : acompte versé et factures d'acompte déduites. */
export function dejaPaye(
  f: Pick<DocumentFacture, 'Acompte' | 'AcomptesDeduits'>,
): number {
  return f.Acompte + (f.AcomptesDeduits ?? []).reduce((s, a) => s + a.TTC, 0);
}

/** Code « offre » de la liste UNTDID 1001, jamais écrit dans un XML. */
export const TYPE_DEVIS = 310;

export const TITRES: Record<number, string> = {
  [TYPE_DEVIS]: 'Devis',
  380: 'Facture',
  381: 'Avoir',
  386: "Facture d'acompte",
};

/** Textes BT-120 et codes BT-121 des motifs. */
const MENTIONS_TVA: Record<string, { Code: string; Texte: string }> = {
  '293B': {
    Code: 'VATEX-FR-FRANCHISE',
    Texte: 'TVA non applicable, art. 293 B du CGI',
  },
  '261-7': {
    Code: 'VATEX-FR-CGI261-7',
    Texte: 'Exonération de TVA, article 261, 7-1°-a du CGI',
  },
  '261-4': {
    Code: 'VATEX-FR-CGI261-4',
    Texte: 'Exonération de TVA, article 261, 4-4°-a du CGI',
  },
};

/** Mentions des motifs présents dans la facture, chacune une fois, dans l'ordre des lignes. */
export function mentionsTVA(lignes: LigneDocument[]) {
  return [...new Set(lignes.map((l) => l.MotifTVA))]
    .filter((motif) => Object.hasOwn(MENTIONS_TVA, motif))
    .map((Motif) => ({ Motif, ...MENTIONS_TVA[Motif] }));
}

/** Mêmes textes que dans 4D ; `penalite` remplace celui des pénalités s'il est renseigné. */
export function mentions(penalite: string): DocumentFacture['Mentions'] {
  return [
    {
      Code: 'PMT',
      Texte:
        "Tout retard de paiement entraîne de plein droit le versement d'une indemnité forfaitaire pour frais de recouvrement d'un montant de 40 euros (articles L441-10 et D441-5 du Code de commerce).",
    },
    {
      Code: 'PMD',
      Texte:
        penalite ||
        "En cas de retard de paiement, des pénalités de retard sont exigibles le jour suivant la date de règlement figurant sur la facture. Leur taux est égal à 3 fois le taux d'intérêt légal en vigueur (article L441-10 du Code de commerce).",
    },
    { Code: 'AAB', Texte: 'Escompte pour paiement anticipé : néant.' },
  ];
}

/** Libellé BT-82, sans la note entre parenthèses destinée à celui qui règle les paramètres. */
export function libelleMoyen(code: string): string {
  const moyen = MOYENS_PAIEMENT.find((m) => m.Code === code);
  return (moyen ?? MOYENS_PAIEMENT[0]).Libelle.replace(/ \(.*\)$/, '');
}

/** Échéance : 30 jours après l'émission (Facture_dateEcheance). */
export function echeance(date: string): string {
  const jour = new Date(`${date}T00:00:00Z`);
  jour.setUTCDate(jour.getUTCDate() + 30);
  return jour.toISOString().slice(0, 10);
}

/**
 * Texte prêt pour le PDF et le XML : caractères invisibles retirés,
 * espaces et tirets rares remplacés par ceux que contient la police.
 */
export function nettoyerTexte(texte: string): string {
  return texte
    .normalize('NFC')
    .replace(/\r\n?|[\u2028\u2029]/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/[\u2000-\u200A\u202F\u205F\u3000]/g, '\u00a0')
    .replace(/[\u2010\u2011]/g, '-')
    .replace(/[^\n\P{Cc}]|[\u00AD\p{Cf}\uFE00-\uFE0F]/gu, '');
}
