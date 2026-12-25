import { Prisma } from '../generated/prisma/client';
import { TYPE_POST_IT } from '../post-it/post-it.regles';
import type { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import type { Plan } from './conversion-xdata';

/** Trace de la reprise complète de 4D : une seule par installation. */
export const FICHE_REPRISE = { XNom: 'Reprise 4D', XType: 'Sécurité' };
/** Trace de l'ancienne reprise des seules fiches XData (avant le 25/12/2026 au soir) : vaut reprise faite. */
export const FICHE_REPRISE_XDATA = {
  XNom: 'Reprise XData 4D',
  XType: 'Sécurité',
};
const LOGO = { XNom: 'Logo', XType: 'Configuration' };

/**
 * Écrit dans la transaction de la reprise les fiches XData de 4D (voir conversion-xdata) : réglages remplacés,
 * logo, post-it, archives et sceaux 4D ajoutés. Renvoie le chemin de l'ancien logo, à effacer après la transaction.
 */
export async function ecrireXData(
  tx: Prisma.TransactionClient,
  plan: Plan,
  cheminLogo: string | null,
): Promise<string | null> {
  for (const r of plan.Reglages) {
    await remplacer(tx, r.Cle, {
      ...(r.XObjet !== undefined && {
        XObjet: r.XObjet as Prisma.InputJsonObject,
      }),
      ...(r.XEntier !== undefined && { XEntier: r.XEntier }),
    });
  }
  const ancienLogo = cheminLogo
    ? await remplacer(tx, LOGO, { XImage: cheminLogo })
    : null;
  for (let i = 0; i < plan.Ajouts.length; i += 500) {
    await tx.xData.createMany({ data: plan.Ajouts.slice(i, i + 500) });
  }
  return ancienLogo;
}

/** Base neuve : aucune donnée de gestion, pas de reprise déjà faite. */
export async function obstaclesBase(
  db: Prisma.TransactionClient | PrismaService,
): Promise<string[]> {
  const [
    reprise,
    membres,
    activites,
    factures,
    devis,
    caisse,
    dons,
    bureau,
    postIt,
    archives,
  ] = await Promise.all([
    db.xData.count({
      where: { OR: [FICHE_REPRISE, FICHE_REPRISE_XDATA] },
    }),
    db.membres.count(),
    db.activites.count(),
    db.factures.count(),
    db.devis.count(),
    db.caisse.count(),
    db.donateurs.count(),
    db.cA.count(),
    db.xData.count({ where: { XType: TYPE_POST_IT } }),
    db.xData.count({
      where: {
        OR: [{ XNom: 'Archivage Suppression' }, { XType: 'Archive 4D' }],
      },
    }),
  ]);
  const obstacles: string[] = [];
  if (reprise) obstacles.push('La reprise des données de 4D a déjà été faite.');
  const saisies = [
    [membres, 'membres'],
    [activites, 'activités'],
    [factures, 'factures'],
    [devis, 'devis'],
    [caisse, 'mouvements de caisse'],
    [dons, 'dons'],
    [bureau, 'mandats du bureau'],
    [postIt, 'post-it'],
    [archives, 'archives'],
  ] as const;
  const deja = saisies.filter(([n]) => n > 0).map(([n, l]) => `${n} ${l}`);
  if (deja.length) {
    obstacles.push(
      `La base n'est pas neuve (${deja.join(', ')}) : la reprise ne se fait que dans une installation neuve.`,
    );
  }
  return obstacles;
}

/** Crée ou remplace une fiche de réglages ; renvoie l'ancienne image (à effacer). */
async function remplacer(
  tx: Prisma.TransactionClient,
  { XNom, XType }: { XNom: string; XType: string },
  valeurs: Pick<
    Prisma.XDataUncheckedCreateInput,
    'XObjet' | 'XEntier' | 'XImage'
  >,
): Promise<string | null> {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`XData/${XType}/${XNom}`}))`;
  const avant = await tx.xData.findFirst({
    where: { XNom, XType },
    select: { XImage: true },
  });
  const { count } = await tx.xData.updateMany({
    where: { XNom, XType },
    data: valeurs,
  });
  if (count === 0) {
    await tx.xData.create({
      data: { PK_UUID: nouvelUuid(), XNom, XType, ...valeurs },
    });
  }
  return avant?.XImage ?? null;
}
