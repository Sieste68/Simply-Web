/** Mandat du bureau ou du comité de direction. Dates au format AAAA-MM-JJ. */
export interface Mandat {
  PK_UUID: string;
  DateDebut: string | null;
  DateFin: string | null;
  DateAG: string | null;
  Description: string;
  EnCours: boolean;
  NbPersonnes: number;
  /** Mandats dont les dates se chevauchent avec celui-ci. */
  Chevauchements: string[];
  /** Déclaration du changement de dirigeants et récépissé (AAAA-MM-JJ). */
  DateDeclaration: string | null;
  DateRecepisse: string | null;
  EtatDeclaration: EtatDeclaration;
  /** Dernier jour du délai de 3 mois (AG, sinon début, plus 3 mois). */
  Echeance: string | null;
}

export type EtatDeclaration =
  | 'recue'
  | 'declaree'
  | 'sans-objet'
  | 'a-faire'
  | 'en-retard'
  | 'non-renseignee';

export interface Personne {
  PK_UUID: string;
  MembreUUID: string | null;
  Civilite: string;
  Nom: string;
  Prenom: string;
  /** Fonction enregistrée (« Président »). */
  Fonction: string;
  /** Fonction accordée avec la civilité (« Présidente »). */
  Libelle: string;
  MembreSupprime: boolean;
  /** Informations déclarées ; null si jamais saisies. */
  Declaration: Declaration | null;
}

/** Informations à déclarer pour un dirigeant. */
export interface Declaration {
  /** Tous les prénoms, dans l'ordre de l'état civil. */
  Prenoms: string;
  Profession: string;
  Nationalite: string;
  Adresse1: string;
  Adresse2: string;
  CP: string;
  Ville: string;
  Pays: string;
  /** AAAA-MM-JJ, ou vide. */
  DateNaissance: string;
  LieuNaissance: string;
}

export interface Dirigeant {
  PK_UUID: string;
  Fonction: string;
  Civilite: string;
  Nom: string;
  Prenoms: string;
  Profession: string;
  Nationalite: string;
  Domicile: string;
  DateNaissance: string;
  LieuNaissance: string;
  /** Informations exigées qui manquent. */
  Manques: string[];
}

export interface ListeDirigeants {
  /** Association inscrite de droit local (Alsace-Moselle). */
  DroitLocal: boolean;
  Association: { Nom: string; Siege: string; Numero: string };
  Mandat: Mandat;
  Dirigeants: Dirigeant[];
}

export interface FicheMandat extends Mandat {
  Personnes: Personne[];
}

export interface CandidatBureau {
  PK_UUID: string;
  NomComplet: string;
  Actif: boolean;
  EstUnProspect: boolean;
  DateSortie: string | null;
}

/** « 01/09/2024 - 31/08/2026 », « depuis le 01/09/2024 ». */
export function periodeMandat(
  { DateDebut, DateFin }: Pick<Mandat, 'DateDebut' | 'DateFin'>,
  dateFr: (date: string | null) => string,
): string {
  if (!DateDebut) return DateFin ? `jusqu'au ${dateFr(DateFin)}` : 'Sans date';
  return DateFin
    ? `${dateFr(DateDebut)} - ${dateFr(DateFin)}`
    : `depuis le ${dateFr(DateDebut)}`;
}
