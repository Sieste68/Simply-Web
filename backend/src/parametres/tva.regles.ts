/**
 * Régime de TVA de l'association (`ExonerationTVA` des paramètres de facturation) :
 * aucune = tout est soumis à la TVA ; 293B = franchise en base ; 261 = tout est exonéré ;
 * mixte = activités taxées et activités exonérées, le choix se faisant sur chacune
 * (BOI-TVA-CHAMP-30-10-30-10, § 440 : opérations accessoires imposées dans les conditions de droit commun).
 */
export const REGIMES_TVA = ['aucune', '293B', '261', 'mixte'] as const;
export type RegimeTVA = (typeof REGIMES_TVA)[number];

/** Exonérations de l'article 261 du CGI, au choix : services aux membres (7-1°-a), formation (4-4°-a). */
export const MOTIFS_EXONERATION = ['261-7', '261-4'] as const;
export type MotifExoneration = (typeof MOTIFS_EXONERATION)[number];

/** Motif d'une ligne à 0 % ; vide si un taux s'applique. */
export const MOTIFS_TVA = ['', '293B', ...MOTIFS_EXONERATION] as const;
export type MotifTVA = (typeof MOTIFS_TVA)[number];

export interface TVA {
  TauxTVA: number;
  MotifTVA: string;
}

/** TVA d'une activité ou d'une ligne dans le régime actuel, quelle que soit celle demandée. */
export function tvaApplicable(
  reglages: { ExonerationTVA: RegimeTVA; MotifExoneration: MotifExoneration },
  demandee: TVA,
): { TauxTVA: number; MotifTVA: MotifTVA } {
  switch (reglages.ExonerationTVA) {
    case '293B':
      return { TauxTVA: 0, MotifTVA: '293B' };
    case '261':
      return { TauxTVA: 0, MotifTVA: reglages.MotifExoneration };
    case 'mixte': {
      const motif = MOTIFS_EXONERATION.find((m) => m === demandee.MotifTVA);
      return motif
        ? { TauxTVA: 0, MotifTVA: motif }
        : { TauxTVA: demandee.TauxTVA, MotifTVA: '' };
    }
    case 'aucune':
      return { TauxTVA: demandee.TauxTVA, MotifTVA: '' };
  }
}

/** Vrai pour un taux à 0 % que rien ne justifie : à corriger avant d'émettre une facture. */
export function tvaIncomplete({ TauxTVA, MotifTVA }: TVA): boolean {
  return TauxTVA === 0 && MotifTVA === '';
}
