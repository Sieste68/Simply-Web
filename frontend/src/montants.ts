const euros = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
});

/** 12.5 devient « 12,50 € ». */
export function formaterEuros(montant: number): string {
  return euros.format(montant);
}
