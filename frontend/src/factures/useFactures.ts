import type { FactureListe } from '../types';
import { useListe } from '../useListe';

export function useFactures(criteres: Record<string, string>) {
  const { lignes, ...reste } = useListe<FactureListe>('/factures', criteres);
  return { factures: lignes, ...reste };
}
