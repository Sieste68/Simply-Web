/** Listes dont l'impression et l'export ont des colonnes au choix (ListeStandard de 4D). */
export const LISTES_COLONNES = [
  'membres',
  'prospects',
  'factures',
  'activites',
  'caisse',
  // Colonnes affichées à l'écran
  'ecranMembres',
  'ecranProspects',
  'ecranFactures',
  'ecranDevis',
  'ecranActivites',
  'ecranCaisse',
  'ecranDons',
  'ecranBureau',
  'ecranUtilisateurs',
] as const;
export type ListeColonnes = (typeof LISTES_COLONNES)[number];

/** Fiche XData des préférences d'un utilisateur (colonnes choisies par liste, comme les fiches « LB… » de 4D). */
export const fichePreferences = (utilisateur: string) => ({
  XNom: `Préférences de listes ${utilisateur}`,
  XType: 'Préférences',
});
