import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { aujourdhui, ecrireDate, lireDate } from '../membres/membres.regles';
import { ParametresService } from '../parametres/parametres.service';
import { tvaApplicable, tvaIncomplete } from '../parametres/tva.regles';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import { ActiviteDto, ListerActivitesDto } from './dto/activites.dto';

const AVEC_PARTICIPATIONS = {
  _count: { select: { allParticipations: true } },
} satisfies Prisma.ActivitesInclude;

type Ligne = Prisma.ActivitesGetPayload<{
  include: typeof AVEC_PARTICIPATIONS;
}>;

/** Dates au format AAAA-MM-JJ. */
export interface Activite {
  PK_UUID: string;
  Code: string;
  Description: string;
  Tarif: number;
  TauxTVA: number;
  /** Motif d'exonération ; vide si le taux s'applique. */
  MotifTVA: string;
  Prestation: boolean;
  /** Cotisation ouvrant droit à reçu fiscal (choix de l'association : aucune contrepartie réelle). */
  CotisationRecu: boolean;
  DateDebut: string | null;
  DateFin: string | null;
  Duree: number;
  NbParticipations: number;
}

/** Catalogue des activités (datées) et des prestations (sans dates). */
@Injectable()
export class ActivitesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
  ) {}

  async lister({ filtre, recherche }: ListerActivitesDto): Promise<Activite[]> {
    const conditions: Prisma.ActivitesWhereInput[] = [];

    if (filtre === 'avenir') {
      const jour = lireDate(aujourdhui())!;
      conditions.push({
        OR: [
          { DateFin: { gte: jour } },
          { DateFin: null, DateDebut: { gte: jour } },
        ],
      });
    }

    if (recherche) {
      conditions.push({
        OR: [
          { Code: { contains: recherche } },
          { Description: { contains: recherche } },
        ],
      });
    }

    const lignes = await this.prisma.activites.findMany({
      where: { AND: conditions },
      include: AVEC_PARTICIPATIONS,
      orderBy: [
        { DateDebut: { sort: 'desc', nulls: 'last' } },
        { Code: 'asc' },
      ],
    });
    return lignes.map(publier);
  }

  async lire(id: string): Promise<Activite> {
    const ligne = await this.prisma.activites.findUnique({
      where: { PK_UUID: id },
      include: AVEC_PARTICIPATIONS,
    });

    if (!ligne) {
      throw new NotFoundException('Activité introuvable');
    }

    return publier(ligne);
  }

  async creer(dto: ActiviteDto): Promise<Activite> {
    const data = { PK_UUID: nouvelUuid(), ...(await this.preparer(dto)) };
    return this.ecrire(() =>
      this.prisma.activites.create({ data, include: AVEC_PARTICIPATIONS }),
    );
  }

  async modifier(id: string, dto: ActiviteDto): Promise<Activite> {
    const data = await this.preparer(dto);
    return this.ecrire(() =>
      this.prisma.activites.update({
        where: { PK_UUID: id },
        data,
        include: AVEC_PARTICIPATIONS,
      }),
    );
  }

  /**
   * Supprime l'activité et ses participations, comme dans 4D.
   * Refusé si leur nombre n'est pas celui que l'utilisateur a confirmé.
   */
  async supprimer(id: string, participationsConfirmees: number): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const lignes = await tx.$queryRaw<unknown[]>`
        SELECT 1 FROM "Activites" WHERE "PK_UUID" = ${id} FOR UPDATE`;

      if (lignes.length === 0) {
        throw new NotFoundException('Activité introuvable');
      }

      const { count } = await tx.participations.deleteMany({
        where: { ActiviteUUID: id },
      });

      // L'exception annule aussi la suppression ci-dessus
      if (count !== participationsConfirmees) {
        throw new ConflictException({
          statusCode: 409,
          message: `Cette activité a ${count} participation(s) : suppression à confirmer`,
          NbParticipations: count,
        });
      }

      await tx.activites.delete({ where: { PK_UUID: id } });
    });
  }

  /** Association exonérée de TVA : taux toujours à 0, comme WIndependantSetTVA dans 4D. */
  private async preparer(dto: ActiviteDto) {
    const reglages = await this.parametres.lireFacturation();
    const tva = tvaApplicable(reglages, {
      TauxTVA: dto.TauxTVA,
      MotifTVA: dto.MotifTVA ?? '',
    });

    if (reglages.ExonerationTVA === 'mixte' && tvaIncomplete(tva)) {
      throw new BadRequestException(
        "Choisir un taux de TVA ou un motif d'exonération",
      );
    }

    return { ...preparer(dto), ...tva };
  }

  /** Le code est unique en base, sans tenir compte de la casse ni des accents. */
  private async ecrire(action: () => Promise<Ligne>): Promise<Activite> {
    try {
      return publier(await action());
    } catch (erreur) {
      if (erreur instanceof Prisma.PrismaClientKnownRequestError) {
        if (erreur.code === 'P2002') {
          throw new ConflictException('Ce code est déjà utilisé');
        }

        if (erreur.code === 'P2025') {
          throw new NotFoundException('Activité introuvable');
        }
      }

      throw erreur;
    }
  }
}

function publier({ _count, ...ligne }: Ligne): Activite {
  return {
    ...ligne,
    Tarif: ligne.Tarif.toNumber(),
    TauxTVA: ligne.TauxTVA.toNumber(),
    DateDebut: ligne.DateDebut && ecrireDate(ligne.DateDebut),
    DateFin: ligne.DateFin && ecrireDate(ligne.DateFin),
    NbParticipations: _count.allParticipations,
  };
}

/** Une prestation n'a pas de dates ; une activité sans aucune date devient une prestation (4D). */
function preparer(dto: ActiviteDto) {
  const DateDebut = dto.Prestation ? null : convertir('début', dto.DateDebut);
  const DateFin = dto.Prestation ? null : convertir('fin', dto.DateFin);

  if (DateDebut && DateFin && DateFin < DateDebut) {
    throw new BadRequestException(
      'La date de fin doit suivre la date de début',
    );
  }

  return {
    Code: dto.Code,
    Description: dto.Description,
    Tarif: dto.Tarif,
    Duree: dto.Duree,
    DateDebut,
    DateFin,
    Prestation: !DateDebut && !DateFin,
    ...(dto.CotisationRecu !== undefined && {
      CotisationRecu: dto.CotisationRecu,
    }),
  };
}

function convertir(nom: string, texte?: string | null): Date | null {
  if (!texte) {
    return null;
  }

  const date = lireDate(texte);

  if (!date) {
    throw new BadRequestException(`La date de ${nom} n'existe pas`);
  }

  return date;
}
