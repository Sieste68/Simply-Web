/**
 * Signature des e-mails écrits par l'association (demandée le 29/12/2026) : factures, devis, reçus fiscaux,
 * e-mail aux membres, convocations. Une seule, réglée dans Paramètres, Messagerie ; texte simple.
 * Les messages techniques (code de mot de passe oublié, essai, commande de licence) ne la portent pas.
 */

/** Longueur maximale de la signature réglée. */
export const SIGNATURE_MAX = 2000;

/** Retours à la ligne unifiés, espaces de fin de ligne et lignes vides de début et de fin retirés. */
export function nettoyerSignature(texte: string): string {
  return texte
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((ligne) => ligne.trimEnd())
    .join('\n')
    .replace(/^\n+|\n+$/g, '');
}

/** Signature réglée ; à défaut, « Cordialement, » suivi du nom de l'association (comme avant). */
export function signatureMessages(
  reglee: string | undefined,
  nomAssociation: string | null | undefined,
): string {
  const signature = nettoyerSignature(reglee ?? '');
  return (
    signature ||
    ['Cordialement,', nomAssociation?.trim()].filter(Boolean).join('\n')
  );
}

/**
 * Texte d'une lettre type suivi de la signature réglée. Sans signature réglée, la lettre reste telle quelle
 * (elle porte souvent déjà sa formule de politesse) ; jamais ajoutée deux fois.
 */
export function lettreSignee(
  lettre: string,
  reglee: string | undefined,
): string {
  const texte = lettre.trim();
  const signature = nettoyerSignature(reglee ?? '');

  if (!signature || texte.endsWith(signature)) {
    return texte;
  }

  return `${texte}\n\n${signature}`;
}
