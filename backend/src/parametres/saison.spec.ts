import { anneeSaison } from './saison';

describe('anneeSaison', () => {
  it.each([
    ['2026-01-01', 1, 2026],
    ['2026-12-31', 1, 2026],
    ['2026-08-31', 9, 2025],
    ['2026-09-01', 9, 2026],
    ['2026-11-30', 12, 2025],
  ])('%s, début au mois %i : %i', (date, debut, annee) => {
    expect(anneeSaison(new Date(date), debut)).toBe(annee);
  });
});
