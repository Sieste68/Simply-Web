import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createPrivateKey,
  createPublicKey,
  generateKeyPairSync,
  randomBytes,
  scrypt,
} from 'node:crypto';
import type { KeyObject } from 'node:crypto';

/** Longueur minimale de la phrase secrète (décidée le 22/12/2026). */
export const PHRASE_MIN = 12;

/** Paramètres scrypt : environ 128 Mo et une demi-seconde, pour rendre les essais au hasard très lents. */
const SCRYPT = { N: 2 ** 17, r: 8, p: 1 };

/** Clé privée enfermée par la phrase secrète (scrypt puis AES-256-GCM), le tout en base64. */
export interface ClePriveeChiffree {
  Sel: string;
  Iv: string;
  Tag: string;
  Donnees: string;
  N: number;
  r: number;
  p: number;
}

/** Ce que garde le serveur : la clé publique chiffre, seule la phrase ouvre la clé privée. */
export interface PaireCles {
  /** Clé publique X25519, SPKI DER en base64. */
  Publique: string;
  Privee: ClePriveeChiffree;
  /** 16 premiers chiffres du SHA-256 de la clé publique : désigne la paire sans rien dévoiler. */
  Empreinte: string;
}

export class PhraseIncorrecte extends Error {
  constructor() {
    super('Phrase secrète incorrecte');
  }
}

/** scrypt sans bloquer le serveur pendant le calcul. */
const deriver = (
  phrase: string,
  sel: Buffer,
  p: { N: number; r: number; p: number },
) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(
      phrase.normalize('NFC'),
      sel,
      32,
      { ...p, maxmem: 256 * 1024 * 1024 },
      (erreur, cle) => (erreur ? reject(erreur) : resolve(cle)),
    ),
  );

export const empreinteCle = (publique: string) =>
  createHash('sha256')
    .update(Buffer.from(publique, 'base64'))
    .digest('hex')
    .slice(0, 16)
    .toUpperCase();

/** Tire une paire de clés et enferme la clé privée avec la phrase. */
export async function creerPaire(phrase: string): Promise<PaireCles> {
  const { publicKey, privateKey } = generateKeyPairSync('x25519');
  const Publique = publicKey
    .export({ type: 'spki', format: 'der' })
    .toString('base64');
  const sel = randomBytes(16);
  const iv = randomBytes(12);
  const chiffre = createCipheriv(
    'aes-256-gcm',
    await deriver(phrase, sel, SCRYPT),
    iv,
  );
  const donnees = Buffer.concat([
    chiffre.update(privateKey.export({ type: 'pkcs8', format: 'der' })),
    chiffre.final(),
  ]);
  return {
    Publique,
    Privee: {
      Sel: sel.toString('base64'),
      Iv: iv.toString('base64'),
      Tag: chiffre.getAuthTag().toString('base64'),
      Donnees: donnees.toString('base64'),
      ...SCRYPT,
    },
    Empreinte: empreinteCle(Publique),
  };
}

/** Rouvre la clé privée ; `PhraseIncorrecte` si la phrase ne va pas. */
export async function ouvrirPrivee(
  privee: ClePriveeChiffree,
  phrase: string,
): Promise<KeyObject> {
  const dechiffre = createDecipheriv(
    'aes-256-gcm',
    await deriver(phrase, Buffer.from(privee.Sel, 'base64'), privee),
    Buffer.from(privee.Iv, 'base64'),
  );
  dechiffre.setAuthTag(Buffer.from(privee.Tag, 'base64'));

  try {
    const der = Buffer.concat([
      dechiffre.update(Buffer.from(privee.Donnees, 'base64')),
      dechiffre.final(),
    ]);
    return createPrivateKey({ key: der, format: 'der', type: 'pkcs8' });
  } catch {
    throw new PhraseIncorrecte();
  }
}

export const lirePublique = (publique: string): KeyObject =>
  createPublicKey({
    key: Buffer.from(publique, 'base64'),
    format: 'der',
    type: 'spki',
  });
