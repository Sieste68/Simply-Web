const pourcent = new Intl.NumberFormat('fr-FR', {
  style: 'percent',
  maximumFractionDigits: 2,
});

/** 5.5 devient « 5,5 % ». */
export function formaterTaux(taux: number): string {
  return pourcent.format(taux / 100);
}
