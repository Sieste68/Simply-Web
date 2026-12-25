/**
 * Anniversaires des membres et fête du jour, affichés au-dessus de la liste des membres
 * (Anniversaires_Calcul, Anniversaire_Affiche et ZfJourDeFete de 4D). Dates au format AAAA-MM-JJ, en UTC.
 */
import { ecrireDate, lireDate } from './membres.regles';

const JOUR = 86_400_000;

/** Dimanche de Pâques (calendrier grégorien, algorithme de Meeus). */
export function paques(annee: number): string {
  const a = annee % 19;
  const b = Math.floor(annee / 100);
  const c = annee % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mois = Math.floor((h + l - 7 * m + 114) / 31);
  const jour = ((h + l - 7 * m + 114) % 31) + 1;
  return ecrireDate(new Date(Date.UTC(annee, mois - 1, jour)));
}

const decaler = (date: string, jours: number) =>
  ecrireDate(new Date(lireDate(date)!.getTime() + jours * JOUR));

/**
 * Fête du jour : jours fériés français, Toussaint comprise (absente de 4D) ; en droit local (Alsace-Moselle),
 * Vendredi saint et Saint-Étienne en plus. Null les autres jours.
 */
export function feteDuJour(jour: string, droitLocal: boolean): string | null {
  const annee = Number(jour.slice(0, 4));
  const p = paques(annee);
  const fetes: Record<string, string> = {
    [`${annee}-01-01`]: `Bonne année ${annee}`,
    [p]: 'Pâques',
    [decaler(p, 1)]: 'Lundi de Pâques',
    [`${annee}-05-01`]: 'Fête du Travail',
    [`${annee}-05-08`]: 'Victoire 1945',
    [decaler(p, 39)]: 'Ascension',
    [decaler(p, 49)]: 'Pentecôte',
    [decaler(p, 50)]: 'Lundi de Pentecôte',
    [`${annee}-07-14`]: 'Fête nationale',
    [`${annee}-08-15`]: 'Assomption',
    [`${annee}-11-01`]: 'Toussaint',
    [`${annee}-11-11`]: 'Armistice',
    [`${annee}-12-25`]: 'Joyeux Noël',
    ...(droitLocal && {
      [decaler(p, -2)]: 'Vendredi saint',
      [`${annee}-12-26`]: 'Saint-Étienne',
    }),
  };
  return fetes[jour] ?? null;
}

/**
 * Prochain anniversaire d'une date de naissance, à partir de `jour` compris (année glissante, comme 4D).
 * Né un 29 février : le 1er mars les années non bissextiles (comme 4D).
 */
export function prochainAnniversaire(naissance: string, jour: string): string {
  const [, mois, quantieme] = naissance.split('-').map(Number);
  const annee = Number(jour.slice(0, 4));
  const date = (a: number) =>
    ecrireDate(new Date(Date.UTC(a, mois - 1, quantieme)));
  const cetteAnnee = date(annee);
  return cetteAnnee >= jour ? cetteAnnee : date(annee + 1);
}

export interface Anniversaires {
  /** Fête du jour, ou null. */
  Fete: string | null;
  /** Prochaine date d'anniversaire (aujourd'hui compris), ou null s'il n'y a aucune date de naissance. */
  Prochain: {
    Date: string;
    /** 0 : aujourd'hui. */
    DansJours: number;
    /** Membres nés ce jour-là, triés par nom ; `Age` atteint ce jour-là. */
    Membres: { PK_UUID: string; NomComplet: string; Age: number }[];
  } | null;
}

/** Membres du prochain anniversaire à venir. */
export function prochains(
  membres: { PK_UUID: string; NomComplet: string; Naissance: string }[],
  jour: string,
): Anniversaires['Prochain'] {
  const dates = membres.map((m) => ({
    ...m,
    Date: prochainAnniversaire(m.Naissance, jour),
  }));
  const premiere = dates.map((d) => d.Date).sort()[0];

  if (!premiere) {
    return null;
  }

  return {
    Date: premiere,
    DansJours: Math.round(
      (lireDate(premiere)!.getTime() - lireDate(jour)!.getTime()) / JOUR,
    ),
    Membres: dates
      .filter((d) => d.Date === premiere)
      .sort((a, b) => a.NomComplet.localeCompare(b.NomComplet, 'fr'))
      .map((d) => ({
        PK_UUID: d.PK_UUID,
        NomComplet: d.NomComplet,
        Age: Number(premiere.slice(0, 4)) - Number(d.Naissance.slice(0, 4)),
      })),
  };
}
