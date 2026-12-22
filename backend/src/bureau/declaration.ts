/**
 * Informations à déclarer pour chaque dirigeant (étape 3, décisions B et E du 22/12/2026).
 * Loi 1901 : nom, prénoms, profession, domicile, nationalité et fonction.
 * Droit local (Alsace-Moselle) : nom, prénoms, domicile, nationalité, date et lieu de naissance et fonction.
 */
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

export const DECLARATION_VIDE: Declaration = {
  Prenoms: '',
  Profession: '',
  Nationalite: '',
  Adresse1: '',
  Adresse2: '',
  CP: '',
  Ville: '',
  Pays: '',
  DateNaissance: '',
  LieuNaissance: '',
};

/** Lit la colonne JSON ; champs absents ou d'un autre type remplacés par du vide. */
export function lireDeclaration(valeur: unknown): Declaration | null {
  if (!valeur || typeof valeur !== 'object' || Array.isArray(valeur)) {
    return null;
  }

  const objet = valeur as Record<string, unknown>;
  const lue = { ...DECLARATION_VIDE };

  for (const cle of Object.keys(DECLARATION_VIDE) as (keyof Declaration)[]) {
    if (typeof objet[cle] === 'string') lue[cle] = objet[cle];
  }

  return lue;
}

/** Domicile sur une ligne : « 3 rue Haute, 67000 Strasbourg » ; pays ajouté s'il n'est pas la France. */
export function domicile(d: Declaration): string {
  const ville = [d.CP, d.Ville].filter(Boolean).join(' ');
  const pays = d.Pays && !/^france$/i.test(d.Pays.trim()) ? d.Pays : '';
  return [d.Adresse1, d.Adresse2, ville, pays].filter(Boolean).join(', ');
}

/** Ce qui manque pour déclarer ce dirigeant, selon le régime de l'association. */
export function manques(
  personne: { Nom: string; Fonction: string },
  d: Declaration | null,
  droitLocal: boolean,
): string[] {
  const x = d ?? DECLARATION_VIDE;
  return [
    !personne.Nom.trim() && 'nom',
    !x.Prenoms.trim() && 'prénoms',
    !droitLocal && !x.Profession.trim() && 'profession',
    !x.Nationalite.trim() && 'nationalité',
    (!x.Adresse1.trim() || !x.Ville.trim()) && 'domicile',
    droitLocal && !x.DateNaissance && 'date de naissance',
    droitLocal && !x.LieuNaissance.trim() && 'lieu de naissance',
    !personne.Fonction.trim() && 'fonction',
  ].filter((m): m is string => !!m);
}
