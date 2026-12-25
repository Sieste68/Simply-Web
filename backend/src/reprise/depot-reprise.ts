/**
 * Dépôt du dossier export-reprise, envoyé par paquets (décision H1) : chaque fichier arrive avec son chemin
 * relatif (webkitRelativePath), ramené ici à sa place dans l'export. Seuls les fichiers utiles sont acceptés,
 * jamais un chemin qui sortirait du dossier de dépôt.
 */

/** Fichiers utiles de l'export : manifeste, tables, photos et documents, XData et ses images (les BLOB bruts ne servent pas). */
const UTILES =
  /^(manifeste\.json|tables\/[A-Za-z_]+\.json|fichiers\/[^/]+|export-xdata\/xdata\.json|export-xdata\/images\/[^/]+)$/;

/** Premiers éléments d'un chemin utile ; ce qui les précède (le dossier choisi) est retiré. */
const RACINES = ['manifeste.json', 'tables', 'fichiers', 'export-xdata'];

/**
 * Chemin dans l'export (« tables/Membres.json »…) d'un fichier reçu, ou null s'il ne sert pas ou n'est pas sûr.
 * « export-reprise/tables/Membres.json » et « tables/Membres.json » donnent le même chemin.
 */
export function cheminDepot(recu: string): string | null {
  const morceaux = recu.replace(/\\/g, '/').split('/');
  if (
    morceaux.some(
      (m) => m === '..' || m === '.' || m.includes('\0') || m.startsWith('~'),
    ) ||
    recu.startsWith('/')
  ) {
    return null;
  }
  const utiles = morceaux.filter(Boolean);
  const debut = utiles.findIndex((m) => RACINES.includes(m));
  if (debut < 0) return null;
  const chemin = utiles.slice(debut).join('/');
  return UTILES.test(chemin) ? chemin : null;
}

/** Identifiant d'un dépôt : 32 caractères hexadécimaux en majuscules (nouvelUuid). */
export const DEPOT_VALIDE = /^[0-9A-F]{32}$/;
