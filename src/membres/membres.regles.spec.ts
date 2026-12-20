import { ecrireDate, lireDate, nomComplet } from './membres.regles';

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

  it('refuse les dates impossibles', () => {
    const date = lireDate('2024-02-29');
    expect(date && ecrireDate(date)).toBe('2024-02-29');
    expect(lireDate('2023-02-29')).toBeNull();
    expect(lireDate('2024-13-01')).toBeNull();
  });
});
