import { numeroDevisSuivant, validiteParDefaut } from './devis.regles';

describe('Règles des devis', () => {
  it('numérote les devis à partir de 1 chaque année', () => {
    expect(numeroDevisSuivant(undefined, '2026')).toBe('D2026-00001');
    expect(numeroDevisSuivant('D2026-00099', '2026')).toBe('D2026-00100');
    expect(numeroDevisSuivant('D2026-99999', '2026')).toBeNull();
  });

  it('propose une fin de validité en mois, sans déborder sur le mois suivant', () => {
    expect(validiteParDefaut('2026-01-15', 3)).toBe('2026-04-15');
    expect(validiteParDefaut('2026-12-21', 3)).toBe('2027-03-21');
    expect(validiteParDefaut('2026-11-30', 3)).toBe('2027-02-28');
    expect(validiteParDefaut('2027-11-30', 3)).toBe('2028-02-29');
    expect(validiteParDefaut('2026-12-31', 1)).toBe('2027-01-31');
    expect(validiteParDefaut('2026-12-21', 24)).toBe('2028-12-21');
  });
});
