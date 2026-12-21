import { Prisma } from '../generated/prisma/client';
import { enCentimes, STATUT_EMISE } from './factures.regles';
import { descriptionCaisse, repartirTVA } from './reglements.regles';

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
      TotalHT: true,
      TotalTVA: true,
      RemiseCalculee: true,
      allReglements: { select: { PK_UUID: true } },
    },
  });
  const mouvements = await tx.caisse.findMany({
    where: {
      ReglementUUID: {
        in: [id, ...facture.allReglements.map((r) => r.PK_UUID)],
      },
    },
    orderBy: [{ DateEmission: 'asc' }, { PK_UUID: 'asc' }],
  });
  const centimes = (d: Prisma.Decimal) => enCentimes(d.toNumber());
  const TVA = centimes(facture.TotalTVA);
  const parts = repartirTVA(
    mouvements.map((m) => ({
      TTC: centimes(m.MontantTTC),
      TVA: centimes(m.MontantTVA),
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
        MontantTVA: parts[i] / 100,
        MontantHT: (centimes(m.MontantTTC) - parts[i]) / 100,
        Description: descriptionCaisse(
          m.ReglementUUID === id,
          numero,
          m.TypePaiement,
          m.NumeroCheque,
        ),
      },
    });
  }
}
