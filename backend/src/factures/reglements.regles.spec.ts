import { montantEnLettres, nombreEnLettres } from './montant-lettres';
import {
  descriptionCaisse,
  repartir,
  repartirTVA,
  sansAnnulations,
  statutSelonReglements,
} from './reglements.regles';

describe('nombreEnLettres', () => {
  it.each([
    [0, 'zéro'],
    [17, 'dix-sept'],
    [21, 'vingt et un'],
    [70, 'soixante-dix'],
    [71, 'soixante et onze'],
    [80, 'quatre-vingts'],
    [81, 'quatre-vingt-un'],
    [91, 'quatre-vingt-onze'],
    [99, 'quatre-vingt-dix-neuf'],
    [100, 'cent'],
    [200, 'deux cents'],
    [201, 'deux cent un'],
    [1000, 'mille'],
    [1001, 'mille un'],
    [80_000, 'quatre-vingt mille'],
    [200_000, 'deux cent mille'],
    [1_999, 'mille neuf cent quatre-vingt-dix-neuf'],
    [80_000_000, 'quatre-vingts millions'],
    [1_200_000_300, 'un milliard deux cents millions trois cents'],
  ])('%i', (n, texte) => expect(nombreEnLettres(n)).toBe(texte));
});

describe('montantEnLettres', () => {
  it.each([
    [0, 'zéro euro'],
    [1, 'un centime'],
    [100, 'un euro'],
    [19_945, 'cent quatre-vingt-dix-neuf euros et quarante-cinq centimes'],
    [100_000_000, "un million d'euros"],
    [200_010_001, 'deux millions cent euros et un centime'],
  ])('%i centimes', (n, texte) => expect(montantEnLettres(n)).toBe(texte));
});

describe('règlements', () => {
  it('donne le statut', () => {
    expect(statutSelonReglements(100, 0)).toBe(2);
    expect(statutSelonReglements(100, 1)).toBe(3);
    expect(statutSelonReglements(0, 1)).toBe(4);
    // Acompte égal au total, sans règlement
    expect(statutSelonReglements(0, 0)).toBe(4);
  });

  it('écarte un paiement annulé et son inverse', () => {
    const l = (PK_UUID: string, AnnuleUUID: string | null = null) => ({
      PK_UUID,
      AnnuleUUID,
    });
    expect(sansAnnulations([l('A'), l('B', 'A'), l('C')])).toEqual([l('C')]);
    // Acompte annulé par un règlement
    expect(sansAnnulations([l('A')], [l('B', 'A')])).toEqual([]);
  });

  it('répartit la TVA sans perdre un centime', () => {
    const facture = { TTC: 10_000, TVA: 1_667 };
    const m = (TTC: number, TVA = 0, Fige = false) => ({ TTC, TVA, Fige });
    for (const montants of [
      [3_333, 3_333, 3_334],
      Array.from({ length: 10_000 }, () => 1),
      [1, 9_999],
    ]) {
      const parts = repartirTVA(
        montants.map((t) => m(t)),
        facture,
      );
      expect(parts.reduce((s, p) => s + p, 0)).toBe(1_667);
      expect(Math.min(...parts)).toBeGreaterThanOrEqual(0);
    }
    // Un mouvement vérifié garde sa TVA ; les suivants compensent
    expect(repartirTVA([m(5_000, 0, true), m(5_000)], facture)).toEqual([
      0, 1_667,
    ]);
    // Acompte annulé dans 4D par une ligne négative
    expect(repartirTVA([m(5_000), m(-5_000)], facture)).toEqual([834, -834]);
    expect(repartirTVA([m(100)], { TTC: 0, TVA: 0 })).toEqual([0]);
  });

  it('décrit le mouvement sans nom de client', () => {
    expect(descriptionCaisse('reglement', '2026-00001', 'Chèque', '123')).toBe(
      '2026-00001 - Chèque 123',
    );
    expect(descriptionCaisse('acompte', '', 'CB', '')).toBe(
      'Acompte (facture non émise) - CB',
    );
  });

  it('partage un montant sans perdre un centime', () => {
    expect(repartir(1000, [1, 1, 1])).toEqual([333, 334, 333]);
    expect(repartir(500, [0, 0])).toEqual([0, 500]);
    expect(repartir(500, [])).toEqual([]);
  });
});
