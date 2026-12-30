/**
 * Verrou des fiches en cours de modification (demandé le 30/12/2026, comme dans 4D) : le premier onglet qui ouvre
 * une fiche la verrouille ; les autres la consultent sans pouvoir la modifier. Le verrou tombe à la fermeture
 * de la fiche, ou seul après DUREE_VERROU_MS sans signal de l'onglet (navigateur fermé brutalement).
 */

/** Sans signal de l'onglet pendant ce temps, le verrou tombe. */
export const DUREE_VERROU_MS = 2 * 60_000;

/** Fiches qui se verrouillent. */
export const TABLES_VERROUILLABLES = [
  'Membres',
  'Factures',
  'Devis',
  'Dons',
  'Activites',
  'Bureau',
] as const;
export type TableVerrouillable = (typeof TABLES_VERROUILLABLES)[number];

/** En-tête HTTP qui porte le jeton de l'onglet (tiré au hasard à chaque chargement de la page). */
export const EN_TETE_ONGLET = 'x-onglet';

/** Jeton d'onglet accepté : lettres, chiffres et tirets, 8 à 64 caractères. */
export const MOTIF_ONGLET = /^[A-Za-z0-9-]{8,64}$/;

export function cleVerrou(table: TableVerrouillable, id: string): string {
  return `${table}:${id}`;
}

/** Vrai si un verrou dont le dernier signal date de `signal` tient encore à l'instant `maintenant`. */
export function verrouValide(signal: Date, maintenant: Date): boolean {
  return maintenant.getTime() - signal.getTime() < DUREE_VERROU_MS;
}
