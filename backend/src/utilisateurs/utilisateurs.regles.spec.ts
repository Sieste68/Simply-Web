import {
  EMAIL_REGEX,
  anniversaireValide,
  defautMotDePasse,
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

  describe('defautMotDePasse', () => {
    it('accepte 12 caractères avec majuscule, minuscule, chiffre et caractère spécial', () => {
      expect(defautMotDePasse('Secret-2026!')).toBeNull();
      expect(defautMotDePasse('Été à 12 ans ok')).toBeNull(); // espace et accents comptent
    });

    it('dit tout ce qui manque', () => {
      expect(defautMotDePasse('secret')).toBe(
        'Le mot de passe doit contenir au moins 12 caractères, une majuscule, un chiffre et un caractère spécial',
      );
      expect(defautMotDePasse('Secret-20266')).toBeNull();
      expect(defautMotDePasse('SECRET-20266')).toBe(
        'Le mot de passe doit contenir une minuscule',
      );
      expect(defautMotDePasse('Secret020266')).toBe(
        'Le mot de passe doit contenir un caractère spécial',
      );
      expect(defautMotDePasse('Secret-abcde')).toBe(
        'Le mot de passe doit contenir un chiffre',
      );
      expect(defautMotDePasse('')).toBe(
        'Le mot de passe doit contenir au moins 12 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial',
      );
    });

    it('compte les caractères, pas les octets', () => {
      expect(defautMotDePasse('Éé1!😀😀😀😀😀😀😀')).toBe(
        'Le mot de passe doit contenir au moins 12 caractères',
      );
    });
  });
});
