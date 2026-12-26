/** Dossier du guide d'utilisation (pages construites par guide/construire.mjs, servies avec l'interface). */
const DOSSIER_GUIDE = `${import.meta.env.BASE_URL}guide/`;

/** Adresse du sommaire du guide d'utilisation. */
export const ADRESSE_GUIDE = `${DOSSIER_GUIDE}index.html`;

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

/** Adresse de l'aide d'une rubrique ; le sommaire si la rubrique n'a pas de page. */
export function adresseAide(rubrique: string): string {
  const page = PAGES_RUBRIQUES[rubrique];
  return page ? DOSSIER_GUIDE + page : ADRESSE_GUIDE;
}
