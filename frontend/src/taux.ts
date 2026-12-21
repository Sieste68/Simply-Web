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

interface ReglagesTVA {
  ExonerationTVA: string;
  TauxTVA: number[];
  TauxTVADefaut: number;
}

/** Réglages de TVA de l'association ; undefined tant qu'ils ne sont pas lus. */
export function useReglagesTVA() {
  const [reglages, setReglages] = useState<ReglagesTVA>();

  useEffect(() => {
    appeler<ReglagesTVA>('GET', '/parametres/facturation')
      .then(setReglages)
      .catch(() => undefined); // Sans la liste, le taux actuel reste proposé
  }, []);

  return (
    reglages && {
      ...reglages,
      exoneree: reglages.ExonerationTVA !== 'aucune',
    }
  );
}

/** Taux proposés ; un taux retiré des paramètres reste visible là où il est utilisé. */
export function optionsTaux(taux: number[] = [], actuel = 0) {
  return [...new Set([...taux, actuel])]
    .sort((a, b) => b - a)
    .map((t) => ({ value: t, label: formaterTaux(t) }));
}
