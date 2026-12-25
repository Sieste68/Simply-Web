import {
  alerteEchec,
  FORMULAIRES,
  lireFichier,
  veilleCoupee,
} from './veille-formulaires';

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

describe('alerteEchec', () => {
  it('se tait pendant 30 jours, puis prévient', () => {
    expect(alerteEchec(undefined, '2026-12-25')).toBeNull();
    expect(alerteEchec('2026-11-25', '2026-12-25')).toBeNull();
    expect(alerteEchec('2026-11-24', '2026-12-25')).toContain(
      'depuis le 24/11/2026',
    );
  });
});

describe('veilleCoupee', () => {
  it('coupée par l’un ou l’autre réglage', () => {
    expect(veilleCoupee({ NODE_ENV: 'production' })).toBe(false);
    expect(
      veilleCoupee({ NODE_ENV: 'production', VEILLE_FORMULAIRES: 'non' }),
    ).toBe(true);
    expect(
      veilleCoupee({
        NODE_ENV: 'production',
        VERIFICATION_MISES_A_JOUR: 'non',
      }),
    ).toBe(true);
  });
});
