import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { aujourdhui, ecrireDate, lireDate } from '../membres/membres.regles';
import { ParametresService } from '../parametres/parametres.service';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import { RenommerImputationDto } from './dto/caisse.dto';

/** Fiches XData des renommages ; `XAlpha` = nouveau code, `XEntier` = nombre de mouvements. */
const TRACE = { XNom: 'Renommage imputation', XType: 'Caisse' };

export interface CodeUtilise {
  Code: string;
  Mouvements: number;
  Reglements: number;
}

export interface Renommage {
  PK_UUID: string;
  /** Format AAAA-MM-JJ. */
  Date: string | null;
  /** Initiales de l'utilisateur. */
  Par: string;
  /** Codes remplacés, variantes de casse et d'accents comprises. */
  Anciens: string[];
  Nouveau: string;
  Mouvements: number;
}

export interface Imputations {
  Codes: CodeUtilise[];
  Renommages: Renommage[];
}

/** Total TTC d'un code pendant une saison de gestion. */
export interface TotalSaison {
  /** Année où commence la saison. */
  Annee: number;
  /** Vide : mouvements sans imputation. */
  Code: string;
  Recettes: number;
  Depenses: number;
}

export interface TotauxCaisse {
  /** Mois du début de saison, de 1 à 12. */
  DebutSaison: number;
  Totaux: TotalSaison[];
}

type LigneRenommee = { PK_UUID: string; Ancien: string };

