/**
 * Exercices clôturés (25/12/2026, absents de 4D) : l'exercice suit la saison de gestion (`DebutSaison`).
 * Toutes les dates sont au format AAAA-MM-JJ.
 */

/** Exercice à clôturer ; montants du dossier en centimes. */
export interface Exercice {
  Du: string;
  Au: string;
  Libelle: string;
}

const enDate = (texte: string) => new Date(`${texte}T00:00:00Z`);
const enTexte = (date: Date) => date.toISOString().slice(0, 10);

/** Lendemain d'une date. */
export function lendemain(jour: string): string {
  const d = enDate(jour);
  d.setUTCDate(d.getUTCDate() + 1);
  return enTexte(d);
}

/** Premier jour de la saison qui contient `jour` (`debut` : mois du premier jour, 1 à 12). */
export function debutDeSaison(jour: string, debut: number): string {
  const d = enDate(jour);
  const annee = d.getUTCFullYear() - (d.getUTCMonth() + 1 < debut ? 1 : 0);
  return enTexte(new Date(Date.UTC(annee, debut - 1, 1)));
}

/** Dernier jour de la saison qui contient `jour`. */
export function finDeSaison(jour: string, debut: number): string {
  const d = enDate(debutDeSaison(jour, debut));
  return enTexte(new Date(Date.UTC(d.getUTCFullYear() + 1, debut - 1, 0)));
}

/**
 * Exercice suivant à clôturer : il commence au lendemain du dernier exercice clos, sinon au début de la saison
 * de la plus ancienne pièce datée, et finit avec la saison qui contient ce premier jour (un changement de
 * `DebutSaison` donne donc un exercice plus court, une seule fois). Null : rien à clôturer.
 */
export function exerciceSuivant(
  finClos: string | null,
  plusAncienne: string | null,
  debut: number,
): Exercice | null {
  const Du = finClos
    ? lendemain(finClos)
    : plusAncienne && debutDeSaison(plusAncienne, debut);
  if (!Du) return null;
  const Au = finDeSaison(Du, debut);
  const [a, b] = [Du.slice(0, 4), Au.slice(0, 4)];
  return { Du, Au, Libelle: a === b ? a : `${a}-${b}` };
}

/** Un exercice ne se clôture qu'une fois terminé. */
export const exerciceTermine = (e: Exercice, aujourdhui: string): boolean =>
  e.Au < aujourdhui;
