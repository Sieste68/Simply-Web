/** Règles de la convocation par e-mail (réunion du bureau, assemblée générale), créée pour Simply Asso Web. */

const MO = 1024 * 1024;

/** Pièces jointes : 10 fichiers et 10 Mo au total au plus (taille acceptée par la plupart des messageries). */
export const PIECES_MAX = 10;
export const TAILLE_PIECES_MAX = 10 * MO;

/** Réception multipart des pièces jointes : gardées en mémoire le temps de l'envoi, jamais écrites. */
export const RECEPTION_PIECES = {
  limits: { fileSize: TAILLE_PIECES_MAX, files: PIECES_MAX },
  defParamCharset: 'utf8',
};

/** `bureau` : personnes du mandat ; `assemblee` : membres (ni prospects, ni anciens). */
export const POPULATIONS = ['bureau', 'assemblee'] as const;
export type Population = (typeof POPULATIONS)[number];

/** Après autant d'échecs de suite, l'envoi s'arrête : la messagerie refuse sans doute tout. */
export const ECHECS_DE_SUITE_MAX = 3;

/** Rythme des envois, comme l'envoi groupé des reçus fiscaux : réglable pour les tests. */
export interface Rythme {
  /** Entre deux messages, en millisecondes. */
  pause: number;
  /** Nombre de messages avant une pause longue. */
  lot: number;
  /** Pause longue, en millisecondes. */
  pauseLot: number;
}

export const RYTHME: Rythme = { pause: 3000, lot: 30, pauseLot: 30_000 };
export const JETON_RYTHME = Symbol('RYTHME_CONVOCATION');

/** Personne à convoquer, avec l'adresse où la joindre (la sienne, sinon celle du membre « Facturation à »). */
export interface Convoque {
  MembreUUID: string;
  Nom: string;
  /** Fonction dans le mandat (accordée), vide pour un membre sans fonction. */
  Fonction: string;
  /** Vide : aucune adresse, à convoquer autrement. */
  Email: string;
  /** Nom du membre dont l'adresse est empruntée ; null si c'est la sienne. */
  EmailDe: string | null;
}

/** Un message par adresse : deux membres qui partagent une adresse (famille) ne la reçoivent qu'une fois. */
export interface Envoi {
  Adresse: string;
  Membres: { MembreUUID: string; Nom: string }[];
}

export function regrouperParAdresse(convoques: Convoque[]): Envoi[] {
  const envois = new Map<string, Envoi>();

  for (const c of convoques) {
    if (!c.Email) {
      continue;
    }

    const cle = c.Email.toLowerCase();
    const envoi = envois.get(cle) ?? { Adresse: c.Email, Membres: [] };
    envoi.Membres.push({ MembreUUID: c.MembreUUID, Nom: c.Nom });
    envois.set(cle, envoi);
  }

  return [...envois.values()];
}

/** Attente avant le message de rang `rang` (0 pour le premier) : pause longue après chaque lot. */
export function attenteAvant(rang: number, rythme: Rythme): number {
  if (rang === 0) {
    return 0;
  }

  return rang % rythme.lot === 0 ? rythme.pauseLot : rythme.pause;
}

/** Durée totale estimée, en millisecondes, pour `n` messages. */
export function dureeEstimee(n: number, rythme: Rythme): number {
  let total = 0;

  for (let rang = 1; rang < n; rang++) {
    total += attenteAvant(rang, rythme);
  }

  return total;
}

/** Message d'erreur lisible, sans le détail technique d'un serveur de messagerie. */
export function messageEchec(erreur: unknown): string {
  const texte = erreur instanceof Error ? erreur.message : String(erreur);
  return texte.split('\nDétail technique')[0];
}
