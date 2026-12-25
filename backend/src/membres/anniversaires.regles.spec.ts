import {
  feteDuJour,
  paques,
  prochainAnniversaire,
  prochains,
} from './anniversaires.regles';

describe('Anniversaires et fêtes', () => {
  it('calcule Pâques', () => {
    expect(paques(2024)).toBe('2024-03-31');
    expect(paques(2025)).toBe('2025-04-20');
    expect(paques(2026)).toBe('2026-04-05');
    expect(paques(2027)).toBe('2027-03-28');
  });

  it('donne la fête du jour, droit local compris', () => {
    expect(feteDuJour('2026-12-25', false)).toBe('Joyeux Noël');
    expect(feteDuJour('2027-01-01', false)).toBe('Bonne année 2027');
    expect(feteDuJour('2026-05-14', false)).toBe('Ascension');
    expect(feteDuJour('2026-05-25', false)).toBe('Lundi de Pentecôte');
    expect(feteDuJour('2026-11-01', false)).toBe('Toussaint');
    expect(feteDuJour('2026-04-03', false)).toBeNull();
    expect(feteDuJour('2026-04-03', true)).toBe('Vendredi saint');
    expect(feteDuJour('2026-12-26', false)).toBeNull();
    expect(feteDuJour('2026-12-26', true)).toBe('Saint-Étienne');
    expect(feteDuJour('2026-06-10', true)).toBeNull();
  });

  it("trouve le prochain anniversaire, aujourd'hui compris, 29 février au 1er mars", () => {
    expect(prochainAnniversaire('1990-12-25', '2026-12-25')).toBe('2026-12-25');
    expect(prochainAnniversaire('1990-03-10', '2026-12-25')).toBe('2027-03-10');
    expect(prochainAnniversaire('2000-02-29', '2026-12-25')).toBe('2027-03-01');
    expect(prochainAnniversaire('2000-02-29', '2027-12-25')).toBe('2028-02-29');
  });

  it('réunit les membres de la prochaine date', () => {
    const m = (PK_UUID: string, NomComplet: string, Naissance: string) => ({
      PK_UUID,
      NomComplet,
      Naissance,
    });
    expect(prochains([], '2026-12-25')).toBeNull();
    expect(
      prochains(
        [
          m('A', 'MARTIN Léa', '1990-01-03'),
          m('B', 'DURAND Luc', '2010-01-03'),
          m('C', 'PETIT Inès', '1985-02-01'),
        ],
        '2026-12-25',
      ),
    ).toEqual({
      Date: '2027-01-03',
      DansJours: 9,
      Membres: [
        { PK_UUID: 'B', NomComplet: 'DURAND Luc', Age: 17 },
        { PK_UUID: 'A', NomComplet: 'MARTIN Léa', Age: 37 },
      ],
    });
  });
});
