import { ConflictException } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client';
import { ecrireDate } from '../membres/membres.regles';

/** Fiche XData d'une clôture d'exercice (une par clôture ; une réouverture la marque sans l'effacer). */
export const FICHE_CLOTURE = {
  XNom: 'Clôture exercice',
  XType: 'Comptabilité',
} as const;

/** Contenu (`XObjet`) d'une fiche de clôture. Dates AAAA-MM-JJ. */
export interface ObjetCloture {
  Du: string;
  Au: string;
  Libelle: string;
  Par: string;
  Le: string;
  /** Sceau du dossier de clôture (PDF et contenu). */
  Sceau: string;
  /** Totaux du dossier, figés à la clôture. */
  Contenu: unknown;
  Rouverte?: { Par: string; Le: string; Motif: string };
}

/**
 * Fin du dernier exercice clos (AAAA-MM-JJ), ou null : tout ce qui est daté jusqu'à ce jour est figé.
 * Prend le verrou partagé des clôtures : une clôture (verrou exclusif) attend la fin de l'écriture, et inversement.
 */
export async function finExerciceClos(
  tx: Prisma.TransactionClient,
): Promise<string | null> {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock_shared(hashtext('Cloture'))`;
  const fiches = await tx.xData.findMany({
    where: FICHE_CLOTURE,
    select: { XObjet: true },
  });
  return fiches
    .map((f) => f.XObjet as unknown as ObjetCloture)
    .filter((o) => !o.Rouverte)
    .reduce<string | null>((max, o) => (!max || o.Au > max ? o.Au : max), null);
}

/**
 * Refuse (409) une écriture dont une date tombe dans un exercice clos. `dates` : ancienne et nouvelle date
 * de ce qui est créé, corrigé ou retiré (null ignoré). Une correction se fait dans l'exercice ouvert
 * (avoir, mouvement inverse, datés du jour), sinon un administrateur rouvre le dernier exercice clos.
 */
export async function exigerExerciceOuvert(
  tx: Prisma.TransactionClient,
  dates: (Date | string | null | undefined)[],
  objet: string,
): Promise<void> {
  const fin = await finExerciceClos(tx);
  if (!fin) return;
  const textes = dates
    .filter((d): d is Date | string => !!d)
    .map((d) => (typeof d === 'string' ? d : ecrireDate(d)));

  if (textes.some((d) => d <= fin)) {
    throw new ConflictException(
      `Exercice clos jusqu'au ${fin.split('-').reverse().join('/')} : ${objet} daté dans un exercice clos ne se crée, ne se corrige ni ne se retire plus. ` +
        'Corriger dans l’exercice ouvert (avoir, mouvement inverse, datés du jour) ; sinon un administrateur peut rouvrir le dernier exercice clos (Paramètres, Clôture).',
    );
  }
}
