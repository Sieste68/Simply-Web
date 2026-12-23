import {
  EMAIL_REGEX,
  anniversaireValide,
  normaliserNom,
  normaliserPrenom,
  nouvelUuid,
} from './utilisateurs.regles';

describe('Règles de saisie des utilisateurs', () => {
  it('met le nom en majuscules, accents compris', () => {
    expect(normaliserNom('  dupont   de la  forêt ')).toBe(
      'DUPONT DE LA FORÊT',
    );
  });

  it('met une majuscule à chaque partie du prénom, le reste inchangé', () => {
    expect(normaliserPrenom('jean-pierre')).toBe('Jean-Pierre');
    expect(normaliserPrenom('  marie   éloïse ')).toBe('Marie Éloïse');
    expect(normaliserPrenom('anne-SOPHIE')).toBe('Anne-SOPHIE');
  });

  it("valide l'e-mail comme ZfCheck_Email", () => {
    expect(EMAIL_REGEX.test('jean.dupont+asso@exemple.solutions')).toBe(true);
    expect(EMAIL_REGEX.test('a@b.fr')).toBe(true);
    expect(EMAIL_REGEX.test('a@b.f')).toBe(false);
    expect(EMAIL_REGEX.test('sans-arobase.fr')).toBe(false);
    expect(EMAIL_REGEX.test('a..b@exemple.fr')).toBe(false);
  });

  it("contrôle l'anniversaire au format JJMM", () => {
    expect(anniversaireValide('')).toBe(true);
    expect(anniversaireValide('2902')).toBe(true);
    expect(anniversaireValide('3104')).toBe(false);
    expect(anniversaireValide('0013')).toBe(false);
    expect(anniversaireValide('12/5')).toBe(false);
  });

  it('génère un UUID au format 4D', () => {
    expect(nouvelUuid()).toMatch(/^[0-9A-F]{32}$/);
  });
});
