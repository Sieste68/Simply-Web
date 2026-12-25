import { ConflictException } from '@nestjs/common';
import { finExerciceClos } from '../cloture/verrou';
import { Prisma } from '../generated/prisma/client';
import { ecrireDate } from '../membres/membres.regles';
import { enCentimes, STATUT_EMISE, TYPE_AVOIR } from './factures.regles';
import {
  descriptionCaisse,
  CHAMPS_DEDUITE,
  deduitCentimes,
  repartirTVA,
  sansAnnulations,
} from './reglements.regles';

/** Numéro de la table Caisse dans 4D (`Documents.RefTable`) : justificatifs des mouvements. */
export const TABLE_CAISSE = 19;

/** Mouvement vérifié ou exercice clos : plus rien ne se modifie. */
export const estFige = (m: { Verifie: boolean; DateCloture: Date | null }) =>
  m.Verifie || m.DateCloture !== null;

/** Avant de retirer un mouvement déjà verrouillé : aucune pièce ne disparaît sans qu'on le voie. */
export async function exigerSansJustificatif(
  tx: Prisma.TransactionClient,
  mouvement: string,
): Promise<void> {
  const joints = await tx.documents.count({
    where: { RefTable: TABLE_CAISSE, RefUUID: mouvement },
  });

  if (joints > 0) {
    throw new ConflictException(
      "Un justificatif est joint à ce mouvement : le supprimer d'abord dans la caisse",
    );
  }
}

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
      allAcomptesDeduits: { select: CHAMPS_DEDUITE },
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
  // Mouvement daté dans un exercice clos : figé comme un mouvement vérifié (rien n'y change)
  const finClos = await finExerciceClos(tx);
  const fige = (m: (typeof mouvements)[number]) =>
    estFige(m) ||
    (!!finClos && !!m.DateEmission && ecrireDate(m.DateEmission) <= finClos);
  // Facture finale : la TVA des factures d'acompte déduites est portée par leurs propres encaissements
  const deduit = deduitCentimes(facture.allAcomptesDeduits);
  const TVA = centimes(facture.TotalTVA) - deduit.TVA;
  // Remboursement : montants négatifs en caisse, comme l'annulation d'un acompte dans 4D
  const avoir = facture.Type === TYPE_AVOIR;
  const sens = avoir ? -1 : 1;
  const parts = repartirTVA(
    mouvements.map((m) => ({
      TTC: sens * centimes(m.MontantTTC),
      TVA: sens * centimes(m.MontantTVA),
      Fige: fige(m),
    })),
    {
      TTC:
        centimes(facture.TotalHT) -
        centimes(facture.RemiseCalculee) +
        centimes(facture.TotalTVA) -
        deduit.TTC,
      TVA,
    },
  );
  const numero = facture.Statut >= STATUT_EMISE ? facture.IDFacture : '';

  for (const [i, m] of mouvements.entries()) {
    if (fige(m)) {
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
