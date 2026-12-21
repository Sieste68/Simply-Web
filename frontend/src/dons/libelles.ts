import type { Don, FormeDon, NatureDon } from '../types';

export const NATURES: { value: NatureDon; label: string }[] = [
  { value: 'numeraire', label: 'Numéraire (argent)' },
  { value: 'titres', label: 'Titres de sociétés cotées' },
  { value: 'abandon', label: 'Abandon exprès de revenus ou de produits' },
  { value: 'frais', label: 'Frais de bénévole non remboursés' },
  { value: 'autres', label: 'En nature ou autre' },
];

/** Une entreprise donne en numéraire ou en nature (modèle 16216). */
export const NATURES_ENTREPRISE = NATURES.filter((n) =>
  ['numeraire', 'autres'].includes(n.value),
);

export const FORMES: { value: FormeDon; label: string }[] = [
  { value: 'manuel', label: 'Déclaration de don manuel' },
  { value: 'authentique', label: 'Acte authentique' },
  { value: 'seing', label: 'Acte sous seing privé' },
  { value: 'autres', label: 'Autre' },
];

/** Modes de paiement que les reçus savent nommer. */
export const PAIEMENTS = ['Chèque', 'Espèce', 'Virement', 'CB', 'Prélèvement'];

export const libelleNature = (n: NatureDon) =>
  NATURES.find((x) => x.value === n)?.label ?? n;

export const libelleForme = (f: FormeDon) =>
  FORMES.find((x) => x.value === f)?.label ?? f;

/** « DUPONT Marie » ou la dénomination de l'entreprise. */
export const nomDonateur = (d: Pick<Don, 'Nom' | 'Prenom'>) =>
  [d.Nom, d.Prenom].filter(Boolean).join(' ');
