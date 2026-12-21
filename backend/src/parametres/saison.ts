/**
 * Année où commence la saison de gestion d'une date. `debut` : mois du premier jour, de 1 à 12.
 * Avec janvier, c'est l'année civile.
 */
export function anneeSaison(date: Date, debut: number): number {
  // Dates de la base : minuit UTC
  return date.getUTCFullYear() - (date.getUTCMonth() + 1 < debut ? 1 : 0);
}
