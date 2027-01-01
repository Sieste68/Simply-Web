import { parsePhoneNumberFromString } from 'libphonenumber-js/max';

/** Natures de contact proposées par 4D. La facturation électronique cherche celles contenant « mail ». */
export const NATURES_CONTACT = [
  'Tél perso',
  'Tél travail',
  'Tél mobile',
  'Mail perso',
  'Mail travail',
  'Autre',
];

/** Un contact principal par type : téléphone, e-mail, autre (début de la nature). */
export const TYPES_CONTACT = ['Tél', 'Mail', 'Autre'] as const;

/**
 * L'outre-mer d'abord, dont les numéros se saisissent aussi en 0… : la bibliothèque tient certains fixes
 * d'outre-mer (05 96…) pour valables en métropole. Un numéro de métropole n'est valable dans aucun
 * de ces territoires : il revient à la France, essayée en dernier.
 */
const PAYS_TELEPHONE = ['GP', 'RE', 'MQ', 'GF', 'YT', 'FR'] as const;

/** Numéros propres à un territoire ; les numéros spéciaux (08 00…) sont communs et restent en métropole. */
const TYPES_LOCAUX = new Set(['FIXED_LINE', 'MOBILE', 'FIXED_LINE_OR_MOBILE']);

/**
 * Numéro vérifié et mis en forme : « 06 01 02 03 04 » en métropole ; avec l'indicatif en outre-mer
 * (« +262 692 87 10 51 », même saisi « 0692 87 10 51 ») et à l'étranger (« +32 2 555 12 12 »).
 * null si le numéro n'existe pas ; un numéro étranger doit commencer par + ou 00.
 */
export function normaliserTelephone(saisie: string): string | null {
  for (const pays of PAYS_TELEPHONE) {
    const numero = parsePhoneNumberFromString(saisie, {
      defaultCountry: pays,
      extract: false,
    });

    if (!numero?.isValid()) {
      continue;
    }

    if (numero.country === 'FR') {
      // Toujours par paires : la bibliothèque écrirait « 0 800 12 34 56 »
      return `0${numero.nationalNumber}`.replace(/\d{2}(?=\d)/g, '$& ');
    }

    const outreMer = PAYS_TELEPHONE.some((p) => p === numero.country);

    // Numéro spécial lu comme d'outre-mer : la métropole, essayée ensuite, le prend
    if (!outreMer || TYPES_LOCAUX.has(numero.getType() ?? '')) {
      return numero.formatInternational();
    }
  }

  return null;
}

/** Natures d'interaction proposées par 4D ; la saisie reste libre. */
export const NATURES_INTERACTION = [
  'Téléphone',
  'RDV',
  'SMS',
  'Réseaux sociaux',
  'Autre',
];

/** Filtres de l'écran principal (Membres_ReduitMembres), plus « impayes » : membres payeurs d'une facture non soldée. */
export const FILTRES_MEMBRES = [
  'tous',
  'membres',
  'entreprises',
  'anciens',
  'inactifs',
  'impayes',
] as const;
export type FiltreMembres = (typeof FILTRES_MEMBRES)[number];

/** Nom affiché : l'entreprise si elle est renseignée, sinon nom et prénom. */
export function nomComplet(membre: {
  Nom: string;
  Prenom: string;
  Entreprise: string;
}): string {
  return (
    membre.Entreprise || [membre.Nom, membre.Prenom].filter(Boolean).join(' ')
  );
}

/** Fiche liée, avec son adresse e-mail principale (au plus une). */
interface LienEmail {
  PK_UUID: string;
  Nom: string;
  Prenom: string;
  Entreprise: string;
  DateSuppression: Date | null;
  allContacts: { Coordonnee: string }[];
}

/**
 * Adresse d'envoi d'un membre : la sienne ; à défaut celle de son « Associé à », sinon celle de son
 * « Facturation à » (décision du 30/12/2026). `EmailDe` : nom de la fiche prêteuse.
 */
export function emailEnvoi(m: {
  PK_UUID: string;
  allContacts: { Coordonnee: string }[];
  FamilleToMembres: LienEmail | null;
  billTo: LienEmail | null;
}): { Email: string; EmailDe: string | null } {
  const propre = m.allContacts[0]?.Coordonnee ?? '';
  if (propre) return { Email: propre, EmailDe: null };
  for (const lien of [m.FamilleToMembres, m.billTo]) {
    const adresse = lien?.allContacts[0]?.Coordonnee;
    if (
      lien &&
      lien.PK_UUID !== m.PK_UUID &&
      !lien.DateSuppression &&
      adresse
    ) {
      return { Email: adresse, EmailDe: nomComplet(lien) };
    }
  }
  return { Email: '', EmailDe: null };
}

/** Date AAAA-MM-JJ en date de base (minuit UTC), ou null si elle n'existe pas. */
export function lireDate(texte: string): Date | null {
  const date = new Date(`${texte}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && ecrireDate(date) === texte
    ? date
    : null;
}

export function ecrireDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Date du jour du serveur, au format AAAA-MM-JJ. */
export function aujourdhui(): string {
  const d = new Date();
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-');
}

/** Numéro de la table Membres dans 4D (`Documents.RefTable`) : documents de la fiche, `RefUUID` = membre. */
export const TABLE_MEMBRES = 12;
