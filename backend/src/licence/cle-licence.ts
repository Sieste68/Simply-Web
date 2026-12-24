/**
 * Clé de licence signée (décisions de backend/docs/ANALYSE_LICENCE.md).
 *
 * Format : `SAW1.<contenu>.<signature>`, contenu = JSON en base64url, signature Ed25519 (base64url) de
 * `SAW1.<contenu>`. Seule la clé publique est dans l'application : aucune clé ne peut être fabriquée sans la
 * clé privée de l'éditeur, gardée hors du dépôt et de l'image.
 *
 * Module sans dépendance (seulement `node:crypto`) et en syntaxe effaçable : le script de l'éditeur
 * (`outils/licence/licence.ts`) l'importe directement avec Node, la future page web le reprendra.
 */
import {
  createPrivateKey,
  createPublicKey,
  sign,
  verify,
  type KeyObject,
} from 'node:crypto';

/** Préfixe du format : à changer (SAW2) si le contenu change de façon incompatible. */
export const PREFIXE_LICENCE = 'SAW1';

/** Contenu d'une licence. */
export interface Licence {
  /** Numéro de licence attribué par l'éditeur (registre), par exemple « 0001 ». */
  numero: string;
  /** Nom de l'association, tel que sur la commande. */
  nom: string;
  /**
   * Identifiant de l'association, obligatoire (décision D) : numéro RNA (W suivi de 9 caractères), SIREN, ou
   * référence d'inscription au tribunal judiciaire (associations d'Alsace-Moselle, sans numéro RNA).
   */
  identifiant: string;
  /** Date d'émission, AAAA-MM-JJ. */
  emise: string;
  /** Série majeure couverte (0 pour 0.x, 1 pour 1.x…) : licence perpétuelle pour cette série (décision C). */
  serie: number;
}

export type RaisonRefus = 'format' | 'signature' | 'contenu' | 'serie';

export type ResultatVerification =
  | { valable: true; licence: Licence }
  | { valable: false; raison: RaisonRefus; message: string };

const MESSAGES: Record<RaisonRefus, string> = {
  format:
    "Ce texte n'est pas une clé de licence Simply Asso Web : vérifiez le copier-coller.",
  signature:
    "Cette clé de licence n'est pas valable (modifiée ou incomplète) : recopiez-la telle qu'elle a été reçue.",
  contenu: 'Cette clé de licence est illisible : demandez-en une nouvelle.',
  serie:
    'Cette clé de licence couvre une version plus ancienne de Simply Asso Web : une nouvelle licence est nécessaire.',
};

export type TypeIdentifiant = 'RNA' | 'SIREN' | 'registre';

/** « W » puis 9 chiffres ou lettres (code du département, puis numéro), en majuscules. */
export function rnaValide(rna: string): boolean {
  return /^W[0-9A-Z]{9}$/.test(rna);
}

/** 9 chiffres et clé de Luhn correcte. */
export function sirenValide(siren: string): boolean {
  if (!/^\d{9}$/.test(siren)) return false;
  let somme = 0;

  for (let i = 0; i < 9; i++) {
    let chiffre = Number(siren[8 - i]);
    if (i % 2) chiffre = chiffre * 2 > 9 ? chiffre * 2 - 9 : chiffre * 2;
    somme += chiffre;
  }

  return somme % 10 === 0;
}

/**
 * Nature de l'identifiant, ou null s'il n'est pas valable. Une référence au registre du tribunal (par exemple
 * « TJ Mulhouse vol. 45 folio 12 ») contient des lettres, des chiffres et au moins un espace : un RNA ou un SIREN
 * mal recopiés ne passent donc pas pour une référence.
 */
export function typeIdentifiant(identifiant: string): TypeIdentifiant | null {
  if (rnaValide(identifiant)) return 'RNA';
  if (sirenValide(identifiant)) return 'SIREN';

  const registre =
    identifiant.length >= 5 &&
    identifiant.length <= 100 &&
    identifiant === identifiant.trim() &&
    /\p{L}/u.test(identifiant) &&
    /\d/.test(identifiant) &&
    / /.test(identifiant) &&
    !/[\p{Cc}]/u.test(identifiant);

  return registre ? 'registre' : null;
}

/** Écriture habituelle : RNA en majuscules, SIREN sans espaces, référence sans espaces superflus. */
export function normaliserIdentifiant(saisie: string): string {
  const texte = saisie.trim().replace(/\s+/g, ' ');
  const compact = texte.replace(/ /g, '');

  if (/^w[0-9a-z]{9}$/i.test(compact)) return compact.toUpperCase();
  if (/^\d{9}$/.test(compact)) return compact;
  return texte;
}

