import { comparerVersions, lireVersion, plusRecente } from './version.regles';

describe('Versions', () => {
  it('lit seulement les versions complètes', () => {
    expect(lireVersion('0.2.10')).toEqual([0, 2, 10]);
    expect(lireVersion('0.2')).toBeNull();
    expect(lireVersion('dev')).toBeNull();
    expect(lireVersion('essai')).toBeNull();
  });

  it('compare nombre par nombre, pas comme du texte', () => {
    expect(comparerVersions([0, 10, 0], [0, 9, 9])).toBeGreaterThan(0);
    expect(comparerVersions([1, 0, 0], [0, 99, 99])).toBeGreaterThan(0);
    expect(comparerVersions([0, 2, 1], [0, 2, 1])).toBe(0);
  });

  it('trouve la plus récente parmi les étiquettes du registre', () => {
    expect(
      plusRecente(['0.1.0', '0.1', '0', '0.2.0', '0.2', '0.10.1', 'essai']),
    ).toBe('0.10.1');
    expect(plusRecente(['0', 'latest'])).toBeNull();
  });
});
