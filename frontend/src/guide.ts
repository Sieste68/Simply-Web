/**
 * Guide d'utilisation (pages construites par guide/construire.mjs) en deux éditions :
 * - utilisateur : servie avec l'interface sous /guide/, lisible sans connexion, sans rien de réservé ;
 * - complète : servie par le serveur sous /api/guide-complet/, aux seuls administrateurs connectés.
 */
const DOSSIER_GUIDE = `${import.meta.env.BASE_URL}guide/`;
const DOSSIER_GUIDE_COMPLET = `${import.meta.env.BASE_URL}api/guide-complet/`;

/** Sommaire de l'édition utilisateur (écrans de connexion). */
export const ADRESSE_GUIDE = `${DOSSIER_GUIDE}index.html`;

/** Sommaire de l'édition qui convient à l'utilisateur connecté. */
export function adresseGuide(administrateur: boolean): string {
  return (
    (administrateur ? DOSSIER_GUIDE_COMPLET : DOSSIER_GUIDE) + 'index.html'
  );
}

/** Page du guide (et ancre éventuelle) de chaque rubrique du menu. */
const PAGES_RUBRIQUES: Record<string, string> = {
  membres: 'membres.html',
  activites: 'activites.html',
  devis: 'devis.html',
  factures: 'factures.html',
  caisse: 'caisse.html',
  dons: 'dons.html',
  bureau: 'bureau.html',
  utilisateurs: 'parametres.html#utilisateurs',
  parametres: 'parametres.html',
};

/** Adresse de l'aide d'une rubrique, dans l'édition de l'utilisateur ; le sommaire si la rubrique n'a pas de page. */
export function adresseAide(rubrique: string, administrateur: boolean): string {
  const dossier = administrateur ? DOSSIER_GUIDE_COMPLET : DOSSIER_GUIDE;
  return dossier + (PAGES_RUBRIQUES[rubrique] ?? 'index.html');
}