/** Contrôle le contenu ; renvoie la cause du refus, ou null s'il est correct. */
export function erreurContenu(licence: Licence): string | null {
  // Contenu lu d'une clé : les types ne sont pas garantis
  const texte = (valeur: unknown): valeur is string =>
    typeof valeur === 'string';

  if (!texte(licence.numero) || !/^[0-9A-Za-z-]{1,20}$/.test(licence.numero))
    return 'Numéro de licence invalide';
  if (!texte(licence.nom) || !licence.nom.trim() || licence.nom.length > 200)
    return "Nom de l'association invalide";
  if (!texte(licence.identifiant) || !typeIdentifiant(licence.identifiant))
    return 'Identifiant invalide : numéro RNA (W suivi de 9 caractères), SIREN (9 chiffres), ou référence au registre du tribunal';
  if (!texte(licence.emise) || !/^\d{4}-\d{2}-\d{2}$/.test(licence.emise))
    return "Date d'émission invalide";
  if (
    !Number.isInteger(licence.serie) ||
    licence.serie < 0 ||
    licence.serie > 999
  )
    return 'Série invalide';
  return null;
}

/** Clé publique : texte base64 (SPKI DER, celui qu'affiche le script) ou objet déjà lu. */
export function lireClePublique(cle: string | KeyObject): KeyObject {
  return typeof cle === 'string'
    ? createPublicKey({
        key: Buffer.from(cle, 'base64'),
        format: 'der',
        type: 'spki',
      })
    : cle;
}

/** Clé publique d'une clé privée, en texte base64 (à inscrire dans l'application). */
export function textePublic(clePrivee: KeyObject): string {
  return createPublicKey(clePrivee)
    .export({ format: 'der', type: 'spki' })
    .toString('base64');
}

/** Lit une clé privée Ed25519 au format PEM (fichier de l'éditeur). */
export function lireClePrivee(pem: string): KeyObject {
  const cle = createPrivateKey(pem);

  if (cle.asymmetricKeyType !== 'ed25519') {
    throw new Error("La clé privée n'est pas une clé Ed25519");
  }

  return cle;
}

/** Fabrique une clé de licence (éditeur seulement : demande la clé privée). */
export function signerLicence(licence: Licence, clePrivee: KeyObject): string {
  const erreur = erreurContenu(licence);

  if (erreur) throw new Error(erreur);

  // Ordre des champs fixé : même texte pour une même licence
  const { numero, nom, identifiant, emise, serie } = licence;
  const contenu = Buffer.from(
    JSON.stringify({ numero, nom, identifiant, emise, serie }),
  ).toString('base64url');
  const signe = `${PREFIXE_LICENCE}.${contenu}`;

  return `${signe}.${sign(null, Buffer.from(signe), clePrivee).toString('base64url')}`;
}

/**
 * Vérifie une clé de licence hors ligne. `serieInstallee` : série majeure de la version installée ; une
 * licence vaut pour sa série et les précédentes.
 */
export function verifierLicence(
  texte: string,
  clePublique: string | KeyObject,
  serieInstallee: number,
): ResultatVerification {
  const refus = (raison: RaisonRefus): ResultatVerification => ({
    valable: false,
    raison,
    message: MESSAGES[raison],
  });
  // Espaces et retours à la ligne ajoutés par un logiciel de messagerie : sans effet
  const cle = texte.replace(/\s+/g, '');
  const parties = cle.split('.');

  if (
    parties.length !== 3 ||
    parties[0] !== PREFIXE_LICENCE ||
    !/^[A-Za-z0-9_-]+$/.test(parties[1]) ||
    !/^[A-Za-z0-9_-]+$/.test(parties[2])
  ) {
    return refus('format');
  }

  // Base64url canonique seulement : sinon les bits de remplissage du dernier caractère donneraient
  // plusieurs écritures d'une même clé
  const canonique = (partie: string) =>
    Buffer.from(partie, 'base64url').toString('base64url') === partie;

  if (!canonique(parties[1]) || !canonique(parties[2])) {
    return refus('format');
  }

  const signature = Buffer.from(parties[2], 'base64url');
  const signe = Buffer.from(`${parties[0]}.${parties[1]}`);

  if (
    signature.length !== 64 ||
    !verify(null, signe, lireClePublique(clePublique), signature)
  ) {
    return refus('signature');
  }

  let licence: Licence;

  try {
    licence = JSON.parse(
      Buffer.from(parties[1], 'base64url').toString('utf8'),
    ) as Licence;
  } catch {
    return refus('contenu');
  }

  if (!licence || typeof licence !== 'object' || erreurContenu(licence)) {
    return refus('contenu');
  }

  if (licence.serie < serieInstallee) {
    return refus('serie');
  }

  return { valable: true, licence };
}
