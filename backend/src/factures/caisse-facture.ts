import { Prisma } from '../generated/prisma/client';
import { enCentimes, STATUT_EMISE, TYPE_AVOIR } from './factures.regles';
import {
  descriptionCaisse,
  repartirTVA,
  sansAnnulations,
} from './reglements.regles';

/** Mouvement vérifié ou exercice clos : plus rien ne se modifie. */
export const estFige = (m: { Verifie: boolean; DateCloture: Date | null }) =>
  m.Verifie || m.DateCloture !== null;

/**
 * Met à jour HT, TVA et texte des mouvements de caisse d'une facture : acomptes (reliés à la
 * facture) et règlements (reliés au règlement). À appeler dans la transaction qui verrouille la facture.
 */
export async function actualiserCaisse(
  tx: Prisma.TransactionClient,
  id: string,
): Promise<void> {
  const facture = await tx.factures.findUniqueOrThrow({
    where: { PK_UUID: id },
    select: {
      IDFacture: true,
      Statut: true,
      Type: true,
      TotalHT: true,
      TotalTVA: true,
      RemiseCalculee: true,
      allReglements: { select: { PK_UUID: true } },
    },
  });
  const origines = [id, ...facture.allReglements.map((r) => r.PK_UUID)];
  // Verrou avant la lecture : un mouvement vérifié au même moment ne doit plus changer
  await tx.$queryRaw`
    SELECT 1 FROM "Caisse" WHERE "ReglementUUID" IN (${Prisma.join(origines)})
    ORDER BY "PK_UUID" FOR UPDATE`;
  // Un mouvement annulé et son inverse se compensent : hors de la répartition
  const mouvements = sansAnnulations(
    await tx.caisse.findMany({
      where: { ReglementUUID: { in: origines } },
      orderBy: [{ DateEmission: 'asc' }, { PK_UUID: 'asc' }],
    }),
  );
  const centimes = (d: Prisma.Decimal) => enCentimes(d.toNumber());
  const TVA = centimes(facture.TotalTVA);
  // Remboursement : montants négatifs en caisse, comme l'annulation d'un acompte dans 4D
  const avoir = facture.Type === TYPE_AVOIR;
  const sens = avoir ? -1 : 1;
  const parts = repartirTVA(
    mouvements.map((m) => ({
      TTC: sens * centimes(m.MontantTTC),
      TVA: sens * centimes(m.MontantTVA),
      Fige: estFige(m),
    })),
    {
      TTC: centimes(facture.TotalHT) - centimes(facture.RemiseCalculee) + TVA,
      TVA,
    },
  );
  const numero = facture.Statut >= STATUT_EMISE ? facture.IDFacture : '';

  for (const [i, m] of mouvements.entries()) {
    if (estFige(m)) {
      continue;
    }

    await tx.caisse.update({
      where: { PK_UUID: m.PK_UUID },
      data: {
        MontantTVA: (sens * parts[i]) / 100,
        MontantHT: (centimes(m.MontantTTC) - sens * parts[i]) / 100,
        Description: descriptionCaisse(
          avoir
            ? 'remboursement'
            : m.ReglementUUID === id
              ? 'acompte'
              : 'reglement',
          numero,
          m.TypePaiement,
          m.NumeroCheque,
        ),
      },
    });
  }
}
