import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/** Chiffrement AES-256-GCM des secrets conservés en base (clé CLE_CHIFFREMENT du .env). */
@Injectable()
export class ChiffrementService {
  constructor(private readonly config: ConfigService) {}

  /** Résultat : « v1:iv:étiquette:données », en base64. */
  chiffrer(texte: string): string {
    const iv = randomBytes(12);
    const chiffreur = createCipheriv('aes-256-gcm', this.cle(), iv);
    const donnees = Buffer.concat([
      chiffreur.update(texte, 'utf8'),
      chiffreur.final(),
    ]);
    return [
      'v1',
      ...[iv, chiffreur.getAuthTag(), donnees].map((b) => b.toString('base64')),
    ].join(':');
  }

  dechiffrer(chiffre: string): string {
    const cle = this.cle();

    try {
      const [version, iv, etiquette, donnees] = chiffre.split(':');

      if (version !== 'v1') {
        throw new Error('Version de chiffrement inconnue');
      }

      const dechiffreur = createDecipheriv(
        'aes-256-gcm',
        cle,
        Buffer.from(iv, 'base64'),
        { authTagLength: 16 },
      );
      dechiffreur.setAuthTag(Buffer.from(etiquette, 'base64'));
      return Buffer.concat([
        dechiffreur.update(Buffer.from(donnees, 'base64')),
        dechiffreur.final(),
      ]).toString('utf8');
    } catch {
      throw new ServiceUnavailableException(
        'Donnée chiffrée illisible : CLE_CHIFFREMENT a-t-elle changé ?',
      );
    }
  }

  private cle(): Buffer {
    const cle = Buffer.from(
      this.config.get<string>('CLE_CHIFFREMENT') ?? '',
      'base64',
    );

    if (cle.length !== 32) {
      throw new ServiceUnavailableException(
        'CLE_CHIFFREMENT absente ou invalide (32 octets en base64)',
      );
    }

    return cle;
  }
}
