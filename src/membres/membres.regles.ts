/** Natures de contact proposées par 4D. La facturation électronique cherche celles contenant « mail ». */
export const NATURES_CONTACT = [
  'Tél perso',
  'Tél travail',
  'Tél mobile',
  'Mail perso',
  'Mail travail',
  'Autre',
];

/** Natures d'interaction proposées par 4D ; la saisie reste libre. */
export const NATURES_INTERACTION = [
  'Téléphone',
  'RDV',
  'SMS',
  'Réseaux sociaux',
  'Autre',
];

/** Filtres de l'écran principal (Membres_ReduitMembres) ; « impayés » viendra avec les factures. */
export const FILTRES_MEMBRES = [
  'tous',
  'membres',
  'entreprises',
  'anciens',
  'inactifs',
] as const;
export type FiltreMembres = (typeof FILTRES_MEMBRES)[number];

/** Nom affiché : l'entreprise si elle est renseignée, sinon nom et prénom. */
export function nomComplet(membre: {
  Nom: string;
  Prenom: string;
  Entreprise: string;
}): string {
  return (
    membre.Entreprise || [membre.Nom, membre.Prenom].filter(Boolean).join(' ')
  );
}

/** Date AAAA-MM-JJ en date de base (minuit UTC), ou null si elle n'existe pas. */
export function lireDate(texte: string): Date | null {
  const date = new Date(`${texte}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && ecrireDate(date) === texte
    ? date
    : null;
}

export function ecrireDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Date du jour du serveur, au format AAAA-MM-JJ. */
export function aujourdhui(): string {
  const d = new Date();
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-');
}
