import { tvaApplicable, tvaIncomplete } from './tva.regles';

describe('tvaApplicable', () => {
  const taxee = { TauxTVA: 20, MotifTVA: '' };
  const formation = { TauxTVA: 0, MotifTVA: '261-4' };
  const franchise = { TauxTVA: 0, MotifTVA: '293B' };
  const sansMotif = { TauxTVA: 0, MotifTVA: '' };

  it.each([
    // Régime, demandée, obtenue
    ['aucune', taxee, taxee],
    ['aucune', formation, sansMotif],
    ['293B', taxee, franchise],
    ['293B', formation, franchise],
    ['261', taxee, { TauxTVA: 0, MotifTVA: '261-7' }],
    ['mixte', taxee, taxee],
    ['mixte', formation, formation],
    ['mixte', { TauxTVA: 20, MotifTVA: '261-4' }, formation],
    ['mixte', franchise, sansMotif],
  ] as const)('%s : %j devient %j', (ExonerationTVA, demandee, obtenue) => {
    expect(
      tvaApplicable({ ExonerationTVA, MotifExoneration: '261-7' }, demandee),
    ).toEqual(obtenue);
  });

  it('signale un taux à 0 % sans motif', () => {
    expect([taxee, formation, franchise, sansMotif].map(tvaIncomplete)).toEqual(
      [false, false, false, true],
    );
  });
});
