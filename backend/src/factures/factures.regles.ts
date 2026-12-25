/**
 * Calcul des factures, en centimes entiers : jamais de nombre à virgule dans un total.
 * Règles de Facture_calculTVA (4D), sauf la remise en %, arrondie au centime et non à l'euro.
 */

/** À partir de ce statut, la facture est émise : plus rien ne se modifie. */
export const STATUT_EMISE = 2;

/**
 * Types BT-3 d'un brouillon : 380 facture, 386 facture d'acompte.
 * L'avoir (381) est créé depuis la facture qu'il annule.
 */
export const TYPES_FACTURE = [380, 386] as const;

export const TYPE_AVOIR = 381;

/** Facture d'acompte (BT-3), déductible ensuite dans une facture finale (cadre S4). */
export const TYPE_ACOMPTE = 386;

/** Plus grand montant accepté par la base (numeric(12,2)), en centimes. */
export const MONTANT_MAX = 999_999_999_999;

export interface LigneCalcul {
  Quantite: number;
  /** Prix unitaire HT, en centimes. */
  PrixUnitaire: number;
  /** En pourcentage : 20 pour 20 %. */
  TauxTVA: number;
}

export interface GroupeTVA {
  TauxTVA: number;
  /** Total des lignes du taux, avant remise. */
  Brut: number;
  /** Part de la remise globale. */
  Remise: number;
  /** Base soumise à la TVA : brut - remise. */
  Base: number;
  TVA: number;
}

export interface Totaux {
  /** Total HT des lignes, avant remise (`Factures.TotalHT`, comme dans 4D). */
  Lignes: number;
  Remise: number;
  /** Total HT après remise. */
  HT: number;
  TVA: number;
  TTC: number;
  Groupes: GroupeTVA[];
}

/** a × b / c arrondi à l'entier le plus proche, moitié vers le haut ; nombres positifs. */
export function proportion(a: number, b: number, c: number): number {
  const diviseur = BigInt(c);
  return Number((BigInt(a) * BigInt(b) * 2n + diviseur) / (2n * diviseur));
}

/** Pourcentage d'un montant en centimes ; 4 décimales au plus dans le pourcentage. */
export function pourcentage(montant: number, pourcent: number): number {
  return proportion(montant, Math.round(pourcent * 10_000), 1_000_000);
}

export function enCentimes(euros: number): number {
  return Math.round(euros * 100);
}

export function totalLignes(lignes: LigneCalcul[]): number {
  return lignes.reduce((s, l) => s + l.Quantite * l.PrixUnitaire, 0);
}

/**
 * Lignes groupées par taux, dans leur ordre ; remise répartie au prorata, le dernier groupe
 * recevant l'écart d'arrondi ; TVA arrondie par taux.
 */
export function calculer(lignes: LigneCalcul[], remise: number): Totaux {
  const total = totalLignes(lignes);
  const parTaux = new Map<number, number>();

  for (const l of lignes) {
    parTaux.set(
      l.TauxTVA,
      (parTaux.get(l.TauxTVA) ?? 0) + l.Quantite * l.PrixUnitaire,
    );
  }

  let reste = remise;
  let brutRestant = total;
  const Groupes = [...parTaux].map(([TauxTVA, Brut]) => {
    brutRestant -= Brut;
    // Bornes utiles seulement avec des montants de quelques centimes : ni part négative,
    // ni reste de remise plus grand que les groupes suivants (le dernier prend tout le reste)
    const prorata = total === 0 ? 0 : proportion(remise, Brut, total);
    const Remise = Math.min(reste, Math.max(prorata, reste - brutRestant));
    reste -= Remise;
    const Base = Brut - Remise;
    return { TauxTVA, Brut, Remise, Base, TVA: pourcentage(Base, TauxTVA) };
  });
  const TVA = Groupes.reduce((s, g) => s + g.TVA, 0);
  const HT = total - remise;
  return { Lignes: total, Remise: remise, HT, TVA, TTC: HT + TVA, Groupes };
}
