import { createHash } from 'node:crypto';

/** JSON aux clés triées : PostgreSQL (jsonb) ne garde pas l'ordre des clés. */
export function jsonStable(valeur: unknown): string {
  if (Array.isArray(valeur)) {
    return `[${valeur.map(jsonStable).join(',')}]`;
  }

  if (valeur && typeof valeur === 'object') {
    return `{${Object.keys(valeur)
      .sort()
      .map(
        (k) =>
          `${JSON.stringify(k)}:${jsonStable((valeur as Record<string, unknown>)[k])}`,
      )
      .join(',')}}`;
  }

  return JSON.stringify(valeur);
}

/** Reçu tel que scellé ; l'annulation n'en fait pas partie (elle vient après). */
export interface RecuScelle {
  PK_UUID: string;
  Numero: string;
  Rang: number;
  Entreprise: boolean;
  /** AAAA-MM-JJ. */
  DateEmission: string;
  /** Centimes. */
  Montant: number;
  Contenu: unknown;
}

/**
 * Sceau d'un reçu fiscal : empreinte SHA-256 de son contenu, de son PDF et du sceau du reçu précédent (`Rang` - 1).
 * Comme pour les factures, sans clé secrète. « v1 » : à changer avec la composition.
 */
export function scellerRecu(
  r: RecuScelle,
  pdf: Buffer,
  sceauPrecedent: string,
): string {
  const contenu = JSON.stringify([
    r.PK_UUID,
    r.Numero,
    r.Rang,
    r.Entreprise,
    r.DateEmission,
    r.Montant,
    jsonStable(r.Contenu),
    createHash('sha256').update(pdf).digest('hex'),
    sceauPrecedent,
  ]);
  return `v1:${createHash('sha256').update(contenu).digest('hex')}`;
}
