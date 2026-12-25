import {
  debutDeSaison,
  exerciceSuivant,
  exerciceTermine,
  finDeSaison,
  lendemain,
} from './cloture.regles';

describe('Exercices clôturés', () => {
  it('suit la saison de gestion', () => {
    expect(debutDeSaison('2026-03-15', 1)).toBe('2026-01-01');
    expect(finDeSaison('2026-03-15', 1)).toBe('2026-12-31');
    expect(debutDeSaison('2026-03-15', 9)).toBe('2025-09-01');
    expect(finDeSaison('2026-03-15', 9)).toBe('2026-08-31');
    expect(finDeSaison('2024-01-10', 3)).toBe('2024-02-29'); // année bissextile
    expect(lendemain('2026-12-31')).toBe('2027-01-01');
  });

  it('propose l’exercice suivant', () => {
    expect(exerciceSuivant(null, null, 1)).toBeNull();
    // Premier : saison de la plus ancienne pièce
    expect(exerciceSuivant(null, '2024-05-02', 1)).toEqual({
      Du: '2024-01-01',
      Au: '2024-12-31',
      Libelle: '2024',
    });
    expect(exerciceSuivant(null, '2024-05-02', 9)).toEqual({
      Du: '2023-09-01',
      Au: '2024-08-31',
      Libelle: '2023-2024',
    });
    // Ensuite : lendemain du dernier clos
    expect(exerciceSuivant('2024-12-31', '2020-01-01', 1)?.Du).toBe(
      '2025-01-01',
    );
    // Saison changée de janvier à septembre : exercice court, une fois
    expect(exerciceSuivant('2025-12-31', null, 9)).toEqual({
      Du: '2026-01-01',
      Au: '2026-08-31',
      Libelle: '2026',
    });
  });

  it('ne clôture qu’un exercice terminé', () => {
    const e = { Du: '2026-01-01', Au: '2026-12-31', Libelle: '2026' };
    expect(exerciceTermine(e, '2026-12-31')).toBe(false);
    expect(exerciceTermine(e, '2027-01-01')).toBe(true);
  });
});
