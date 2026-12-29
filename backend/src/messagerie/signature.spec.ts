import {
  lettreSignee,
  nettoyerSignature,
  signatureMessages,
} from './signature';

describe('signature des e-mails', () => {
  it('nettoie les retours à la ligne, les espaces de fin et les lignes vides autour', () => {
    expect(nettoyerSignature('\r\n\nMarie DUPONT  \r\nTrésorière\t\n\n')).toBe(
      'Marie DUPONT\nTrésorière',
    );
    expect(nettoyerSignature('  \n ')).toBe('');
  });

  it('prend la signature réglée, sinon « Cordialement, » et le nom', () => {
    expect(signatureMessages('Bien à vous,\nLe bureau', 'Club')).toBe(
      'Bien à vous,\nLe bureau',
    );
    expect(signatureMessages('', 'Club Test')).toBe('Cordialement,\nClub Test');
    expect(signatureMessages(undefined, null)).toBe('Cordialement,');
  });

  it('ajoute la signature réglée après une lettre type, une seule fois', () => {
    expect(lettreSignee('Votre facture est jointe.\n', 'Le bureau')).toBe(
      'Votre facture est jointe.\n\nLe bureau',
    );
    expect(lettreSignee('Votre facture.\n\nLe bureau', 'Le bureau')).toBe(
      'Votre facture.\n\nLe bureau',
    );
    // Sans signature réglée, la lettre garde sa propre formule de politesse
    expect(lettreSignee('Votre facture.\n\nCordialement', '')).toBe(
      'Votre facture.\n\nCordialement',
    );
  });
});
