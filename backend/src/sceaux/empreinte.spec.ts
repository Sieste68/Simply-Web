import { createHash, randomBytes } from 'node:crypto';
import { cleDuSceau, empreinte, estSceauWeb } from './empreinte';
import { codeDuSceau } from './empreintes.service';

describe('Empreinte des sceaux', () => {
  it('sans clé : SHA-256 inchangé, les sceaux existants restent valables', () => {
    expect(empreinte('contenu', null)).toBe(
      `v1:${createHash('sha256').update('contenu').digest('hex')}`,
    );
  });

  it('avec clé : HMAC qui dépend de la clé', () => {
    const cle = randomBytes(32);
    const v2 = empreinte('contenu', cle);
    expect(v2).toMatch(/^v2:[0-9a-f]{64}$/);
    expect(empreinte('contenu', cle)).toBe(v2);
    expect(empreinte('contenu', randomBytes(32))).not.toBe(v2);
    expect(empreinte('autre', cle)).not.toBe(v2);
  });

  it('reconnaît la version d’un sceau', () => {
    const cle = randomBytes(32);
    expect(estSceauWeb('v1:ab')).toBe(true);
    expect(estSceauWeb('v2:ab')).toBe(true);
    expect(estSceauWeb('ancien')).toBe(false);
    expect(cleDuSceau('v1:ab', cle)).toBeNull();
    expect(cleDuSceau('v2:ab', cle)).toBe(cle);
  });
});

describe('Code de contrôle imprimé', () => {
  it('prend les 12 premiers chiffres du sceau, par groupes de 4', () => {
    expect(codeDuSceau(`v2:3f9a81c277d0${'0'.repeat(52)}`)).toBe(
      '3F9A-81C2-77D0',
    );
    expect(codeDuSceau(`v1:abcdef012345${'0'.repeat(52)}`)).toBe(
      'ABCD-EF01-2345',
    );
  });
});
