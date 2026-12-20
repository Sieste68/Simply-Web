import {
  calculerNumTVA,
  ibanValide,
  problemeNumTVA,
  siretValide,
} from './parametres.regles';

describe('Règles des paramètres', () => {
  it('contrôle le SIRET, dont le cas de La Poste', () => {
    expect(siretValide('34063535800062')).toBe(true);
    expect(siretValide('73282932000074')).toBe(true);
    expect(siretValide('35600000049837')).toBe(true);
    expect(siretValide('35600000049838')).toBe(false);
    expect(siretValide('73282932000075')).toBe(false);
    expect(siretValide('732829320')).toBe(false);
  });

  it('calcule le n° de TVA depuis le SIREN', () => {
    expect(calculerNumTVA('732829320')).toBe('FR44732829320');
    expect(calculerNumTVA('356000000')).toBe('FR39356000000');
  });

  it('contrôle le n° de TVA et sa cohérence avec le SIREN', () => {
    expect(problemeNumTVA('FR44732829320', '732829320')).toBeNull();
    expect(problemeNumTVA('FR44732829320', '')).toBeNull();
    expect(problemeNumTVA('FR44732829320', '356000000')).toMatch(/SIRET/);
    expect(problemeNumTVA('FR123', '')).toMatch(/français/);
    expect(problemeNumTVA('BE0123456789', '732829320')).toBeNull();
    expect(problemeNumTVA('44732829320', '')).toMatch(/préfixe/);
  });

  it('accepte les vrais IBAN, dont les 27 caractères français', () => {
    expect(ibanValide('FR7630006000011234567890189')).toBe(true);
    expect(ibanValide('DE89370400440532013000')).toBe(true);
    expect(ibanValide('GB82WEST12345698765432')).toBe(true);
    expect(ibanValide('FR7630006000011234567890188')).toBe(false);
    expect(ibanValide('FR763000600001123456789')).toBe(false);
    expect(ibanValide('')).toBe(false);
  });
});
