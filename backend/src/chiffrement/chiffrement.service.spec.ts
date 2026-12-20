import { randomBytes } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import { ChiffrementService } from './chiffrement.service';

const service = (cle?: string) =>
  new ChiffrementService({ get: () => cle } as unknown as ConfigService);

describe('ChiffrementService', () => {
  const cle = randomBytes(32).toString('base64');

  it('déchiffre ce qu’il a chiffré, avec un résultat différent à chaque fois', () => {
    const s = service(cle);
    const a = s.chiffrer('mot de passe é€');
    expect(a).not.toContain('mot de passe');
    expect(s.chiffrer('mot de passe é€')).not.toBe(a);
    expect(s.dechiffrer(a)).toBe('mot de passe é€');
  });

  it('refuse une donnée modifiée ou une autre clé', () => {
    const chiffre = service(cle).chiffrer('secret');
    const parties = chiffre.split(':');
    parties[3] = Buffer.from('autre!').toString('base64');
    expect(() => service(cle).dechiffrer(parties.join(':'))).toThrow(/illisible/);
    const autre = service(randomBytes(32).toString('base64'));
    expect(() => autre.dechiffrer(chiffre)).toThrow(/illisible/);
  });

  it('refuse une clé absente ou trop courte', () => {
    expect(() => service().chiffrer('x')).toThrow(/CLE_CHIFFREMENT/);
    expect(() => service('YWJj').chiffrer('x')).toThrow(/CLE_CHIFFREMENT/);
  });
});
