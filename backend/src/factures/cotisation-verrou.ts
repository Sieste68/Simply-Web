import { ConflictException } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client';

/**
 * Facture dont la cotisation a donné un don (reçu fiscal d'une cotisation) : ni annulée, ni règlements corrigés,
 * sinon le reçu ne correspondrait plus à ce qui a été versé (décision du 25/12/2026). À appeler sous le verrou
 * de la facture.
 */
export async function exigerSansDonCotisation(
  tx: Prisma.TransactionClient,
  facture: string,
): Promise<void> {
  const dons = await tx.donateurs.findMany({
    where: { FactureUUID: facture },
    select: { ID_Don: true, RecuUUID: true },
    orderBy: { ID_Don: 'asc' },
  });

  if (dons.length) {
    const numeros = dons.map((d) => d.ID_Don).join(', ');
    throw new ConflictException(
      `Le reçu fiscal de la cotisation de cette facture est préparé (don n° ${numeros}) : ${
        dons.some((d) => d.RecuUUID)
          ? "annuler d'abord le reçu, puis retirer le don"
          : "retirer d'abord le don"
      } (rubrique Dons)`,
    );
  }
}
