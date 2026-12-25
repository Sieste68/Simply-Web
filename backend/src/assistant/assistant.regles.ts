/**
 * Assistant de première ouverture (backend/docs/ANALYSE_ASSISTANT.md, décisions A à D du 25/12/2026).
 */

export const ETATS_ASSISTANT = ['en-cours', 'termine', 'ecarte'] as const;
export type EtatAssistant = (typeof ETATS_ASSISTANT)[number];

/** Contenu de la fiche XData « Assistant ». */
export interface FicheAssistant {
  Etat: EtatAssistant;
  /** Prénom et nom de la personne qui a changé l'état. */
  Par: string;
  /** Date et heure ISO du changement. */
  Le: string;
}

/**
 * Que faire à la connexion : `ouvrir`, `creer` (première ouverture : fiche à créer « en cours », puis ouvrir) ou
 * `rien`. Jamais pour un non-administrateur (décision A). Sans fiche, une association qui a déjà un nom est une
 * installation existante (décision B) ; ensuite, seul l'état de la fiche compte.
 */
export function decision(
  fiche: Pick<FicheAssistant, 'Etat'> | null,
  administrateur: boolean,
  nomAssociation: string,
): 'ouvrir' | 'creer' | 'rien' {
  if (!administrateur) return 'rien';
  if (fiche) return fiche.Etat === 'en-cours' ? 'ouvrir' : 'rien';
  return nomAssociation.trim() === '' ? 'creer' : 'rien';
}
