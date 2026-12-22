/**
 * Conservation des sauvegardes automatiques (décidée le 22/12/2026) : la plus récente de chacun des
 * 7 derniers jours, des 4 dernières semaines et des 12 derniers mois **qui ont une sauvegarde**.
 * On compte les périodes où une sauvegarde existe, pas le calendrier : sans modification pendant un an,
 * rien ne disparaît. La plus récente est toujours gardée.
 */
export const REGLE = { Jours: 7, Semaines: 4, Mois: 12 };

/** Nom d'une sauvegarde automatique : `auto-AAAA-MM-JJ-HHMMSS.sauvegarde` (heure du serveur). */
const MOTIF =
  /^auto-(\d{4})-(\d{2})-(\d{2})-(\d{2})(\d{2})(\d{2})\.sauvegarde$/;

const deux = (n: number) => String(n).padStart(2, '0');

export function nomAuto(date: Date): string {
  return (
    `auto-${date.getFullYear()}-${deux(date.getMonth() + 1)}-${deux(date.getDate())}-` +
    `${deux(date.getHours())}${deux(date.getMinutes())}${deux(date.getSeconds())}.sauvegarde`
  );
}

/** Date d'une sauvegarde automatique d'après son nom ; null pour tout autre fichier (jamais effacé). */
export function dateAuto(nom: string): Date | null {
  const m = MOTIF.exec(nom);
  if (!m) return null;
  const [a, mo, j, h, mi, s] = m.slice(1).map(Number);
  return new Date(a, mo - 1, j, h, mi, s);
}

/** Lundi de la semaine (clé de semaine). */
function semaine(d: Date): string {
  const lundi = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  lundi.setDate(lundi.getDate() - ((lundi.getDay() + 6) % 7));
  return lundi.toDateString();
}

/** Noms des sauvegardes automatiques à effacer ; les autres fichiers ne sont jamais concernés. */
export function aEffacer(noms: string[]): string[] {
  const autos = noms
    .map((nom) => ({ nom, date: dateAuto(nom) }))
    .filter((a): a is { nom: string; date: Date } => !!a.date)
    .sort((a, b) => b.date.getTime() - a.date.getTime());
  const gardes = new Set<string>();

  const garder = (cle: (d: Date) => string, nombre: number) => {
    const vues = new Set<string>();

    for (const a of autos) {
      const k = cle(a.date);
      if (vues.has(k)) continue;
      if (vues.size >= nombre) break;
      vues.add(k);
      gardes.add(a.nom);
    }
  };

  garder((d) => d.toDateString(), REGLE.Jours);
  garder(semaine, REGLE.Semaines);
  garder((d) => `${d.getFullYear()}-${d.getMonth()}`, REGLE.Mois);
  return autos.filter((a) => !gardes.has(a.nom)).map((a) => a.nom);
}
