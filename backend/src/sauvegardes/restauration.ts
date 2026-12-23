import type { KeyObject } from 'node:crypto';
import { mkdir, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, normalize, resolve, sep } from 'node:path';
import { Prisma } from '../generated/prisma/client';
import type { PrismaClient } from '../generated/prisma/client';
import { nomAuto } from './conservation';
import type { Manifeste } from './export';
import {
  ENTREE_CLE,
  ENTREE_MANIFESTE,
  migrationsAppliquees,
  nomSql,
  TABLES_SESSIONS,
  tablesDonnees,
} from './export';
import type { EnTete } from './format';
import { lireSauvegarde, SauvegardeIllisible } from './format';

/** Refus expliqué à l'utilisateur ; rien n'a été modifié. */
export class RestaurationImpossible extends Error {}

export interface Lecture {
  enTete: EnTete;
  manifeste: Manifeste;
  /** CLE_CHIFFREMENT de l'installation sauvegardée. */
  cle: string;
}

const MOTIF_BASE = /^base\/([^/]+)\/\d{6}\.json$/;

/** Chemin d'un fichier sauvegardé, refusé s'il sortait du dossier (`..`, chemin absolu). */
function cheminSur(dossier: string, relatif: string): string {
  const propre = normalize(relatif);

  if (isAbsolute(propre) || propre.split(sep).includes('..')) {
    throw new SauvegardeIllisible(`Chemin de fichier refusé : ${relatif}`);
  }

  return join(dossier, propre);
}

/**
 * Première lecture, complète, sans rien modifier : le fichier est-il entier et intact (étiquette de chiffrement),
 * et contient-il ce qu'annonce son manifeste ?
 */
export async function verifierSauvegarde(
  fichier: string,
  privee: KeyObject,
): Promise<Lecture> {
  let manifeste: Manifeste | null = null;
  let cle: string | null = null;
  const lignes: Record<string, number> = {};
  let fichiers = 0;

  const enTete = await lireSauvegarde(fichier, privee, (nom, donnees) => {
    const base = MOTIF_BASE.exec(nom);

    if (base) {
      lignes[base[1]] =
        (lignes[base[1]] ?? 0) +
        (JSON.parse(donnees.toString()) as unknown[]).length;
    } else if (nom.startsWith('fichiers/')) {
      cheminSur('/', nom.slice('fichiers/'.length));
      fichiers++;
    } else if (nom === ENTREE_CLE) {
      cle = donnees.toString();
    } else if (nom === ENTREE_MANIFESTE) {
      manifeste = JSON.parse(donnees.toString()) as Manifeste;
    }
  });

  const m = manifeste as Manifeste | null;

  if (!m || m.Format !== 1 || cle === null) {
    throw new SauvegardeIllisible(
      'Sauvegarde incomplète (manifeste ou clé absents)',
    );
  }

  for (const [table, n] of Object.entries(m.Tables)) {
    if ((lignes[table] ?? 0) !== n) {
      throw new SauvegardeIllisible(
        `Sauvegarde incohérente : ${table} annonce ${n} lignes, ${lignes[table] ?? 0} trouvées`,
      );
    }
  }

  if (fichiers !== m.Fichiers) {
    throw new SauvegardeIllisible(
      `Sauvegarde incohérente : ${m.Fichiers} fichiers annoncés, ${fichiers} trouvés`,
    );
  }

  return { enTete, manifeste: m, cle };
}

/** Migrations et nombre de lignes de la base de destination (null : base sans tables, migrations à appliquer). */
export async function etatBase(
  prisma: PrismaClient,
): Promise<{ migrations: string[] | null; lignes: number; tables: string[] }> {
  const [{ existe }] = await prisma.$queryRaw<{ existe: boolean }[]>`
    SELECT to_regclass('"_prisma_migrations"') IS NOT NULL AS existe`;
  if (!existe) return { migrations: null, lignes: 0, tables: [] };
  const tables = await tablesDonnees(prisma);
  let lignes = 0;

  for (const t of tables) {
    const [{ n }] = await prisma.$queryRawUnsafe<{ n: number }[]>(
      `SELECT count(*)::int AS n FROM ${nomSql(t)}`,
    );
    lignes += n;
  }

  return { migrations: await migrationsAppliquees(prisma), lignes, tables };
}

