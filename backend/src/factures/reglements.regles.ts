import { proportion, STATUT_EMISE } from './factures.regles';

export const STATUT_PARTIEL = 3;
export const STATUT_PAYEE = 4;

/** `Documents.RefTable` des reçus (table Reglements dans 4D) : distingue le reçu du PDF de la facture. */
export const TABLE_RECUS = 17;

/** Natures de paiement de 4D, écrites à l'identique : elles servent aussi en caisse. */
export const TYPES_PAIEMENT = [
  'Chèque',
  'Espèce',
  'Virement',
  'CB',
  'Chèque vacance (ANCV)',
  'Participation CE',
  'Prélèvement',
  'Coupon sport',
  'Chèque Sport',
  'Autre',
] as const;

/** Statut d'une facture émise selon ce qui est payé ; montants en centimes. */
export function statutSelonReglements(
  reste: number,
  nbReglements: number,
): number {
  if (reste <= 0) {
    return STATUT_PAYEE;
  }

  return nbReglements > 0 ? STATUT_PARTIEL : STATUT_EMISE;
}

/** Texte du mouvement de caisse, sans le nom du client : il doit pouvoir disparaître de la base. */
export function descriptionCaisse(
  acompte: boolean,
  /** Vide pour un brouillon. */
  numero: string,
  TypePaiement: string,
  NumeroCheque: string,
): string {
  const objet = numero
    ? `${acompte ? 'Acompte facture ' : ''}${numero}`
    : 'Acompte (facture non émise)';
  return [objet, [TypePaiement, NumeroCheque].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(' - ')
    .slice(0, 255);
}

/**
 * Part de TVA de chaque encaissement, dans l'ordre, en centimes. Calculée sur les montants cumulés :
 * une facture entièrement payée retrouve exactement sa TVA. Un mouvement figé garde la sienne.
 */
export function repartirTVA(
  mouvements: { TTC: number; TVA: number; Fige: boolean }[],
  facture: { TTC: number; TVA: number },
): number[] {
  let encaisse = 0;
  let reparti = 0;
  return mouvements.map((m) => {
    encaisse += m.TTC;
    // Brouillon réduit après l'acompte : jamais plus que la TVA de la facture
    const base = Math.min(Math.max(encaisse, 0), facture.TTC);
    const attendu =
      facture.TTC > 0 ? proportion(facture.TVA, base, facture.TTC) : 0;
    const part = m.Fige ? m.TVA : attendu - reparti;
    reparti += part;
    return part;
  });
}
