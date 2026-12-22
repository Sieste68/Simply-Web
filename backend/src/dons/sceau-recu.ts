import { createHash } from 'node:crypto';
import { empreinte } from '../sceaux/empreinte';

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
 * « v1 » sans clé, « v2 » avec la clé des sceaux (même contenu) ; changer la composition demande un autre préfixe.
 */
export function scellerRecu(
  r: RecuScelle,
  pdf: Buffer,
  sceauPrecedent: string,
  cle: Buffer | null = null,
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
  return empreinte(contenu, cle);
}
