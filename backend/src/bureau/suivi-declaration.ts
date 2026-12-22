import { cleFonction } from './fonctions';

/**
 * Suivi de la déclaration d'un changement de dirigeants (demandé le 22/12/2026, à la place du registre spécial,
 * facultatif depuis 2015) : à déclarer dans les 3 mois (article 5 de la loi 1901), récépissé délivré.
 */
export type EtatDeclaration =
  /** Récépissé reçu. */
  | 'recue'
  /** Déclarée, récépissé pas encore reçu. */
  | 'declaree'
  /** Loi 1901 : mêmes personnes et mêmes fonctions que le mandat précédent, rien à déclarer. */
  | 'sans-objet'
  /** Mandat le plus récent, délai pas encore passé. */
  | 'a-faire'
  /** Mandat le plus récent, délai de 3 mois passé. */
  | 'en-retard'
  /** Ancien mandat sans date de déclaration (repris de 4D, par exemple) : rien n'est signalé. */
  | 'non-renseignee';

export const DELAI_MOIS = 3;

/** Date AAAA-MM-JJ plus `mois` mois ; un jour qui n'existe pas devient le dernier du mois (30/11 + 3 mois = 28 ou 29/02). */
export function ajouterMois(date: string, mois: number): string {
  const [a, m, j] = date.split('-').map(Number);
  const fin = new Date(Date.UTC(a, m - 1 + mois + 1, 0)); // dernier jour du mois visé
  const jour = Math.min(j, fin.getUTCDate());
  return new Date(Date.UTC(a, m - 1 + mois, jour)).toISOString().slice(0, 10);
}

export interface Composant {
  MembreUUID: string | null;
  Nom: string | null;
  Prenom: string | null;
  Fonction: string | null;
}

/** Empreinte d'une composition : personnes et fonctions, ordre, casse et accents ignorés. */
export function cleComposition(personnes: Composant[]): string {
  return personnes
    .map(
      (p) =>
        `${p.MembreUUID ?? cleFonction(`${p.Nom ?? ''} ${p.Prenom ?? ''}`)}|${cleFonction(p.Fonction ?? '')}`,
    )
    .sort()
    .join('\n');
}

export interface SuiviDeclaration {
  Etat: EtatDeclaration;
  /** Dernier jour pour déclarer (AG, sinon début du mandat, plus 3 mois) ; null sans date de référence. */
  Echeance: string | null;
}

export function suiviDeclaration({
  DateDeclaration,
  DateRecepisse,
  reference,
  plusRecent,
  inchange,
  droitLocal,
  aujourdhui,
}: {
  DateDeclaration: string | null;
  DateRecepisse: string | null;
  /** Date du changement : AG, sinon début du mandat. */
  reference: string | null;
  plusRecent: boolean;
  /** Même composition que le mandat précédent. */
  inchange: boolean;
  droitLocal: boolean;
  aujourdhui: string;
}): SuiviDeclaration {
  const Echeance = reference && ajouterMois(reference, DELAI_MOIS);
  const etat = (): EtatDeclaration => {
    if (DateRecepisse) return 'recue';
    if (DateDeclaration) return 'declaree';
    // En Alsace-Moselle, à déclarer même si les dirigeants sont reconduits
    if (inchange && !droitLocal) return 'sans-objet';
    if (!plusRecent) return 'non-renseignee';
    return Echeance && Echeance < aujourdhui ? 'en-retard' : 'a-faire';
  };
  return { Etat: etat(), Echeance };
}
