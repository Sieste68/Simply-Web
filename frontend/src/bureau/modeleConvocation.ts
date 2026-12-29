import dayjs from 'dayjs';
import 'dayjs/locale/fr';

/** Genre de réunion : choisit le titre du modèle et la population proposée. */
export const GENRES = {
  bureau: 'réunion du bureau',
  ago: 'assemblée générale ordinaire',
  age: 'assemblée générale extraordinaire',
} as const;
export type Genre = keyof typeof GENRES;

export interface InfosReunion {
  Genre: Genre;
  /** AAAA-MM-JJ. */
  Date: string | null;
  /** HH:MM. */
  Heure: string;
  Lieu: string;
  OrdreDuJour: string;
}

/** « jeudi 15 janvier 2027 » ; vide si la date manque. */
function jourEnLettres(date: string | null): string {
  return date ? dayjs(date).locale('fr').format('dddd D MMMM YYYY') : '';
}

/** « 18 h 30 », « 9 h » ; vide si l'heure manque ou n'est pas lisible. */
function heureEnLettres(heure: string): string {
  const morceaux = /^(\d{1,2})[:hH ]*(\d{2})?$/.exec(heure.trim());

  if (!morceaux) {
    return heure.trim();
  }

  const minutes = morceaux[2] && morceaux[2] !== '00' ? ` ${morceaux[2]}` : '';
  return `${Number(morceaux[1])} h${minutes}`;
}

/** Objet proposé : « Convocation à l'assemblée générale ordinaire du 15/01/2027 ». */
export function objetConvocation(infos: InfosReunion): string {
  const jour = infos.Date
    ? ` du ${dayjs(infos.Date).format('DD/MM/YYYY')}`
    : '';
  const titre = GENRES[infos.Genre];
  return `Convocation à ${titre.startsWith('a') ? "l'" : 'la '}${titre}${jour}`;
}

/** Texte proposé, à relire et modifier avant l'envoi ; `signature` : celle de Paramètres, Messagerie. */
export function texteConvocation(
  infos: InfosReunion,
  association: string,
  signature: string,
): string {
  const titre = GENRES[infos.Genre];
  const de = association ? ` de ${association}` : '';
  const quand = [
    infos.Date && `le ${jourEnLettres(infos.Date)}`,
    infos.Heure.trim() && `à ${heureEnLettres(infos.Heure)}`,
  ]
    .filter(Boolean)
    .join(' ');
  const ou = infos.Lieu.trim() ? `, ${infos.Lieu.trim()}` : '';
  const phrase = `Vous êtes convoqué(e) à ${titre.startsWith('a') ? "l'" : 'la '}${titre}${de}${
    quand ? ` qui se tiendra ${quand}` : ''
  }${ou}.`;
  const ordre = infos.OrdreDuJour.trim()
    ? `Ordre du jour :\n${infos.OrdreDuJour.trim()}`
    : '';
  // Le pouvoir dépend des statuts : à ajouter par l'association, jamais supposé
  const absence =
    'Merci de nous prévenir si vous ne pouvez pas être présent(e).';
  return [
    'Bonjour,',
    phrase,
    ordre,
    absence,
    signature || ['Cordialement,', association].filter(Boolean).join('\n'),
  ]
    .filter(Boolean)
    .join('\n\n');
}
