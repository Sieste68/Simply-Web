import {
  ecrireDate,
  lireDate,
  nomComplet,
  normaliserTelephone,
} from './membres.regles';

describe('Règles des membres', () => {
  it("affiche l'entreprise, sinon nom et prénom", () => {
    expect(nomComplet({ Nom: 'DUPONT', Prenom: 'Jean', Entreprise: '' })).toBe(
      'DUPONT Jean',
    );
    expect(nomComplet({ Nom: 'DUPONT', Prenom: '', Entreprise: '' })).toBe(
      'DUPONT',
    );
    expect(
      nomComplet({ Nom: 'DUPONT', Prenom: 'Jean', Entreprise: 'ACME' }),
    ).toBe('ACME');
  });

  it.each([
    ['0601020304', '06 01 02 03 04'],
    ['06.01.02.03.04', '06 01 02 03 04'],
    ['+33 6 01 02 03 04', '06 01 02 03 04'],
    ['0692123456', '06 92 12 34 56'], // La Réunion
    ['0 800 12 34 56', '08 00 12 34 56'], // numéro vert
    ['+32 2 555 12 12', '+32 2 555 12 12'],
    ['06 01 02 03', null],
    ['06 01 02 03 04 05', null],
    ['00 00 00 00 00', null],
    ['jean@exemple.fr', null],
  ])('vérifie le téléphone %s', (saisie, attendu) => {
    expect(normaliserTelephone(saisie)).toBe(attendu);
  });

  it('refuse les dates impossibles', () => {
    const date = lireDate('2024-02-29');
    expect(date && ecrireDate(date)).toBe('2024-02-29');
    expect(lireDate('2023-02-29')).toBeNull();
    expect(lireDate('2024-13-01')).toBeNull();
  });
});
