import { lstat, readdir, readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { Prisma } from '../generated/prisma/client';
import type { PrismaService } from '../prisma/prisma.service';
import type { EcritureSauvegarde } from './format';

/** Tables propres aux connexions (et verrous des fiches) : jamais sauvegardées, vidées à la restauration. */
export const TABLES_SESSIONS = [
  'XSessions',
  'XTentatives',
  'XCodes',
  'XVerrous',
];
/** Table des migrations de Prisma : comparée, jamais recopiée. */
export const TABLE_MIGRATIONS = '_prisma_migrations';
/** Lignes par entrée `base/<Table>/NNNNNN.json`. */
export const LOT = 2000;

/** Dernière entrée d'une sauvegarde : ce qu'elle contient, relu avant toute restauration. */
export interface Manifeste {
  Application: 'Simply Asso Web';
  Format: 1;
  Date: string;
  /** Migrations appliquées à la base sauvegardée (noms, dans l'ordre). */
  Migrations: string[];
  /** Nombre de lignes de chaque table. */
  Tables: Record<string, number>;
  Fichiers: number;
}

export const ENTREE_CLE = 'cle-chiffrement';
export const ENTREE_MANIFESTE = 'manifeste.json';

export const nomSql = (nom: string) => `"${nom.replace(/"/g, '""')}"`;

/** Tables de la base, hors sessions et migrations. */
export async function tablesDonnees(
  db: Pick<PrismaService, '$queryRaw'>,
): Promise<string[]> {
  const lignes = await db.$queryRaw<{ nom: string }[]>`
    SELECT table_name::text AS nom FROM information_schema.tables
    WHERE table_schema = current_schema() AND table_type = 'BASE TABLE'
    ORDER BY table_name COLLATE "C"`;
  return lignes
    .map((l) => l.nom)
    .filter((n) => n !== TABLE_MIGRATIONS && !TABLES_SESSIONS.includes(n));
}

export async function migrationsAppliquees(
  db: Pick<PrismaService, '$queryRaw'>,
): Promise<string[]> {
  const lignes = await db.$queryRaw<{ nom: string }[]>`
    SELECT migration_name AS nom FROM "_prisma_migrations"
    WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL
    ORDER BY migration_name COLLATE "C"`;
  return lignes.map((l) => l.nom);
}

/**
 * Recopie toute la base dans la sauvegarde, en une seule lecture cohérente (REPEATABLE READ) :
 * une saisie faite pendant la sauvegarde n'y est pas, ou y est entière. PostgreSQL convertit lui-même
 * chaque ligne en JSON (dates, montants, bytea…), et la restauration lui rend la conversion inverse.
 */
export async function exporterBase(
  prisma: PrismaService,
  ecriture: EcritureSauvegarde,
): Promise<Pick<Manifeste, 'Migrations' | 'Tables'>> {
  return prisma.$transaction(
    async (tx) => {
      await tx.$executeRawUnsafe('SET TRANSACTION READ ONLY');
      const Migrations = await migrationsAppliquees(tx);
      const Tables: Record<string, number> = {};

      for (const table of await tablesDonnees(tx)) {
        Tables[table] = 0;

        for (let lot = 1; ; lot++) {
          const [{ json, n }] = await tx.$queryRawUnsafe<
            { json: string | null; n: number }[]
          >(
            `SELECT json_agg(t)::text AS json, count(*)::int AS n FROM
              (SELECT * FROM ${nomSql(table)} ORDER BY ctid LIMIT ${LOT} OFFSET ${(lot - 1) * LOT}) t`,
          );
          if (!n) break;
          Tables[table] += n;
          await ecriture.ajouter(
            `base/${table}/${String(lot).padStart(6, '0')}.json`,
            Buffer.from(json ?? '[]'),
          );
          if (n < LOT) break;
        }
      }

      return { Migrations, Tables };
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead,
      maxWait: 30_000,
      timeout: 60 * 60_000,
    },
  );
}

/** Recopie les fichiers (photos, PDF, pièces jointes) ; liens symboliques ignorés. */
export async function exporterFichiers(
  dossier: string,
  ecriture: EcritureSauvegarde,
): Promise<number> {
  let nombre = 0;

  const parcourir = async (chemin: string): Promise<void> => {
    let noms: string[];

    try {
      noms = await readdir(chemin);
    } catch (erreur) {
      if ((erreur as NodeJS.ErrnoException).code === 'ENOENT') return;
      throw erreur;
    }

    for (const nom of noms.sort()) {
      const complet = join(chemin, nom);
      const info = await lstat(complet);

      if (info.isDirectory()) {
        await parcourir(complet);
      } else if (info.isFile()) {
        await ecriture.ajouter(
          `fichiers/${relative(dossier, complet).split(sep).join('/')}`,
          await readFile(complet),
        );
        nombre++;
      }
    }
  };

  await parcourir(dossier);
  return nombre;
}
