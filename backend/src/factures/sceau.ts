import { createHash } from 'node:crypto';
import { Prisma } from '../generated/prisma/client';

/** Données figées à l'émission, couvertes par le sceau. */
export const CHAMPS_SCELLES = {
  PK_UUID: true,
  MembreUUID: true,
  IDFacture: true,
  DateEmission: true,
  Type: true,
  TotalHT: true,
  TotalTVA: true,
  Remise: true,
  RemiseCalculee: true,
  Acompte: true,
  Remarque: true,
  FactureOrigineUUID: true,
  allLignesFactures: {
    select: {
      CodeActivite: true,
      Description: true,
      Quantite: true,
      MontantHT: true,
      TauxTVA: true,
      MotifTVA: true,
    },
    orderBy: [{ Ordre: 'asc' }, { PK_UUID: 'asc' }],
  },
} satisfies Prisma.FacturesSelect;

type FactureScellee = Prisma.FacturesGetPayload<{
  select: typeof CHAMPS_SCELLES;
}>;

/**
 * Sceau d'une facture émise : empreinte SHA-256 de ses données, de son PDF et du sceau de la
 * facture précédente. Modifier ou retirer une facture se voit donc sur toutes les suivantes.
 * Le statut n'en fait pas partie : il change avec les règlements.
 * « v1 » : à changer avec la composition, pour que les anciens sceaux restent vérifiables.
 */
export function sceller(
  f: FactureScellee,
  pdf: Buffer,
  sceauPrecedent: string,
): string {
  const contenu = JSON.stringify([
    f.PK_UUID,
    f.MembreUUID,
    f.IDFacture,
    f.DateEmission?.toISOString().slice(0, 10) ?? '',
    f.Type,
    f.TotalHT.toFixed(2),
    f.TotalTVA.toFixed(2),
    f.Remise.toFixed(2),
    f.RemiseCalculee.toFixed(2),
    f.Acompte.toFixed(2),
    f.Remarque ?? '',
    f.allLignesFactures.map((l) => [
      l.CodeActivite,
      l.Description,
      l.Quantite,
      l.MontantHT.toFixed(2),
      l.TauxTVA.toFixed(4),
      // Absent des premières factures, dont le sceau ne change donc pas
      ...(l.MotifTVA ? [l.MotifTVA] : []),
    ]),
    createHash('sha256').update(pdf).digest('hex'),
    sceauPrecedent,
    // Avoirs seulement : le sceau des autres factures ne change pas
    ...(f.FactureOrigineUUID ? [f.FactureOrigineUUID] : []),
  ]);
  return `v1:${createHash('sha256').update(contenu).digest('hex')}`;
}
