import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';

/** Mois de l'année, de 1 (janvier) à 12. */
export const MOIS = Array.from({ length: 12 }, (_, i) => ({
  value: i + 1,
  label: new Intl.DateTimeFormat('fr-FR', { month: 'long' }).format(
    new Date(2024, i, 1),
  ),
}));

/** « 2026 » pour une année civile, « 2025-2026 » pour une saison à cheval sur deux années. */
export const libelleSaison = (annee: number, debut: number) =>
  debut === 1 ? String(annee) : `${annee}-${annee + 1}`;

/** Année où commence la saison en cours ; même règle que le serveur. */
export function saisonCourante(debut: number): number {
  const jour = dayjs();
  return jour.year() - (jour.month() + 1 < debut ? 1 : 0);
}

/** Premier et dernier jours de la saison. */
export function bornesSaison(annee: number, debut: number): [Dayjs, Dayjs] {
  const premier = dayjs(new Date(annee, debut - 1, 1));
  return [premier, premier.add(1, 'year').subtract(1, 'day')];
}
