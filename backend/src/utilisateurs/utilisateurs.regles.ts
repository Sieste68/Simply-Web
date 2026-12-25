import { randomUUID } from 'node:crypto';

/**
 * Règles de saisie reprises de Simply Asso 4D
 * (ZCapitaliseChamp, ZfCheck_Email corrigée le 15/12/2026, ZLoginControleMdP).
 */

/** Expression de ZfCheck_Email : extension de 2 lettres ou plus, « + » accepté avant @. */
export const EMAIL_REGEX =
  /^([-a-zA-Z0-9_+]+(?:\.[-a-zA-Z0-9_+]+)*)@((?:[a-zA-Z0-9](?:[-a-zA-Z0-9]*[a-zA-Z0-9])?\.)+[a-zA-Z]{2,})$/;

/** Retire les espaces en début et fin, et réduit les espaces multiples (ZCapitaliseChaine). */
export function nettoyer(valeur: string): string {
  return valeur.trim().replace(/\s+/g, ' ');
}

/** Nom : tout en majuscules. */
export function normaliserNom(valeur: string): string {
  return nettoyer(valeur).toLocaleUpperCase('fr-FR');
}

/** Prénom : première lettre de chaque partie (séparée par espace ou tiret) en majuscule, reste inchangé. */
export function normaliserPrenom(valeur: string): string {
  return nettoyer(valeur).replace(
    /(^|[\s-])(\p{L})/gu,
    (_tout: string, separateur: string, lettre: string) =>
      separateur + lettre.toLocaleUpperCase('fr-FR'),
  );
}

/** Première lettre de chaque mot en majuscule, reste inchangé (4D passe le reste en minuscules). */
export function capitaliserMots(valeur: string): string {
  return nettoyer(valeur).replace(/(^|\s)\p{L}/gu, (debut) =>
    debut.toLocaleUpperCase('fr-FR'),
  );
}

/** Anniversaire au format JJMM (lu ainsi par ZLoginControleMdP) ; vide accepté. */
export function anniversaireValide(valeur: string): boolean {
  if (valeur === '') {
    return true;
  }

  if (!/^\d{4}$/.test(valeur)) {
    return false;
  }

  const jour = Number(valeur.slice(0, 2));
  const mois = Number(valeur.slice(2, 4));
  const joursParMois = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return mois >= 1 && mois <= 12 && jour >= 1 && jour <= joursParMois[mois - 1];
}

/** UUID au format 4D : 32 caractères hexadécimaux majuscules, sans tirets. */
export function nouvelUuid(): string {
  return randomUUID().replace(/-/g, '').toUpperCase();
}

/** Longueur minimale d'un nouveau mot de passe (décision du 25/12/2026). */
export const MOT_DE_PASSE_LONGUEUR = 12;

/**
 * Contrôle d'un nouveau mot de passe : 12 caractères au moins, dont une majuscule, une minuscule,
 * un chiffre et un caractère spécial (ni lettre ni chiffre, espace compris).
 * Ne vaut qu'à la création ou au changement : les mots de passe déjà enregistrés restent valables.
 * @returns null si le mot de passe convient, sinon le message qui dit ce qui manque.
 */
export function defautMotDePasse(motDePasse: string): string | null {
  const manques: string[] = [];
  // Caractères (points de code), pas unités UTF-16 : un émoji compte pour un
  if ((motDePasse.match(/./gsu) ?? []).length < MOT_DE_PASSE_LONGUEUR) {
    manques.push(`au moins ${MOT_DE_PASSE_LONGUEUR} caractères`);
  }
  if (!/\p{Lu}/u.test(motDePasse)) manques.push('une majuscule');
  if (!/\p{Ll}/u.test(motDePasse)) manques.push('une minuscule');
  if (!/\p{N}/u.test(motDePasse)) manques.push('un chiffre');
  if (!/[^\p{L}\p{N}]/u.test(motDePasse)) {
    manques.push('un caractère spécial');
  }
  if (!manques.length) return null;

  const fin = manques.pop();
  const liste = manques.length ? `${manques.join(', ')} et ${fin}` : fin;
  return `Le mot de passe doit contenir ${liste}`;
}
