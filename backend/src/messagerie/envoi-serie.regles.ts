/** Envoi d'un même e-mail à une série d'adresses (convocation, publipostage) : règles communes. */

const MO = 1024 * 1024;

/** Pièces jointes : 10 fichiers et 10 Mo au total au plus (taille acceptée par la plupart des messageries). */
export const PIECES_MAX = 10;
export const TAILLE_PIECES_MAX = 10 * MO;

/** Réception multipart des pièces jointes : gardées en mémoire le temps de l'envoi, jamais écrites. */
export const RECEPTION_PIECES = {
  limits: { fileSize: TAILLE_PIECES_MAX, files: PIECES_MAX },
  defParamCharset: 'utf8',
};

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
  /** Adresses en copie cachée par message ; absent : 50. */
  adresses?: number;
}

export const RYTHME: Rythme = { pause: 3000, lot: 30, pauseLot: 30_000 };
export const JETON_RYTHME = Symbol('RYTHME_CONVOCATION');

/** Personne à joindre, avec l'adresse où la joindre (la sienne, sinon celle du membre « Facturation à »). */
export interface Destinataire {
  MembreUUID: string;
  Nom: string;
  /** Vide : aucune adresse, à joindre autrement. */
  Email: string;
  /** Nom du membre dont l'adresse est empruntée ; null si c'est la sienne. */
  EmailDe: string | null;
}

/** Un message par adresse : deux membres qui partagent une adresse (famille) ne la reçoivent qu'une fois. */
export interface Envoi {
  Adresse: string;
  Membres: { MembreUUID: string; Nom: string }[];
}

export function regrouperParAdresse<T extends Destinataire>(
  destinataires: readonly T[],
): Envoi[] {
  const envois = new Map<string, Envoi>();

  for (const c of destinataires) {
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

/**
 * Envoi groupé (demandé le 30/12/2026) : chaque message part à l'adresse de l'association (« À ») avec au plus
 * 50 adresses en copie cachée, pour réduire le nombre de messages. Personne ne voit les adresses des autres.
 */
export const ADRESSES_PAR_MESSAGE = 50;

/** Adresses d'un message (en copie cachée) et membres qu'elles joignent. */
export interface Lot {
  Adresses: string[];
  Envois: Envoi[];
}

/** Envois répartis en messages de `taille` adresses au plus, dans l'ordre. */
export function grouperEnLots(
  envois: readonly Envoi[],
  taille = ADRESSES_PAR_MESSAGE,
): Lot[] {
  const lots: Lot[] = [];

  for (let debut = 0; debut < envois.length; debut += taille) {
    const part = envois.slice(debut, debut + taille);
    lots.push({ Adresses: part.map((e) => e.Adresse), Envois: part });
  }

  return lots;
}

/** Nombre de messages pour ces personnes : une adresse par famille, 50 adresses par message. */
export function nombreMessages<T extends Destinataire>(
  destinataires: readonly T[],
  taille = ADRESSES_PAR_MESSAGE,
): number {
  return Math.ceil(regrouperParAdresse(destinataires).length / taille);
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
