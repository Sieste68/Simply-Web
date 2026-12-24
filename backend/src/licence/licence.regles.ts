/**
 * Règles de la licence (backend/docs/ANALYSE_LICENCE.md) : essai de 60 jours (décision A), puis lecture seule
 * sans licence (décision B), licence perpétuelle pour une série majeure (décision C).
 */
import { lireVersion } from '../version/version.regles';
import type { Licence, TypeIdentifiant } from './cle-licence';

/** Décision A. */
export const DUREE_ESSAI_JOURS = 60;

/** Jeton de la clé publique de vérification (remplacée par une clé jetable dans les tests). */
export const JETON_CLE_PUBLIQUE = Symbol('CLE_PUBLIQUE_LICENCE');

/** Marque d'une route permise en lecture seule (métadonnée). */
export const PERMIS_LECTURE_SEULE = 'licence:permis-lecture-seule';

export const MESSAGE_LECTURE_SEULE =
  "La période d'essai de Simply Asso Web est terminée : les données restent consultables, imprimables et " +
  'sauvegardables, mais plus modifiables. Un administrateur peut saisir une clé de licence dans Paramètres, Licence.';

export type StatutLicence = 'essai' | 'licencie' | 'lecture-seule';

export interface EtatLicence {
  Statut: StatutLicence;
  DureeEssai: number;
  /** Premier jour de l'essai, AAAA-MM-JJ. */
  DebutEssai: string;
  /** Premier jour en lecture seule sans licence, AAAA-MM-JJ. */
  FinEssai: string;
  /** Jours d'essai restants (0 une fois l'essai fini). */
  JoursRestants: number;
  /** Licence enregistrée et valable pour la version installée ; null sinon. */
  Licence:
    (Licence & { TypeIdentifiant: TypeIdentifiant | null; Par: string }) | null;
  /** Clé enregistrée mais refusée (série dépassée après une mise à jour, par exemple) ; vide sinon. */
  Probleme: string;
  /** Différences avec les Paramètres (nom, identifiant) : signalées, jamais bloquantes (décision D). */
  Ecarts: string[];
}

/** Nombre de jours de `debut` à `fin` (dates AAAA-MM-JJ). */
export function joursEntre(debut: string, fin: string): number {
  return Math.round(
    (Date.parse(`${fin}T00:00:00Z`) - Date.parse(`${debut}T00:00:00Z`)) /
      86_400_000,
  );
}

export function ajouterJours(date: string, jours: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + jours * 86_400_000)
    .toISOString()
    .slice(0, 10);
}

/** Série majeure de la version installée ; hors de l'image (« dev ») : série 0. */
export function serieInstallee(version: string): number {
  return lireVersion(version)?.[0] ?? 0;
}

/**
 * Jour retenu : le plus récent entre la date du serveur et la plus récente déjà vue, pour qu'une horloge
 * reculée ne prolonge pas l'essai.
 */
export function jourRetenu(aujourdhui: string, dejaVu: string | null): string {
  return dejaVu && dejaVu > aujourdhui ? dejaVu : aujourdhui;
}

/** Essai : jours restants et statut, sans licence. */
export function etatEssai(
  debut: string,
  jour: string,
): Pick<
  EtatLicence,
  'Statut' | 'DebutEssai' | 'FinEssai' | 'JoursRestants' | 'DureeEssai'
> {
  const restants = Math.max(0, DUREE_ESSAI_JOURS - joursEntre(debut, jour));
  return {
    Statut: restants > 0 ? 'essai' : 'lecture-seule',
    DureeEssai: DUREE_ESSAI_JOURS,
    DebutEssai: debut,
    FinEssai: ajouterJours(debut, DUREE_ESSAI_JOURS),
    JoursRestants: restants,
  };
}

/** Comparaison de noms sans tenir compte des accents, de la casse, de la ponctuation ni des espaces. */
export function memeNom(a: string, b: string): boolean {
  const simple = (texte: string) =>
    texte
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '');
  return simple(a) === simple(b);
}

/** Écarts entre la licence et les Paramètres ; un réglage vide n'est pas un écart. */
export function ecarts(
  licence: Licence,
  type: TypeIdentifiant | null,
  parametres: { Nom: string; SIREN: string; RNA: string },
): string[] {
  const liste: string[] = [];

  if (parametres.Nom.trim() && !memeNom(licence.nom, parametres.Nom)) {
    liste.push(
      `La licence est au nom de « ${licence.nom} », les Paramètres indiquent « ${parametres.Nom.trim()} ».`,
    );
  }

  if (
    type === 'SIREN' &&
    parametres.SIREN &&
    parametres.SIREN !== licence.identifiant
  ) {
    liste.push(
      `La licence indique le SIREN ${licence.identifiant}, les Paramètres le SIREN ${parametres.SIREN}.`,
    );
  }

  if (
    type === 'RNA' &&
    parametres.RNA.trim() &&
    parametres.RNA.trim().toUpperCase() !== licence.identifiant
  ) {
    liste.push(
      `La licence indique le numéro RNA ${licence.identifiant}, les Paramètres le numéro ${parametres.RNA.trim()}.`,
    );
  }

  return liste;
}

/** Fiche « Licence » gardée lors d'une restauration : l'essai ne repart jamais en arrière. */
export interface FicheLicence {
  debut: string;
  vue: string;
  cle: string;
  par: string;
}

/**
 * Fusion de la fiche d'avant la restauration et de celle de la sauvegarde : début d'essai le plus ancien, date vue
 * la plus récente, clé de la sauvegarde si elle est valable, sinon celle d'avant.
 */
export function fusionnerFiches(
  avant: FicheLicence | null,
  restauree: FicheLicence | null,
  cleValable: (cle: string) => boolean,
): FicheLicence | null {
  if (!avant || !restauree) return restauree ?? avant;

  const garderRestauree = !!restauree.cle && cleValable(restauree.cle);
  return {
    debut: avant.debut < restauree.debut ? avant.debut : restauree.debut,
    vue: avant.vue > restauree.vue ? avant.vue : restauree.vue,
    cle: garderRestauree ? restauree.cle : avant.cle,
    par: garderRestauree ? restauree.par : avant.par,
  };
}
