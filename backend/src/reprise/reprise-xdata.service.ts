import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { basename } from 'node:path';
import { Prisma } from '../generated/prisma/client';
import type { FichierRecu } from '../fichiers/fichiers.service';
import { FichiersService } from '../fichiers/fichiers.service';
import { typeImage } from '../fichiers/fichiers.regles';
import { PrismaService } from '../prisma/prisma.service';
import { TYPE_POST_IT } from '../post-it/post-it.regles';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import type { Ligne, Plan } from './conversion-xdata';
import { ExportInvalide, lireExport, planifier } from './conversion-xdata';

/** Trace de la reprise : une seule par installation. */
export const FICHE_REPRISE = { XNom: 'Reprise XData 4D', XType: 'Sécurité' };
const LOGO = { XNom: 'Logo', XType: 'Configuration' };

export interface RapportReprise {
  /** Date de l'export 4D. */
  Export: string;
  Repris: Ligne[];
  Ignores: Ligne[];
  Avertissements: string[];
  /** Ce qui empêche la reprise (base déjà utilisée, logo manquant…) ; vide : possible. */
  Obstacles: string[];
}

/**
 * Reprise des fiches XData de 4D dans une base neuve (décision du 25/12/2026) : réglages remplacés,
 * post-it, archives et sceaux 4D ajoutés, en une transaction. Fichiers reçus : xdata.json et les images
 * du dossier export-xdata (seule celle du logo sert).
 */
@Injectable()
export class RepriseXDataService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fichiers: FichiersService,
  ) {}

  /** Aperçu : rien n'est enregistré. */
  async analyser(recus: FichierRecu[] = []): Promise<RapportReprise> {
    const { plan, export4D, logo } = this.preparer(recus);
    return this.rapport(
      plan,
      export4D,
      logo,
      await this.obstacles(this.prisma),
    );
  }

  async reprendre(
    recus: FichierRecu[] = [],
    par: string,
  ): Promise<RapportReprise> {
    const { plan, export4D, logo } = this.preparer(recus);
    const avant = this.rapport(
      plan,
      export4D,
      logo,
      await this.obstacles(this.prisma),
    );
    if (avant.Obstacles.length) {
      throw new ConflictException(avant.Obstacles.join(' '));
    }

    // Fichier du logo écrit avant la base, effacé si la transaction échoue
    const cheminLogo = logo
      ? await this.fichiers.enregistrer('images', logo)
      : null;
    let ancienLogo: string | null = null;

    try {
      await this.prisma.$transaction(
        async (tx) => {
          await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('Reprise XData 4D'))`;
          const obstacles = await this.obstacles(tx);
          if (obstacles.length) {
            throw new ConflictException(obstacles.join(' '));
          }

          for (const r of plan.Reglages) {
            await this.remplacer(tx, r.Cle, {
              ...(r.XObjet !== undefined && {
                XObjet: r.XObjet as Prisma.InputJsonObject,
              }),
              ...(r.XEntier !== undefined && { XEntier: r.XEntier }),
            });
          }
          if (cheminLogo) {
            ancienLogo = await this.remplacer(tx, LOGO, { XImage: cheminLogo });
          }
          for (let i = 0; i < plan.Ajouts.length; i += 500) {
            await tx.xData.createMany({ data: plan.Ajouts.slice(i, i + 500) });
          }

          await tx.xData.create({
            data: {
              PK_UUID: nouvelUuid(),
              ...FICHE_REPRISE,
              XDate: new Date(
                new Date().toISOString().slice(0, 10) + 'T00:00:00Z',
              ),
              XAlpha: par,
              XObjet: {
                Export: export4D,
                Repris: plan.Repris,
                Ignores: plan.Ignores,
                Avertissements: plan.Avertissements,
              } as unknown as Prisma.InputJsonObject,
            },
          });
        },
        { timeout: 120_000 },
      );
    } catch (erreur) {
      await this.fichiers.supprimer([cheminLogo]);
      throw erreur;
    }

    await this.fichiers.supprimer([ancienLogo]);
    return avant;
  }

  /** Lit xdata.json et l'image du logo parmi les fichiers reçus. */
  private preparer(recus: FichierRecu[]) {
    const json = recus.find((f) => basename(f.originalname) === 'xdata.json');
    if (!json) {
      throw new BadRequestException(
        'Choisissez le dossier « export-xdata » : le fichier xdata.json est introuvable',
      );
    }
    let plan: Plan;
    let export4D: string;
    try {
      const exp = lireExport(json.buffer.toString('utf8'));
      export4D = exp.Le;
      plan = planifier(exp);
    } catch (erreur) {
      if (erreur instanceof ExportInvalide) {
        throw new BadRequestException(erreur.message);
      }
      throw erreur;
    }
    const nomLogo = plan.Logo ? basename(plan.Logo) : null;
    const image = nomLogo
      ? recus.find((f) => basename(f.originalname) === nomLogo)
      : undefined;
    const logo =
      image &&
      ['image/png', 'image/jpeg'].includes(typeImage(image.buffer) ?? '')
        ? image.buffer
        : null;
    return { plan, export4D, logo };
  }

  private rapport(
    plan: Plan,
    Export: string,
    logo: Buffer | null,
    obstacles: string[],
  ): RapportReprise {
    const Obstacles = [...obstacles];
    if (plan.Logo && !logo) {
      Obstacles.push(
        `L'image du logo (${basename(plan.Logo)}) manque : choisissez tout le dossier « export-xdata ».`,
      );
    }
    return {
      Export,
      Repris: plan.Repris,
      Ignores: plan.Ignores,
      Avertissements: plan.Avertissements,
      Obstacles,
    };
  }

  /** Base neuve : aucune donnée de gestion, pas de reprise déjà faite. */
  private async obstacles(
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
      db.xData.count({ where: FICHE_REPRISE }),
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
    if (reprise)
      obstacles.push('La reprise des fiches XData de 4D a déjà été faite.');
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
  private async remplacer(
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
}