/** Codes d'imputation : liste, renommage et fusion (Imputation_renommer), totaux du graphique. */
@Injectable()
export class ImputationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
  ) {}

  /** Majuscules et accents distingués ici, pour rendre visibles les variantes d'un même code. */
  async lister(): Promise<Imputations> {
    const [Codes, traces] = await Promise.all([
      this.prisma.$queryRaw<CodeUtilise[]>`
        SELECT "Code", sum("C")::int AS "Mouvements", sum("R")::int AS "Reglements"
        FROM (
          SELECT "CodeImputation" COLLATE "C" AS "Code", 1 AS "C", 0 AS "R" FROM "Caisse"
          UNION ALL
          SELECT "CodeImputation" COLLATE "C", 0, 1 FROM "Reglements"
        ) t
        WHERE "Code" <> ''
        GROUP BY "Code"
        ORDER BY "Code" COLLATE "fr_ci_ai", "Code"`,
      this.prisma.xData.findMany({
        where: TRACE,
        orderBy: [{ XDate: 'desc' }, { XHeure: 'desc' }, { PK_UUID: 'asc' }],
      }),
    ]);
    return {
      Codes,
      Renommages: traces.map((t) => {
        const { Par, Anciens } = t.XObjet as { Par: string; Anciens: string[] };
        return {
          PK_UUID: t.PK_UUID,
          Date: t.XDate && ecrireDate(t.XDate),
          Par,
          Anciens,
          Nouveau: t.XAlpha,
          Mouvements: t.XEntier,
        };
      }),
    };
  }

  /**
   * Remplace un code partout, mouvements vérifiés compris : l'imputation est hors du sceau.
   * Les variantes de casse et d'accents des deux codes deviennent toutes `Nouveau`.
   */
  async renommer(
    { Ancien, Nouveau, Fusion }: RenommerImputationDto,
    par: string,
  ): Promise<void> {
    /** Colonnes en `fr_ci_ai` : l'égalité ignore la casse et les accents. */
    const concerne = (table: 'Caisse' | 'Reglements') => {
      const code = Prisma.raw(`"${table}"."CodeImputation"`);
      return Prisma.sql`(${code} = ${Ancien} OR ${code} = ${Nouveau})
        AND ${code} COLLATE "C" <> ${Nouveau}`;
    };

    await this.prisma.$transaction(
      async (tx) => {
        const [etat] = await tx.$queryRaw<
          { ancien: boolean; nouveau: boolean; variante: boolean }[]
        >`
          WITH codes AS (
            SELECT "CodeImputation" AS code FROM "Caisse"
            UNION ALL SELECT "CodeImputation" FROM "Reglements"
          )
          SELECT EXISTS (SELECT 1 FROM codes WHERE code = ${Ancien}) AS ancien,
            EXISTS (SELECT 1 FROM codes WHERE code = ${Nouveau}) AS nouveau,
            ${Ancien}::text COLLATE "fr_ci_ai" = ${Nouveau}::text AS variante`;

        if (!etat.ancien) {
          throw new NotFoundException(
            "Ce code d'imputation n'est plus utilisé",
          );
        }

        // Une fusion ne se défait pas : elle doit avoir été annoncée à l'utilisateur
        if (etat.nouveau && !etat.variante && !Fusion) {
          throw new ConflictException(
            `Le code « ${Nouveau} » existe déjà : confirmer la fusion des deux codes`,
          );
        }

        // Même ordre que les règlements (factures, puis caisse) : pas de blocage croisé
        await tx.$queryRaw`
          SELECT 1 FROM "Factures" WHERE "PK_UUID" IN (
            SELECT "FactureUUID" FROM "Reglements" WHERE ${concerne('Reglements')}
            UNION SELECT "ReglementUUID" FROM "Caisse" WHERE ${concerne('Caisse')}
            UNION SELECT r."FactureUUID" FROM "Caisse"
              JOIN "Reglements" r ON r."PK_UUID" = "Caisse"."ReglementUUID"
              WHERE ${concerne('Caisse')}
          ) ORDER BY "PK_UUID" FOR UPDATE`;
        await tx.$queryRaw`
          SELECT 1 FROM "Caisse" WHERE ${concerne('Caisse')}
          ORDER BY "PK_UUID" FOR UPDATE`;
        const mouvements = await tx.$queryRaw<LigneRenommee[]>`
          UPDATE "Caisse" SET "CodeImputation" = ${Nouveau}
          WHERE ${concerne('Caisse')}
          RETURNING "PK_UUID", old."CodeImputation" AS "Ancien"`;
        const reglements = await tx.$queryRaw<LigneRenommee[]>`
          UPDATE "Reglements" SET "CodeImputation" = ${Nouveau}
          WHERE ${concerne('Reglements')}
          RETURNING "PK_UUID", old."CodeImputation" AS "Ancien"`;
        const lignes = [...mouvements, ...reglements];

        if (lignes.length === 0) {
          throw new BadRequestException(
            "Le nouveau code est identique à l'ancien",
          );
        }

        const d = new Date();
        await tx.xData.create({
          data: {
            PK_UUID: nouvelUuid(),
            ...TRACE,
            XAlpha: Nouveau,
            XEntier: mouvements.length,
            XDate: lireDate(aujourdhui()),
            XHeure: d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds(),
            // Ancien code de chaque ligne : seul moyen de revenir sur une fusion
            XObjet: {
              Par: par,
              Anciens: [...new Set(lignes.map((l) => l.Ancien))].sort((a, b) =>
                a.localeCompare(b, 'fr'),
              ),
              Caisse: mouvements.map((l) => [l.PK_UUID, l.Ancien]),
              Reglements: reglements.map((l) => [l.PK_UUID, l.Ancien]),
            },
          },
        });
      },
      { maxWait: 10_000, timeout: 60_000 },
    );
  }

  /** Mouvements sans date exclus : ils n'appartiennent à aucune saison. */
  async totaux(): Promise<TotauxCaisse> {
    const { DebutSaison } = await this.parametres.lireOptions();
    // Même règle que `anneeSaison`
    const Totaux = await this.prisma.$queryRaw<TotalSaison[]>`
      SELECT extract(year FROM "DateEmission")::int
          - (extract(month FROM "DateEmission") < ${DebutSaison}::int)::int AS "Annee",
        min("CodeImputation" COLLATE "C") AS "Code",
        COALESCE(sum("MontantTTC") FILTER (WHERE "Recette"), 0)::float8 AS "Recettes",
        COALESCE(sum("MontantTTC") FILTER (WHERE NOT "Recette"), 0)::float8 AS "Depenses"
      FROM "Caisse"
      WHERE "DateEmission" IS NOT NULL
      GROUP BY 1, "CodeImputation"
      ORDER BY 1, "CodeImputation"`;
    return { DebutSaison, Totaux };
  }
}
