/** Statuts de 4D : 0 et 1 en préparation ; à partir de 2, plus rien ne se modifie. */
export const STATUT_EMIS = 2;
export const STATUT_ACCEPTE = 3;
export const STATUT_REFUSE = 4;

/** Numéro de la table Devis dans 4D (`Documents.RefTable`). */
export const TABLE_DEVIS = 30;

/** La forme DAAAA-NNNNN ne va pas plus loin. */
const NUMERO_MAX = 99_999;

/** Numéro DAAAA-NNNNN suivant celui de l'année, ou null s'il n'en reste plus ; 1 pour le premier de l'année. */
export function numeroDevisSuivant(
  dernier: string | undefined,
  annee: string,
): string | null {
  const n = dernier ? Number(dernier.slice(6)) + 1 : 1;
  return n > NUMERO_MAX ? null : `D${annee}-${String(n).padStart(5, '0')}`;
}

/** Fin de validité proposée : `mois` mois après `date`, au plus tard le dernier jour du mois. */
export function validiteParDefaut(date: string, mois: number): string {
  const [annee, moisDepart, jour] = date.split('-').map(Number);
  const dernierJour = new Date(
    Date.UTC(annee, moisDepart + mois, 0),
  ).getUTCDate();
  return new Date(
    Date.UTC(annee, moisDepart - 1 + mois, Math.min(jour, dernierJour)),
  )
    .toISOString()
    .slice(0, 10);
}
