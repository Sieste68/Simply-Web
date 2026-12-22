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
}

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
  { DateDebut, DateFin }: Mandat,
  dateFr: (date: string | null) => string,
): string {
  if (!DateDebut) return DateFin ? `jusqu'au ${dateFr(DateFin)}` : 'Sans date';
  return DateFin
    ? `${dateFr(DateDebut)} - ${dateFr(DateFin)}`
    : `depuis le ${dateFr(DateDebut)}`;
}
