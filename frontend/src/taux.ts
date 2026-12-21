import { useEffect, useState } from 'react';
import { appeler } from './api';

const pourcent = new Intl.NumberFormat('fr-FR', {
  style: 'percent',
  maximumFractionDigits: 2,
});

/** 5.5 devient « 5,5 % ». */
export function formaterTaux(taux: number): string {
  return pourcent.format(taux / 100);
}

/** TVA d'une activité ou d'une ligne de facture : un taux, ou 0 avec un motif. */
export interface TVA {
  TauxTVA: number;
  /** Vide si le taux s'applique. */
  MotifTVA: string;
}

/** Exonérations de l'article 261 du CGI, au choix du gestionnaire. */
export const MOTIFS_EXONERATION = [
  {
    value: '261-7',
    label: 'Services rendus aux membres (article 261, 7-1°-a du CGI)',
    court: 'Exo. membres',
  },
  {
    value: '261-4',
    label: 'Formation professionnelle (article 261, 4-4°-a du CGI)',
    court: 'Exo. formation',
  },
];

/** Forme courte, pour une liste ou une zone étroite. */
export function formaterTVA({ TauxTVA, MotifTVA }: TVA): string {
  return (
    MOTIFS_EXONERATION.find((m) => m.value === MotifTVA)?.court ??
    formaterTaux(TauxTVA)
  );
}

interface Reglages {
  /** aucune (tout est taxé), 293B, 261 (tout est exonéré) ou mixte. */
  ExonerationTVA: string;
  MotifExoneration: string;
  TauxTVA: number[];
  TauxTVADefaut: number;
}

export type ReglagesTVA = ReturnType<typeof preparer>;

function preparer(reglages: Reglages) {
  const regime = reglages.ExonerationTVA;
  const mixte = regime === 'mixte';
  /** La même partout, sans choix possible : franchise ou exonération complète. */
  const imposee: TVA | undefined =
    regime === '293B'
      ? { TauxTVA: 0, MotifTVA: '293B' }
      : regime === '261'
        ? { TauxTVA: 0, MotifTVA: reglages.MotifExoneration }
        : undefined;
  return {
    ...reglages,
    mixte,
    imposee,
    parDefaut: imposee ?? { TauxTVA: reglages.TauxTVADefaut, MotifTVA: '' },
    /** Même règle que le serveur (`tvaApplicable`), pour afficher ce qu'il enregistrera. */
    appliquer: (tva: TVA): TVA =>
      imposee ??
      (mixte && MOTIFS_EXONERATION.some((m) => m.value === tva.MotifTVA)
        ? { TauxTVA: 0, MotifTVA: tva.MotifTVA }
        : { TauxTVA: tva.TauxTVA, MotifTVA: '' }),
  };
}

/** Réglages de TVA de l'association ; undefined tant qu'ils ne sont pas lus. */
export function useReglagesTVA(): ReglagesTVA | undefined {
  const [reglages, setReglages] = useState<ReglagesTVA>();

  useEffect(() => {
    appeler<Reglages>('GET', '/parametres/facturation')
      .then((lus) => setReglages(preparer(lus)))
      .catch(() => undefined); // Sans les réglages, la TVA actuelle reste proposée
  }, []);

  return reglages;
}
