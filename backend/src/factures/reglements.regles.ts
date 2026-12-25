import type { Prisma } from '../generated/prisma/client';
import {
  enCentimes,
  proportion,
  STATUT_EMISE,
  TYPE_AVOIR,
} from './factures.regles';

export const STATUT_PARTIEL = 3;
export const STATUT_PAYEE = 4;
export const STATUT_ANNULEE = 5;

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

/** Retire les lignes annulées et leur inverse ; `lignes` peut n'être qu'une partie des `toutes`. */
export function sansAnnulations<
  T extends { PK_UUID: string; AnnuleUUID: string | null },
>(lignes: T[], toutes: { AnnuleUUID: string | null }[] = lignes): T[] {
  const annulees = new Set(toutes.map((l) => l.AnnuleUUID));
  return lignes.filter((l) => !l.AnnuleUUID && !annulees.has(l.PK_UUID));
}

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

interface Montants {
  Type: number;
  Statut: number;
  TotalHT: Prisma.Decimal;
  TotalTVA: Prisma.Decimal;
  RemiseCalculee: Prisma.Decimal;
  Acompte: Prisma.Decimal;
  allReglements: { Montant: Prisma.Decimal }[];
  /** Factures d'acompte (386) déduites dans cette facture finale. */
  allAcomptesDeduits: MontantsFacture[];
}

/** Montants enregistrés d'une facture, d'où se tire son TTC. */
export type MontantsFacture = {
  TotalHT: Prisma.Decimal;
  TotalTVA: Prisma.Decimal;
  RemiseCalculee: Prisma.Decimal;
};

/** Sélection Prisma des montants d'une facture d'acompte déduite. */
export const CHAMPS_DEDUITE = {
  TotalHT: true,
  TotalTVA: true,
  RemiseCalculee: true,
} as const;

/** TTC d'une facture enregistrée, en centimes (TotalHT est avant remise, comme dans 4D). */
export const ttcCentimes = (f: MontantsFacture): number =>
  enCentimes(f.TotalHT.minus(f.RemiseCalculee).plus(f.TotalTVA).toNumber());

/** TTC et TVA des factures d'acompte déduites, en centimes : ce qui est déjà facturé (et payé ou dû à part). */
export function deduitCentimes(acomptes: MontantsFacture[]): {
  TTC: number;
  TVA: number;
} {
  return acomptes.reduce(
    (s, a) => ({
      TTC: s.TTC + ttcCentimes(a),
      TVA: s.TVA + enCentimes(a.TotalTVA.toNumber()),
    }),
    { TTC: 0, TVA: 0 },
  );
}

const totalReglements = (f: Pick<Montants, 'allReglements'>) =>
  f.allReglements.reduce((s, r) => s + enCentimes(r.Montant.toNumber()), 0);

/** Déjà versé par le client, acompte compris, en centimes. */
export const recuCentimes = (
  f: Pick<Montants, 'Acompte' | 'allReglements'>,
): number => enCentimes(f.Acompte.toNumber()) + totalReglements(f);

/**
 * Reste à payer, en centimes. Avoir : reste à rembourser, c'est-à-dire ce que le client avait versé
 * sur la facture annulée. Facture annulée : rien.
 */
export function resteCentimes(
  f: Montants & {
    oneOrigine: Pick<Montants, 'Acompte' | 'allReglements'> | null;
  },
): number {
  if (f.Statut === STATUT_ANNULEE) {
    return 0;
  }

  if (f.Type === TYPE_AVOIR) {
    return (f.oneOrigine ? recuCentimes(f.oneOrigine) : 0) - totalReglements(f);
  }

  // Les factures d'acompte déduites se paient (ou restent dues) sur elles-mêmes
  return (
    ttcCentimes(f) - deduitCentimes(f.allAcomptesDeduits).TTC - recuCentimes(f)
  );
}

/** Texte du mouvement de caisse, sans le nom du client : il doit pouvoir disparaître de la base. */
export function descriptionCaisse(
  nature: 'acompte' | 'reglement' | 'remboursement',
  /** Vide pour un brouillon. */
  numero: string,
  TypePaiement: string,
  NumeroCheque: string,
): string {
  const objet = numero
    ? `${{ acompte: 'Acompte facture ', reglement: '', remboursement: 'Remboursement, avoir ' }[nature]}${numero}`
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

/** Partage un montant en centimes selon des poids : la somme des parts est toujours exacte. */
export function repartir(centimes: number, poids: number[]): number[] {
  const total = poids.reduce((s, p) => s + p, 0);
  let cumul = 0;
  let donne = 0;
  return poids.map((p, i) => {
    cumul += p;
    // Poids tous nuls : tout sur la dernière part
    const jusque =
      i === poids.length - 1
        ? centimes
        : total === 0
          ? 0
          : Math.round((centimes * cumul) / total);
    const part = jusque - donne;
    donne = jusque;
    return part;
  });
}
