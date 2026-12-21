/**
 * Les gestionnaires de mots de passe (Bitwarden, 1Password, LastPass, Dashlane) et la saisie
 * automatique du navigateur proposent les données de l'utilisateur dans toute zone qui ressemble
 * à un nom, une adresse ou un e-mail. Ici, on saisit surtout les données d'autres personnes :
 * ces propositions sont coupées partout, sauf dans un élément marqué `data-gestionnaire-autorise`
 * (connexion, mot de passe oublié, premier utilisateur, son propre mot de passe).
 *
 * Pour annuler : retirer l'appel à `ignorerGestionnaires()` dans main.tsx.
 */
const ATTRIBUTS: Record<string, string> = {
  'data-bwignore': 'true', // Bitwarden
  'data-1p-ignore': 'true', // 1Password
  'data-lpignore': 'true', // LastPass
  'data-form-type': 'other', // Dashlane
  autocomplete: 'off', // Navigateur
};

const ZONES = 'input, textarea';

function marquer(zone: Element): void {
  if (zone.closest('[data-gestionnaire-autorise]')) {
    return;
  }

  for (const [nom, valeur] of Object.entries(ATTRIBUTS)) {
    if (zone.getAttribute(nom) !== valeur) {
      zone.setAttribute(nom, valeur);
    }
  }
}

function parcourir(noeud: Node): void {
  if (!(noeud instanceof Element)) {
    return;
  }

  if (noeud.matches(ZONES)) {
    marquer(noeud);
  }

  noeud.querySelectorAll(ZONES).forEach(marquer);
}

/** Marque les zones présentes, puis celles qui apparaissent (écrans, fenêtres, listes). */
export function ignorerGestionnaires(): void {
  parcourir(document.body);
  new MutationObserver((changements) => {
    for (const changement of changements) {
      if (changement.type === 'attributes') {
        // React a pu remettre son propre autocomplete
        parcourir(changement.target);
      } else {
        changement.addedNodes.forEach(parcourir);
      }
    }
  }).observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['autocomplete'],
  });
}
