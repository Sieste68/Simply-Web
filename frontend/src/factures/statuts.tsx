import { Tag } from 'antd';

/** À partir de ce statut, la facture est émise et ne se modifie plus. */
export const STATUT_EMISE = 2;

/** Types BT-3 ; seuls 380 et 386 se choisissent sur un brouillon. */
export const TYPES: Record<number, string> = {
  380: 'Facture',
  381: 'Avoir',
  384: 'Facture rectificative',
  386: "Facture d'acompte",
};

export const STATUT_PAYEE = 4;

const STATUTS = [
  { label: 'Brouillon', color: 'blue' },
  { label: 'Brouillon', color: 'blue' },
  { label: 'Émise', color: 'orange' },
  { label: 'Payée en partie', color: 'gold' },
  { label: 'Payée', color: 'green' },
  { label: 'Annulée', color: undefined },
];

export function Statut({ statut }: { statut: number }) {
  const { label, color } = STATUTS[statut] ?? { label: 'Inconnu' };
  return <Tag color={color}>{label}</Tag>;
}
