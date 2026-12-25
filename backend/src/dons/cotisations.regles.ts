import { pourcentage, proportion } from '../factures/factures.regles';

/** Ligne de facture ; montants en centimes. */
export interface LigneCotisation {
  Quantite: number;
  PrixUnitaire: number;
  TauxTVA: number;
  /** Activité cochée « Cotisation ouvrant droit à reçu fiscal ». */
  Cotisation: boolean;
}

/** Mouvement de caisse d'un paiement de la facture (règlement ou acompte), annulations retirées. */
export interface Versement {
  /** AAAA-MM-JJ. */
  Date: string;
  /** Centimes. */
  Montant: number;
  TypePaiement: string;
}

/** Part de la cotisation versée une année civile : un don, donc un reçu possible. */
export interface PartCotisation {
  Annee: number;
  /** Dernier versement de l'année (AAAA-MM-JJ). */
  DateDuDon: string;
  /** Centimes. */
  Montant: number;
  TypePaiement: string;
}

/**
 * Part TTC des lignes de cotisation dans le TTC de la facture, en centimes : remise et TVA réparties
 * au prorata du montant TTC brut de chaque ligne.
 */
export function montantCotisation(
  lignes: LigneCotisation[],
  ttc: number,
): number {
  const brut = (l: LigneCotisation) => {
    const ht = l.Quantite * l.PrixUnitaire;
    return ht + pourcentage(ht, l.TauxTVA);
  };
  const total = lignes.reduce((s, l) => s + brut(l), 0);
  const cotisation = lignes
    .filter((l) => l.Cotisation)
    .reduce((s, l) => s + brut(l), 0);
  return total <= 0 || cotisation <= 0 || ttc <= 0
    ? 0
    : proportion(ttc, cotisation, total);
}

/** Le CE qui paie l'association verse à la place du membre (décision du 25/12/2026). */
export const TIERS_PAYANT = 'Participation CE';

/**
 * Paiements faits par le membre lui-même. Chèques-vacances, coupons et chèques sport lui appartiennent et sont
 * remis en son nom : ils comptent (décision du 25/12/2026, aucun texte ne les écarte) ; seule la participation
 * du CE, versée par le CE, ne compte pas.
 */
export const paiementPersonnel = (type: string): boolean =>
  type !== TIERS_PAYANT;

/**
 * Cotisation répartie entre les versements : la réduction d'impôt compte les sommes versées pendant l'année
 * (article 200 du CGI), d'où une part par année civile. Seuls les paiements du membre lui-même comptent ;
 * `Exclu` : part payée par le CE (centimes).
 */
export function partsCotisation(
  cotisation: number,
  versements: Versement[],
): { Parts: PartCotisation[]; Exclu: number } {
  const positifs = versements.filter((v) => v.Montant > 0);
  const total = positifs.reduce((s, v) => s + v.Montant, 0);

  if (cotisation <= 0 || total <= 0) {
    return { Parts: [], Exclu: 0 };
  }

  const personnels = positifs.filter((v) => paiementPersonnel(v.TypePaiement));
  const annees = new Map<number, Versement[]>();

  for (const v of personnels) {
    const annee = Number(v.Date.slice(0, 4));
    annees.set(annee, [...(annees.get(annee) ?? []), v]);
  }

  const tout = personnels.length === positifs.length;
  const ordre = [...annees.keys()].sort((a, b) => a - b);
  let reparti = 0;
  const Parts = ordre.map((Annee, rang) => {
    const liste = annees.get(Annee)!;
    const verse = liste.reduce((s, v) => s + v.Montant, 0);
    // Tout payé par le membre : la dernière année prend l'écart d'arrondi
    const Montant =
      tout && rang === ordre.length - 1
        ? cotisation - reparti
        : proportion(cotisation, verse, total);
    reparti += Montant;
    const principal = [...liste].sort(
      (a, b) => b.Montant - a.Montant || b.Date.localeCompare(a.Date),
    )[0];
    return {
      Annee,
      DateDuDon: liste
        .map((v) => v.Date)
        .sort()
        .at(-1)!,
      Montant,
      TypePaiement: principal.TypePaiement,
    };
  });
  return {
    Parts: Parts.filter((p) => p.Montant > 0),
    Exclu: cotisation - reparti,
  };
}
