export type ValeurCsv = string | number | boolean | null | undefined;

const nombre = new Intl.NumberFormat('fr-FR', {
  useGrouping: false,
  maximumFractionDigits: 10,
});

function cellule(valeur: ValeurCsv): string {
  if (typeof valeur === 'number') return nombre.format(valeur);
  if (typeof valeur === 'boolean') return valeur ? 'Oui' : 'Non';

  const texte = valeur ?? '';
  // Un texte commençant ainsi serait exécuté comme une formule par le tableur
  const neutre = /^[=+\-@\t\r]/.test(texte) ? `'${texte}` : texte;
  return `"${neutre.replaceAll('"', '""')}"`;
}

/** Texte CSV pour un tableur français : point-virgule et virgule décimale, comme COLL_exportAsText dans 4D. */
export function construireCsv(
  entetes: string[],
  lignes: ValeurCsv[][],
): string {
  return [entetes, ...lignes]
    .map((ligne) => ligne.map(cellule).join(';'))
    .join('\r\n');
}

/** Fait télécharger le fichier « nom AAAA-MM-JJ.csv ». */
export function telechargerCsv(
  nom: string,
  entetes: string[],
  lignes: ValeurCsv[][],
): void {
  // La marque d'ordre des octets (BOM) fait reconnaître les accents par Excel
  const contenu = `\uFEFF${construireCsv(entetes, lignes)}`;
  const adresse = URL.createObjectURL(
    new Blob([contenu], { type: 'text/csv;charset=utf-8' }),
  );
  const lien = document.createElement('a');
  lien.href = adresse;
  // « sv » : date locale au format AAAA-MM-JJ
  lien.download = `${nom} ${new Date().toLocaleDateString('sv')}.csv`;
  lien.click();
  // Libérée plus tard : le téléchargement doit avoir commencé
  window.setTimeout(() => URL.revokeObjectURL(adresse), 10_000);
}
