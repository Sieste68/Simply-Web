/** Règles de la convocation par e-mail (réunion du bureau, assemblée générale), créée pour Simply Asso Web. */
import type { Destinataire } from '../messagerie/envoi-serie.regles';

// Règles communes à tout envoi en série, gardées ici sous leur ancien nom
export {
  attenteAvant,
  dureeEstimee,
  ECHECS_DE_SUITE_MAX,
  type Envoi,
  JETON_RYTHME,
  messageEchec,
  nombreMessages,
  PIECES_MAX,
  RECEPTION_PIECES,
  regrouperParAdresse,
  type Rythme,
  RYTHME,
  TAILLE_PIECES_MAX,
} from '../messagerie/envoi-serie.regles';

/** `bureau` : personnes du mandat ; `assemblee` : membres (ni prospects, ni anciens). */
export const POPULATIONS = ['bureau', 'assemblee'] as const;
export type Population = (typeof POPULATIONS)[number];

/** Personne à convoquer. */
export interface Convoque extends Destinataire {
  /** Fonction dans le mandat (accordée), vide pour un membre sans fonction. */
  Fonction: string;
}
