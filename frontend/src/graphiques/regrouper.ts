/** Une ligne du tableau ; `valeurs` dans l'ordre des séries, en euros. */
export interface Point {
  nom: string;
  valeurs: number[];
}

/**
 * Additionne les valeurs de même nom, en centimes : pas d'écart d'arrondi.
 * Les `noms` donnés d'avance restent présents, même à zéro.
 */
export function regrouper(
  points: Point[],
  noms: string[],
  nb: number,
): Point[] {
  const vide = () => Array<number>(nb).fill(0);
  const sommes = new Map(noms.map((nom) => [nom, vide()]));

  for (const { nom, valeurs } of points) {
    const somme = sommes.get(nom) ?? vide();
    valeurs.forEach((v, i) => (somme[i] += Math.round(v * 100)));
    sommes.set(nom, somme);
  }

  return [...sommes].map(([nom, somme]) => ({
    nom,
    valeurs: somme.map((c) => c / 100),
  }));
}
