import dayjs from 'dayjs';

/** Délai entre deux messages (demandé le 22/12/2026). */
export const PAUSE = 3_000;
/** Après chaque série de `LOT` messages, une pause plus longue. */
export const LOT = 30;
export const PAUSE_LOT = 30_000;

/**
 * Attente avant le message de rang `i` (0 = le premier, parti aussitôt) :
 * le serveur de messagerie n'y voit pas un envoi en masse.
 */
export const attenteAvant = (i: number) =>
  i === 0 ? 0 : i % LOT === 0 ? PAUSE_LOT : PAUSE;

/** Douze derniers mois, aujourd'hui compris : la plus longue période acceptée par le serveur. */
export const douzeDerniersMois = () => ({
  du: dayjs().subtract(1, 'year').add(1, 'day').format('YYYY-MM-DD'),
  au: dayjs().format('YYYY-MM-DD'),
});
