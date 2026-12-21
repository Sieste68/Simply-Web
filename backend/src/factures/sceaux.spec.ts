import { numerosManquants } from './sceaux.service';

describe('Suite des numéros', () => {
  it('signale les trous et les doublons, année par année', () => {
    expect(numerosManquants(undefined, '2026-00001')).toBeNull();
    expect(numerosManquants('2026-00001', '2026-00002')).toBeNull();
    expect(numerosManquants('2025-00042', '2026-00001')).toBeNull();
    expect(numerosManquants('2026-00001', '2026-00003')).toBe(
      'Le numéro 2026-00002 manque',
    );
    expect(numerosManquants('2025-00042', '2026-00003')).toBe(
      'Les numéros 2026-00001 à 2026-00002 manquent',
    );
    expect(numerosManquants('2026-00002', '2026-00002')).toBe(
      'Numéro attribué deux fois',
    );
  });
});