/** Pourquoi la base ne peut pas recevoir cette sauvegarde ; null si elle le peut. */
export function incompatibilite(
  base: { migrations: string[] | null; tables: string[] },
  manifeste: Manifeste,
): string | null {
  if (!base.migrations) {
    return 'La base de destination est vide de toute table : lancez d’abord « npx prisma migrate deploy » dans backend.';
  }

  const ici = base.migrations;
  const la = manifeste.Migrations;
  const absentesIci = la.filter((m) => !ici.includes(m));
  const enPlusIci = ici.filter((m) => !la.includes(m));

  if (absentesIci.length) {
    return (
      'La sauvegarde vient d’une version plus récente de Simply Asso Web : mettez d’abord le logiciel à jour ' +
      `(migrations absentes ici : ${absentesIci.join(', ')}).`
    );
  }

  if (enPlusIci.length) {
    return (
      'La sauvegarde vient d’une version plus ancienne de Simply Asso Web ; sa restauration dans cette version ' +
      `n’est pas encore prévue (migrations en plus ici : ${enPlusIci.join(', ')}).`
    );
  }

  const tables = Object.keys(manifeste.Tables).sort();

  if (tables.join('|') !== [...base.tables].sort().join('|')) {
    return 'Les tables de la sauvegarde ne sont pas celles de la base de destination.';
  }

  return null;
}

/**
 * Restaure base et fichiers. Tout ou rien pour la base (une transaction ; validée seulement après le contrôle
 * de l'étiquette de chiffrement). Les fichiers sont écrits à côté, puis l'ancien dossier est **mis de côté**
 * (`…avant-restauration-…`), jamais effacé.
 */
export async function restaurer(options: {
  fichier: string;
  privee: KeyObject;
  prisma: PrismaClient;
  lecture: Lecture;
  dossierFichiers: string;
  remplacer: boolean;
  /** Lignes et fichiers déjà écrits, sur le total annoncé par le manifeste. */
  surAvancement?: (fait: number, total: number) => void;
}): Promise<{
  lignes: number;
  fichiers: number;
  ancienDossier: string | null;
}> {
  const { prisma, lecture } = options;
  const base = await etatBase(prisma);
  const refus = incompatibilite(base, lecture.manifeste);
  if (refus) throw new RestaurationImpossible(refus);

  if (base.lignes && !options.remplacer) {
    throw new RestaurationImpossible(
      `La base de destination contient déjà des données (${base.lignes} lignes) : elle ne sera remplacée qu’avec --remplacer.`,
    );
  }

  const repere = nomAuto(new Date()).slice(5, -'.sauvegarde'.length);
  const dossier = resolve(options.dossierFichiers);
  const nouveau = `${dossier}.restauration-${repere}`;
  await mkdir(nouveau, { recursive: true, mode: 0o700 });
  let lignes = 0;
  let fichiers = 0;
  const total =
    Object.values(lecture.manifeste.Tables).reduce((a, b) => a + b, 0) +
    lecture.manifeste.Fichiers;
  const avancer = () => options.surAvancement?.(lignes + fichiers, total);

  try {
    await prisma.$transaction(
      async (tx) => {
        await tx.$executeRawUnsafe(
          `TRUNCATE ${[...base.tables, ...TABLES_SESSIONS].map(nomSql).join(', ')}`,
        );
        await lireSauvegarde(
          options.fichier,
          options.privee,
          async (nom, donnees) => {
            const entree = MOTIF_BASE.exec(nom);

            if (entree) {
              const table = nomSql(entree[1]);
              lignes += await tx.$executeRawUnsafe(
                `INSERT INTO ${table} SELECT * FROM json_populate_recordset(NULL::${table}, $1::json)`,
                donnees.toString(),
              );
            } else if (nom.startsWith('fichiers/')) {
              const chemin = cheminSur(nouveau, nom.slice('fichiers/'.length));
              await mkdir(dirname(chemin), { recursive: true, mode: 0o700 });
              await writeFile(chemin, donnees, { mode: 0o600 });
              fichiers++;
            }

            avancer();
          },
        );

        const attendu = Object.values(lecture.manifeste.Tables).reduce(
          (a, b) => a + b,
          0,
        );

        if (lignes !== attendu) {
          throw new SauvegardeIllisible(
            `${lignes} lignes restaurées, ${attendu} attendues`,
          );
        }
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        maxWait: 30_000,
        timeout: 60 * 60_000,
      },
    );
  } catch (erreur) {
    await rm(nouveau, { recursive: true, force: true });
    throw erreur;
  }

  let ancienDossier: string | null = null;

  try {
    await readdir(dossier);
    ancienDossier = `${dossier}.avant-restauration-${repere}`;
    await rename(dossier, ancienDossier);
  } catch (erreur) {
    if ((erreur as NodeJS.ErrnoException).code !== 'ENOENT') throw erreur;
  }

  await rename(nouveau, dossier);
  return { lignes, fichiers, ancienDossier };
}
