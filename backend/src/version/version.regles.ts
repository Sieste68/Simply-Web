/** Version au format 1.2.3 ; null pour « dev » ou une étiquette d'essai. */
export function lireVersion(texte: string): [number, number, number] | null {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(texte.trim());
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

/** Négatif si a < b, 0 si égales, positif si a > b. */
export function comparerVersions(
  a: [number, number, number],
  b: [number, number, number],
): number {
  return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
}

/** Plus grande version complète (1.2.3) d'une liste d'étiquettes ; les étiquettes courtes (1.2, 1) sont ignorées. */
export function plusRecente(etiquettes: string[]): string | null {
  let meilleure: [number, number, number] | null = null;

  for (const e of etiquettes) {
    const v = lireVersion(e);

    if (v && (!meilleure || comparerVersions(v, meilleure) > 0)) {
      meilleure = v;
    }
  }

  return meilleure ? meilleure.join('.') : null;
}

/** Version de cette installation : fixée dans l'image Docker à sa construction. */
export function versionInstallee(): string {
  return process.env.SIMPLYASSO_VERSION || 'dev';
}
