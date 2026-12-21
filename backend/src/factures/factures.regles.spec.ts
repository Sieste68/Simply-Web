import {
  calculer,
  enCentimes,
  pourcentage,
  proportion,
} from './factures.regles';

const ligne = (Quantite: number, PrixUnitaire: number, TauxTVA: number) => ({
  Quantite,
  PrixUnitaire,
  TauxTVA,
});

describe('Calcul des factures', () => {
  it('arrondit la moitié vers le haut, sans erreur de virgule', () => {
    expect(proportion(5, 1, 10)).toBe(1);
    expect(proportion(4, 1, 10)).toBe(0);
    expect(enCentimes(1.15)).toBe(115);
    // 1,005 € : un calcul à virgule donnerait 1,00
    expect(pourcentage(2010, 5)).toBe(101);
    expect(pourcentage(12345, 10)).toBe(1235);
  });

  it('répartit la remise par taux, l’écart d’arrondi au dernier', () => {
    const t = calculer([ligne(3, 3333, 20), ligne(7, 1295, 5.5)], 1430);
    expect(t).toEqual({
      Lignes: 19064,
      Remise: 1430,
      HT: 17634,
      TVA: 2311,
      TTC: 19945,
      Groupes: [
        { TauxTVA: 20, Brut: 9999, Remise: 750, Base: 9249, TVA: 1850 },
        { TauxTVA: 5.5, Brut: 9065, Remise: 680, Base: 8385, TVA: 461 },
      ],
    });
  });

  it('accepte une facture vide ou gratuite', () => {
    expect(calculer([], 0)).toMatchObject({ TTC: 0, Groupes: [] });
    expect(calculer([ligne(1, 0, 20)], 0).TTC).toBe(0);
  });

  it('ne donne jamais de base négative, même avec de petits montants', () => {
    for (let nb = 1; nb <= 7; nb++) {
      const lignes = Array.from({ length: nb }, (_, taux) => ligne(1, 1, taux));

      for (let remise = 0; remise <= nb; remise++) {
        const { Groupes, HT } = calculer(lignes, remise);
        expect(Groupes.reduce((s, g) => s + g.Remise, 0)).toBe(remise);
        expect(HT).toBe(nb - remise);
        expect(Groupes.every((g) => g.Base >= 0 && g.Remise >= 0)).toBe(true);
      }
    }
  });

  it('donne à chaque taux le prorata exact, sauf au dernier (4D)', () => {
    let graine = 7;
    const hasard = (n: number) =>
      (graine = (graine * 1_103_515_245 + 12_345) % 2_147_483_648) % n;

    for (let i = 0; i < 5000; i++) {
      const lignes = Array.from({ length: 1 + hasard(5) }, () =>
        ligne(1 + hasard(9), 100 + hasard(100_000), [20, 10, 5.5][hasard(3)]),
      );
      const total = calculer(lignes, 0).Lignes;
      const remise = hasard(total);
      const { Groupes } = calculer(lignes, remise);

      for (const g of Groupes.slice(0, -1)) {
        expect(g.Remise).toBe(proportion(remise, g.Brut, total));
      }
    }
  });
});
