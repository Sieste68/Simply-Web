import { decision } from './assistant.regles';

describe('decision', () => {
  it('ne s’ouvre jamais pour un non-administrateur', () => {
    expect(decision(null, false, '')).toBe('rien');
    expect(decision({ Etat: 'en-cours' }, false, '')).toBe('rien');
  });

  it('crée la fiche sur une installation neuve, laisse une installation existante', () => {
    expect(decision(null, true, '')).toBe('creer');
    expect(decision(null, true, '  ')).toBe('creer');
    expect(decision(null, true, 'Club du Lavoir')).toBe('rien');
  });

  it('suit ensuite l’état de la fiche, nom saisi ou non', () => {
    expect(decision({ Etat: 'en-cours' }, true, 'Club du Lavoir')).toBe(
      'ouvrir',
    );
    expect(decision({ Etat: 'termine' }, true, '')).toBe('rien');
    expect(decision({ Etat: 'ecarte' }, true, '')).toBe('rien');
  });
});
