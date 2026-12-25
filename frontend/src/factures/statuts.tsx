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

export const TYPE_AVOIR = 381;
/** Facture ordinaire (ni avoir, ni facture d'acompte). */
export const TYPE_FACTURE = 380;

export const STATUT_PAYEE = 4;
export const STATUT_ANNULEE = 5;

const STATUTS = [
  { label: 'Brouillon', color: 'blue' },
  { label: 'Brouillon', color: 'blue' },
  { label: 'Émise', color: 'orange' },
  { label: 'Payée en partie', color: 'gold' },
  { label: 'Payée', color: 'green' },
  { label: 'Annulée', color: undefined },
];

/** Pour un avoir, l'argent va dans l'autre sens. */
const STATUTS_AVOIR: typeof STATUTS = [
  STATUTS[0],
  STATUTS[1],
  { label: 'À rembourser', color: 'orange' },
  { label: 'Remboursé en partie', color: 'gold' },
  { label: 'Soldé', color: 'green' },
];

export function lireStatut(
  statut: number,
  type: number,
): { label: string; color?: string } {
  return (
    (type === TYPE_AVOIR ? STATUTS_AVOIR : STATUTS)[statut] ?? {
      label: 'Inconnu',
    }
  );
}

export function Statut({ statut, type }: { statut: number; type: number }) {
  const { label, color } = lireStatut(statut, type);
  return <Tag color={color}>{label}</Tag>;
}

/** Facture d'acompte (BT-3), déductible ensuite dans une facture finale. */
export const TYPE_ACOMPTE = 386;
