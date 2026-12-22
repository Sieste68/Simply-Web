import { aEffacer, dateAuto, nomAuto } from './conservation';

describe('Conservation des sauvegardes', () => {
  /** Une sauvegarde par jour à 3 h, `jours` jours avant le 22/12/2026. */
  const auto = (jours: number, heure = 3) =>
    nomAuto(new Date(2026, 11, 22 - jours, heure, 0, 0));

  it('relit la date de son nom, et ignore les autres fichiers', () => {
    expect(dateAuto('auto-2026-12-22-031502.sauvegarde')).toEqual(
      new Date(2026, 11, 22, 3, 15, 2),
    );
    expect(dateAuto('ma-copie.sauvegarde')).toBeNull();
    expect(dateAuto('auto-2026-12-22-031502.sauvegarde.partiel')).toBeNull();
  });

  it('garde 7 jours, 4 semaines et 12 mois sur deux ans de sauvegardes quotidiennes', () => {
    const noms = Array.from({ length: 730 }, (_, i) => auto(i));
    const restants = new Set(noms);
    aEffacer(noms).forEach((n) => restants.delete(n));

    // 7 derniers jours
    for (let i = 0; i < 7; i++) expect(restants.has(auto(i))).toBe(true);
    // 12 mois : la plus récente de chaque mois (fin de mois), de décembre 2026 à janvier 2026
    expect(restants.has(auto(52))).toBe(true); // 31/10/2026
    expect(restants.has(auto(83))).toBe(true); // 30/09/2026
    expect(restants.has(auto(84))).toBe(false); // 29/09/2026
    expect(restants.has(nomAuto(new Date(2026, 0, 31, 3)))).toBe(true);
    expect(restants.has(nomAuto(new Date(2025, 11, 31, 3)))).toBe(false);
    // Semaines : dimanches 13/12 et 06/12 en plus des 7 jours
    expect(restants.has(auto(9))).toBe(true);
    expect(restants.has(auto(16))).toBe(true);
    expect(restants.has(auto(8))).toBe(false);
    // 7 jours + 2 semaines + 11 mois (décembre est déjà compté)
    expect(restants.size).toBe(20);
  });

  it('ne supprime rien quand il y a peu de sauvegardes espacées', () => {
    const noms = [auto(0), auto(200), auto(400), 'manuelle.sauvegarde'];
    expect(aEffacer(noms)).toEqual([]);
  });

  it('garde la plus récente d’un jour à plusieurs sauvegardes', () => {
    expect(aEffacer([auto(0, 1), auto(0, 9), auto(0, 5)])).toEqual([
      auto(0, 5),
      auto(0, 1),
    ]);
  });
});
