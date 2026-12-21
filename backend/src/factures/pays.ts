import { getCountries } from 'libphonenumber-js';

/** Territoires absents de la liste officielle des codes pays de la norme EN 16931. */
const EXCLUS = ['AC', 'TA', 'XK'];

/** Noms courants différents du nom officiel. */
const USAGES: Record<string, string> = {
  angleterre: 'GB',
  'grande bretagne': 'GB',
  hollande: 'NL',
  'hong kong': 'HK',
  'ile maurice': 'MU',
  'republique tcheque': 'CZ',
  usa: 'US',
};

function cle(nom: string): string {
  return nom
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z]+/g, ' ')
    .trim()
    .replace(/^(le|la|les|l) /, '');
}

const noms = new Intl.DisplayNames('fr', { type: 'region' });
const CODES = new Map<string, string>(
  getCountries()
    .filter((code) => !EXCLUS.includes(code))
    .flatMap((code): [string, string][] => [
      [cle(noms.of(code) ?? code), code],
      [code.toLowerCase(), code],
    ])
    .concat(Object.entries(USAGES)),
);

/** Code ISO d'un pays écrit en français ; la France si rien n'est indiqué, null si le nom est inconnu. */
export function codePays(pays: string): string | null {
  return pays.trim() === '' ? 'FR' : (CODES.get(cle(pays)) ?? null);
}
