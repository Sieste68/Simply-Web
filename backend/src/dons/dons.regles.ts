/** Natures du modèle 11580*05 ; une entreprise donne en numéraire ou en nature (16216*03). */
export const NATURES_DON = [
  'numeraire',
  'titres',
  'abandon',
  'frais',
  'autres',
] as const;
export type NatureDon = (typeof NATURES_DON)[number];

export const NATURES_ENTREPRISE: NatureDon[] = ['numeraire', 'autres'];

export const FORMES_DON = ['manuel', 'authentique', 'seing', 'autres'] as const;
export type FormeDon = (typeof FORMES_DON)[number];

/** Paiements que les modèles de reçu savent nommer ; écrits comme en caisse. */
export const PAIEMENTS_DON = [
  'Chèque',
  'Espèce',
  'Virement',
  'CB',
  'Prélèvement',
] as const;

/** Numéro sur 5 chiffres, comme dans 4D. */
export const numeroDon = (n: number) => String(n).padStart(5, '0');
