/** Fiches XData des post-it : même type que les « News » de 4D, pour la reprise des données. */
export const TYPE_POST_IT = 'MsgNews';

export const TEXTE_MAX = 5_000;

/** Jour limite (AAAA-MM-JJ) : une note datée d'avant est masquée. `aujourdhui` au format AAAA-MM-JJ. */
export function jourLimite(aujourdhui: string, delaiJours: number): string {
  const [a, m, j] = aujourdhui.split('-').map(Number);
  const d = new Date(Date.UTC(a, m - 1, j - delaiJours));
  return d.toISOString().slice(0, 10);
}

/** Texte de XTexteSup comme dans 4D : « 23/12/2026 à 18:05:00 ». */
export function quandTexte(jour: string, secondes: number): string {
  const [a, m, j] = jour.split('-');
  const h = [
    Math.floor(secondes / 3600),
    Math.floor(secondes / 60) % 60,
    secondes % 60,
  ]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
  return `${j}/${m}/${a} à ${h}`;
}

/** Texte d'une note de 4D (texte stylé) : balises retirées, entités courantes décodées. */
export function texteSansStyle(texte: string): string {
  return texte
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\r\n?/g, '\n');
}
