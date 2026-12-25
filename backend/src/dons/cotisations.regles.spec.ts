import { montantCotisation, partsCotisation } from './cotisations.regles';

const v = (Date: string, Montant: number, TypePaiement = 'Chèque') => ({
  Date,
  Montant,
  TypePaiement,
});

describe('Reçu fiscal d’une cotisation', () => {
  it('prend la part TTC des lignes de cotisation, remise comprise', () => {
    const lignes = [
      { Quantite: 1, PrixUnitaire: 3000, TauxTVA: 0, Cotisation: true },
      { Quantite: 2, PrixUnitaire: 5000, TauxTVA: 20, Cotisation: false },
    ];
    // Brut TTC : 30 + 120 = 150 € ; facture remisée à 135 € : cotisation 27 €
    expect(montantCotisation(lignes, 13500)).toBe(2700);
    expect(montantCotisation(lignes.slice(1), 12000)).toBe(0);
    expect(montantCotisation([], 0)).toBe(0);
  });

  it('un seul versement : une part, à sa date', () => {
    expect(partsCotisation(3000, [v('2026-03-10', 3000)])).toEqual({
      Parts: [
        {
          Annee: 2026,
          DateDuDon: '2026-03-10',
          Montant: 3000,
          TypePaiement: 'Chèque',
        },
      ],
      Exclu: 0,
    });
  });

  it('versements la même année : date du dernier, paiement le plus fort', () => {
    const { Parts } = partsCotisation(1000, [
      v('2026-01-15', 4000, 'Espèce'),
      v('2026-06-01', 6000, 'Virement'),
    ]);
    expect(Parts).toEqual([
      {
        Annee: 2026,
        DateDuDon: '2026-06-01',
        Montant: 1000,
        TypePaiement: 'Virement',
      },
    ]);
  });

  it('versements sur deux années : une part par année, sans perdre de centime', () => {
    const { Parts, Exclu } = partsCotisation(10000, [
      v('2026-12-20', 3333),
      v('2027-01-10', 3333),
      v('2027-02-10', 3334),
    ]);
    expect(Parts.map((p) => [p.Annee, p.DateDuDon, p.Montant])).toEqual([
      [2026, '2026-12-20', 3333],
      [2027, '2027-02-10', 6667],
    ]);
    expect(Exclu).toBe(0);
  });

  it('écarte seulement la part payée par le CE ; chèques-vacances et coupons comptent', () => {
    const { Parts, Exclu } = partsCotisation(10000, [
      v('2026-03-01', 6000, 'CB'),
      v('2026-03-01', 4000, 'Participation CE'),
    ]);
    expect(Parts.map((p) => p.Montant)).toEqual([6000]);
    expect(Exclu).toBe(4000);
    expect(
      partsCotisation(5000, [v('2026-03-01', 5000, 'Coupon sport')]).Parts,
    ).toEqual([
      {
        Annee: 2026,
        DateDuDon: '2026-03-01',
        Montant: 5000,
        TypePaiement: 'Coupon sport',
      },
    ]);
    const ancv = partsCotisation(3000, [
      v('2026-04-01', 2000, 'Chèque vacance (ANCV)'),
      v('2026-04-01', 1000, 'Espèce'),
    ]);
    expect(ancv).toEqual({
      Parts: [
        {
          Annee: 2026,
          DateDuDon: '2026-04-01',
          Montant: 3000,
          TypePaiement: 'Chèque vacance (ANCV)',
        },
      ],
      Exclu: 0,
    });
  });
});
