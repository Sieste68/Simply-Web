const UNITES = [
  'zéro',
  'un',
  'deux',
  'trois',
  'quatre',
  'cinq',
  'six',
  'sept',
  'huit',
  'neuf',
  'dix',
  'onze',
  'douze',
  'treize',
  'quatorze',
  'quinze',
  'seize',
  'dix-sept',
  'dix-huit',
  'dix-neuf',
];
const DIZAINES = [
  '',
  '',
  'vingt',
  'trente',
  'quarante',
  'cinquante',
  'soixante',
  'soixante',
  'quatre-vingt',
  'quatre-vingt',
];

/** De 0 à 99 ; `final` : rien ne suit, « quatre-vingts » prend alors un « s ». */
function deuxChiffres(n: number, final: boolean): string {
  if (n < 20) {
    return UNITES[n];
  }

  const dizaine = Math.floor(n / 10);
  // 70 et 90 se comptent à partir de 60 et 80
  const reste = dizaine === 7 || dizaine === 9 ? (n % 10) + 10 : n % 10;

  if (reste === 0) {
    return n === 80 && final ? 'quatre-vingts' : DIZAINES[dizaine];
  }

  const et = dizaine < 8 && (reste === 1 || reste === 11);
  return `${DIZAINES[dizaine]}${et ? ' et ' : '-'}${UNITES[reste]}`;
}

/** De 1 à 999. */
function troisChiffres(n: number, final: boolean): string {
  const centaines = Math.floor(n / 100);
  const reste = n % 100;

  if (centaines === 0) {
    return deuxChiffres(reste, final);
  }

  const cent = centaines === 1 ? 'cent' : `${UNITES[centaines]} cent`;

  if (reste === 0) {
    return centaines > 1 && final ? `${cent}s` : cent;
  }

  return `${cent} ${deuxChiffres(reste, final)}`;
}

/** Entier en toutes lettres, orthographe traditionnelle ; moins de mille milliards. */
export function nombreEnLettres(n: number): string {
  if (n === 0) {
    return UNITES[0];
  }

  const mots: string[] = [];

  for (const [valeur, nom] of [
    [1e9, 'milliard'],
    [1e6, 'million'],
  ] as const) {
    const quantite = Math.floor(n / valeur) % 1000;

    if (quantite > 0) {
      // Million et milliard sont des noms : « quatre-vingts millions »
      mots.push(
        `${troisChiffres(quantite, true)} ${nom}${quantite > 1 ? 's' : ''}`,
      );
    }
  }

  const milliers = Math.floor(n / 1000) % 1000;

  if (milliers > 0) {
    // Mille est invariable, et « cent » le reste devant lui : « deux cent mille »
    mots.push(
      milliers === 1 ? 'mille' : `${troisChiffres(milliers, false)} mille`,
    );
  }

  if (n % 1000 > 0) {
    mots.push(troisChiffres(n % 1000, true));
  }

  return mots.join(' ');
}

/** 12345 centimes : « cent vingt-trois euros et quarante-cinq centimes ». */
export function montantEnLettres(centimes: number): string {
  const euros = Math.floor(centimes / 100);
  const reste = centimes % 100;
  const texte = (n: number, nom: string) =>
    `${nombreEnLettres(n)} ${nom}${n > 1 ? 's' : ''}`;
  // « un million d'euros », mais « un million cent euros »
  const partieEuros =
    euros >= 1e6 && euros % 1e6 === 0
      ? `${nombreEnLettres(euros)} d'euros`
      : texte(euros, 'euro');

  if (reste === 0) {
    return partieEuros;
  }

  return euros === 0
    ? texte(reste, 'centime')
    : `${partieEuros} et ${texte(reste, 'centime')}`;
}
