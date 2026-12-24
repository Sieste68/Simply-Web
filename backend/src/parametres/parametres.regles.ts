/** Contrôles repris de 4D (composant QualiSoft). */

/** Moyens de paiement des factures (BT-81) : Facture_moyensPaiement et facturX.json. */
export const MOYENS_PAIEMENT = [
  { Code: '1', Libelle: 'Moyen de paiement non défini' },
  { Code: '10', Libelle: 'Espèces' },
  { Code: '20', Libelle: 'Chèque' },
  { Code: '30', Libelle: 'Virement (inclut Virement SEPA pour CHORUSPRO)' },
  { Code: '42', Libelle: 'Paiement sur compte bancaire' },
  { Code: '48', Libelle: 'Paiement par carte bancaire' },
  {
    Code: '49',
    Libelle: 'Prélèvement (inclut Prélèvement SEPA pour CHORUSPRO)',
  },
  { Code: '57', Libelle: 'Moyen de paiement déjà défini entre les parties' },
  {
    Code: '58',
    Libelle: 'Virement SEPA (non utilisé pour CHORUSPRO : code 30)',
  },
  {
    Code: '59',
    Libelle: 'Prélèvement SEPA (non utilisé pour CHORUSPRO : code 49)',
  },
  { Code: '97', Libelle: 'Report' },
  {
    Code: 'ZZZ',
    Libelle:
      'Moyen de paiement provisoire défini entre partenaires commerciaux',
  },
];

/** BIC de 8 ou 11 caractères, ou vide. */
export const BIC_REGEX = /^$|^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/;

export function sansEspaces(valeur: string): string {
  return valeur.replace(/\s+/g, '');
}

/** Clé de Luhn. */
function luhnValide(chiffres: string): boolean {
  let somme = 0;

  for (let i = 0; i < chiffres.length; i++) {
    let chiffre = Number(chiffres[chiffres.length - 1 - i]);

    if (i % 2 === 1) {
      chiffre *= 2;
      if (chiffre > 9) chiffre -= 9;
    }

    somme += chiffre;
  }

  return somme % 10 === 0;
}

/** SIREN de 9 chiffres. */
export function sirenValide(siren: string): boolean {
  return /^\d{9}$/.test(siren) && luhnValide(siren);
}

/** SIRET de 14 chiffres (UTL_SiretCheck). */
export function siretValide(siret: string): boolean {
  if (!/^\d{14}$/.test(siret)) {
    return false;
  }

  // La Poste : somme des chiffres multiple de 5
  if (siret.startsWith('356000000')) {
    return siret.split('').reduce((somme, c) => somme + Number(c), 0) % 5 === 0;
  }

  return luhnValide(siret) && luhnValide(siret.slice(0, 9));
}

/** N° de TVA intracommunautaire français calculé depuis le SIREN (UTL_APECheck). */
export function calculerNumTVA(siren: string): string {
  const cle = (12 + 3 * (Number(siren) % 97)) % 97;
  return `FR${String(cle).padStart(2, '0')}${siren}`;
}

/** Problème du n° de TVA, ou null (Facture_controleCoherence). */
export function problemeNumTVA(numero: string, siren: string): string | null {
  if (!/^[A-Z]{2}[0-9A-Z]{2,13}$/.test(numero)) {
    return 'N° de TVA incorrect (préfixe pays + identifiant)';
  }

  if (!numero.startsWith('FR')) {
    return null;
  }

  if (!/^FR[0-9A-Z]{2}\d{9}$/.test(numero)) {
    return 'N° de TVA français incorrect (FR + 2 caractères + SIREN)';
  }

  return siren !== '' && numero.slice(4) !== siren
    ? 'Le SIREN du n° de TVA ne correspond pas au SIRET'
    : null;
}

/** Longueurs officielles, identiques à celles de IBAN_Valider (4D). */
const LONGUEURS_IBAN: Record<string, number> = {
  AT: 20,
  BE: 16,
  BG: 22,
  CH: 21,
  CY: 28,
  CZ: 24,
  DE: 22,
  DK: 18,
  EE: 20,
  ES: 24,
  FI: 18,
  FR: 27,
  GB: 22,
  GR: 27,
  HR: 21,
  HU: 28,
  IE: 22,
  IT: 27,
  LT: 20,
  LU: 20,
  LV: 21,
  MC: 27,
  MT: 31,
  NL: 18,
  NO: 15,
  PL: 28,
  PT: 25,
  RO: 24,
  SE: 24,
  SI: 19,
  SK: 24,
};

/** IBAN sans espaces : longueur du pays et clé modulo 97. */
export function ibanValide(iban: string): boolean {
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) {
    return false;
  }

  const longueur = LONGUEURS_IBAN[iban.slice(0, 2)];

  if (longueur !== undefined && iban.length !== longueur) {
    return false;
  }

  let reste = 0;

  for (const c of iban.slice(4) + iban.slice(0, 4)) {
    const valeur = parseInt(c, 36);
    reste = (reste * (valeur > 9 ? 100 : 10) + valeur) % 97;
  }

  return reste === 1;
}

/** Numéro RNA (W suivi de 9 caractères), ou toute autre référence (registre d'Alsace-Moselle) ; vide permis. */
export const RNA_REGEX = /^$|^[^W]|^W\d[\dAB]\d{7}$/;

/** Mise en forme du numéro RNA saisi : sans espaces, en majuscules. */
export function formaterRNA(valeur: string): string {
  return valeur.replace(/\s/g, '').toUpperCase();
}
