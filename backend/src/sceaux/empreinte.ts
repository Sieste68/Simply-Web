import { createHash, createHmac } from 'node:crypto';

/**
 * Empreinte d'un sceau. Sans clé : « v1: » + SHA-256 (recalculable par qui connaît le calcul).
 * Avec la clé des sceaux : « v2: » + HMAC-SHA256 (impossible à refaire sans la clé). Même contenu dans les deux cas.
 */
export function empreinte(contenu: string, cle: Buffer | null): string {
  return cle
    ? `v2:${createHmac('sha256', cle).update(contenu).digest('hex')}`
    : `v1:${createHash('sha256').update(contenu).digest('hex')}`;
}

/** Sceau fait par Simply Web (avec ou sans clé) ; les autres viennent de 4D. */
export const estSceauWeb = (sceau: string) => /^v[12]:/.test(sceau);

/** Clé à utiliser pour recalculer un sceau enregistré : celle de sa version. */
export const cleDuSceau = (sceau: string, cle: Buffer | null) =>
  sceau.startsWith('v2:') ? cle : null;
