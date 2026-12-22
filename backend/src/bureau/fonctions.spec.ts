import {
  libelleFonction,
  normaliserFonction,
  RANG_LIBRE,
  rangFonction,
} from './fonctions';

describe('Fonctions du bureau', () => {
  it('ramène les variantes au nom de la liste', () => {
    expect(normaliserFonction('  présidente ')).toBe('Président');
    expect(normaliserFonction('VICE PRESIDENT')).toBe('Vice-président');
    expect(normaliserFonction('trésorière-adjointe')).toBe('Trésorier adjoint');
    expect(normaliserFonction('Administratrice')).toBe('Administrateur');
  });

  it('garde une fonction libre, nettoyée', () => {
    expect(normaliserFonction('  chargé   de communication ')).toBe(
      'Chargé de communication',
    );
  });

  it('classe selon la liste, les fonctions libres en dernier', () => {
    expect(rangFonction('Président')).toBe(0);
    expect(rangFonction('Trésorier')).toBe(4);
    expect(rangFonction('Chargé de communication')).toBe(RANG_LIBRE);
  });

  it('accorde la fonction avec la civilité', () => {
    expect(libelleFonction('Président', 'Madame')).toBe('Présidente');
    expect(libelleFonction('Président', 'Monsieur')).toBe('Président');
    expect(libelleFonction('Webmestre', 'Madame')).toBe('Webmestre');
  });
});
