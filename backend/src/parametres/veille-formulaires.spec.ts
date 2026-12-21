import { FORMULAIRES, lireFichier } from './veille-formulaires';

describe('lireFichier', () => {
  it('trouve le PDF cité par la page du formulaire', () => {
    const page =
      '<a href="/sites/default/files/formulaires/2041-rd/2023/2041-rd_4298.pdf">PDF</a>';
    expect(lireFichier(page, '2041-RD')).toBe('2041-rd_4298');
    expect(
      lireFichier('x/2041-mec-sd/2026/2041-MEC-SD_4811.pdf"', '2041-MEC-SD'),
    ).toBe('2041-mec-sd_4811');
  });

  it('renvoie null si la page ne cite plus le formulaire', () => {
    expect(lireFichier('<html>Maintenance</html>', '2041-RD')).toBeNull();
    // L'autre formulaire ne compte pas
    expect(lireFichier('/2041-mec-sd_4811.pdf', '2041-RD')).toBeNull();
  });

  it('suit les versions lues le 21/12/2026', () => {
    expect(FORMULAIRES.map((f) => f.Fichier)).toEqual([
      '2041-rd_4298',
      '2041-mec-sd_4811',
    ]);
  });
});
