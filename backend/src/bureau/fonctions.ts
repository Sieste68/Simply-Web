import { nettoyer } from '../utilisateurs/utilisateurs.regles';

/**
 * Fonctions proposées dans un mandat, dans l'ordre d'affichage (décision A du 22/12/2026).
 * D'autres fonctions restent possibles : elles viennent après celles-ci.
 */
export const FONCTIONS = [
  { Nom: 'Président', Feminin: 'Présidente' },
  { Nom: 'Vice-président', Feminin: 'Vice-présidente' },
  { Nom: 'Secrétaire', Feminin: 'Secrétaire' },
  { Nom: 'Secrétaire adjoint', Feminin: 'Secrétaire adjointe' },
  { Nom: 'Trésorier', Feminin: 'Trésorière' },
  { Nom: 'Trésorier adjoint', Feminin: 'Trésorière adjointe' },
  { Nom: 'Membre du bureau', Feminin: 'Membre du bureau' },
  { Nom: 'Administrateur', Feminin: 'Administratrice' },
] as const;

/** Rang d'une fonction libre : après toutes les fonctions proposées. */
export const RANG_LIBRE = FONCTIONS.length;

/** Clé de comparaison : casse, accents, tirets et espaces ignorés. */
export function cleFonction(texte: string): string {
  return nettoyer(texte)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase('fr-FR')
    .replace(/[\s-]+/g, ' ');
}

/** Fonction proposée qui correspond au texte (masculin ou féminin), sinon undefined. */
function proposee(texte: string) {
  const cle = cleFonction(texte);
  return FONCTIONS.find(
    (f) => cleFonction(f.Nom) === cle || cleFonction(f.Feminin) === cle,
  );
}

/**
 * Fonction enregistrée : le nom de la liste si le texte y correspond (« présidente » → « Président »),
 * sinon le texte nettoyé, première lettre en majuscule.
 */
export function normaliserFonction(texte: string): string {
  const trouvee = proposee(texte);
  if (trouvee) return trouvee.Nom;
  const propre = nettoyer(texte);
  return propre.charAt(0).toLocaleUpperCase('fr-FR') + propre.slice(1);
}

/** Rang d'affichage : place dans la liste proposée, ou RANG_LIBRE. */
export function rangFonction(fonction: string): number {
  const trouvee = proposee(fonction);
  return trouvee ? FONCTIONS.indexOf(trouvee) : RANG_LIBRE;
}

/** Fonction affichée : au féminin pour « Madame », si la liste en donne un. */
export function libelleFonction(fonction: string, civilite: string): string {
  const trouvee = proposee(fonction);
  if (!trouvee) return fonction;
  return civilite === 'Madame' ? trouvee.Feminin : trouvee.Nom;
}
