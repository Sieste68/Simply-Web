/** Valeur d'une ligne selon laquelle une colonne se trie ; vide (null, undefined, '') en dernier dans l'ordre croissant. */
type ValeurTri = string | number | boolean | null | undefined;

const comparaisonTexte = new Intl.Collator('fr', {
  sensitivity: 'base',
  numeric: true,
});

const vide = (v: ValeurTri) => v === null || v === undefined || v === '';

/**
 * Tri d'une colonne par un clic sur son en-tête (`sorter` d'Ant Design) : textes dans l'ordre
 * alphabétique français (sans tenir compte des accents ni des majuscules, « 2 » avant « 10 »),
 * nombres et dates AAAA-MM-JJ dans l'ordre croissant.
 */
export function trierPar<T>(
  valeur: (ligne: T) => ValeurTri,
  /** Vides en dernier aussi dans l'ordre décroissant (Ant Design inverse sinon tout le résultat). */
  videsToujoursEnDernier = false,
) {
  return (a: T, b: T, ordre?: 'ascend' | 'descend' | null): number => {
    const va = valeur(a);
    const vb = valeur(b);
    if (vide(va) || vide(vb)) {
      const resultat = Number(vide(va)) - Number(vide(vb));
      return videsToujoursEnDernier && ordre === 'descend'
        ? -resultat
        : resultat;
    }
    if (typeof va === 'string' && typeof vb === 'string') {
      return comparaisonTexte.compare(va, vb);
    }
    return Number(va) - Number(vb);
  };
}
