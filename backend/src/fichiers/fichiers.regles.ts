import { parse } from 'node:path';

const MO = 1024 * 1024;

/** Options de réception (Multer) ; au-delà de la taille, la requête est refusée (413). */
export const RECEPTION_PHOTO = {
  limits: { fileSize: 5 * MO, files: 1 },
  defParamCharset: 'utf8',
};
export const RECEPTION_DOCUMENT = {
  limits: { fileSize: 20 * MO, files: 1 },
  defParamCharset: 'utf8',
};

/** Type d'image d'après le contenu, jamais d'après le nom ; null si non accepté. */
export function typeImage(contenu: Buffer): string | null {
  if (contenu.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
    return 'image/jpeg';
  }

  if (contenu.subarray(0, 8).toString('latin1') === '\x89PNG\r\n\x1a\n') {
    return 'image/png';
  }

  return contenu.subarray(0, 4).toString('latin1') === 'RIFF' &&
    contenu.subarray(8, 12).toString('latin1') === 'WEBP'
    ? 'image/webp'
    : null;
}

/** Nom et extension (avec son point), séparés comme dans 4D. */
export function decouperNom(nomRecu: string): {
  Nom: string;
  Extension: string;
} {
  const propre = nomRecu
    .normalize('NFC') // macOS envoie les accents décomposés
    .replace(/[\p{Cc}/\\:]/gu, '')
    .trim();
  const { name, ext } = parse(propre);
  return {
    Nom: name.slice(0, 200) || 'document',
    Extension: ext.slice(0, 50),
  };
}

/** En-tête de téléchargement ou d'affichage, accents compris (RFC 5987). */
export function enTeteTelechargement(
  nom: string,
  mode: 'attachment' | 'inline' = 'attachment',
): string {
  const code = encodeURIComponent(nom).replace(
    /['()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return `${mode}; filename*=UTF-8''${code}`;
}
