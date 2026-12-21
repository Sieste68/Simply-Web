import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import {
  aujourdhui,
  ecrireDate,
  lireDate,
  nomComplet,
} from '../membres/membres.regles';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import {
  AjouterParticipationDto,
  CandidatsDto,
  ModifierParticipationDto,
} from './dto/participations.dto';

const NOM = { Nom: true, Prenom: true, Entreprise: true } as const;

/** Une ligne de la feuille de présence d'une activité. */
export interface Participant {
  PK_UUID: string;
  MembreUUID: string;
  NomComplet: string;
  Present: boolean;
  Detail: string;
  DatePresta: string | null;
}

/** Membre qui peut être inscrit à une activité. */
export interface Candidat {
  PK_UUID: string;
  NomComplet: string;
  Entreprise: boolean;
  Actif: boolean;
  EstUnProspect: boolean;
  DateSortie: string | null;
}

/** Une ligne de l'onglet Activités de la fiche membre. */
export interface ParticipationMembre {
  PK_UUID: string;
  ActiviteUUID: string;
  Code: string;
  Description: string;
  Detail: string;
  Prestation: boolean;
  DatePresta: string | null;
  DateDebut: string | null;
  DateFin: string | null;
  Duree: number;
  Present: boolean;
}

const date = (valeur: Date | null) => valeur && ecrireDate(valeur);

/**
 * Inscription des membres aux activités et suivi des présences.
 * Un membre n'est inscrit qu'une fois à une activité datée ; une prestation peut être répétée.
 */
@Injectable()
export class ParticipationsService {
  constructor(private readonly prisma: PrismaService) {}

  // ----- Vue de l'activité -----

  async participants(idActivite: string): Promise<Participant[]> {
    await this.exigerActivite(this.prisma, idActivite);
    const lignes = await this.prisma.participations.findMany({
      where: { ActiviteUUID: idActivite, oneMembre: { DateSuppression: null } },
      include: { oneMembre: { select: NOM } },
    });
    return lignes
      .map((p) => ({
        PK_UUID: p.PK_UUID,
        MembreUUID: p.MembreUUID!,
        NomComplet: nomComplet(p.oneMembre!),
        Present: p.Present,
        Detail: p.Detail ?? '',
        DatePresta: date(p.DatePresta),
      }))
      .sort((a, b) => a.NomComplet.localeCompare(b.NomComplet, 'fr'));
  }

  /** Membres non encore inscrits, comme la liste de gauche de l'écran Attribution de 4D. */
  async candidats(
    idActivite: string,
    { recherche, sansEntreprises }: CandidatsDto,
  ): Promise<Candidat[]> {
    await this.exigerActivite(this.prisma, idActivite);
    const conditions: Prisma.MembresWhereInput[] = [
      { DateSuppression: null },
      { allParticipations: { none: { ActiviteUUID: idActivite } } },
    ];

    if (sansEntreprises === 'true') {
      conditions.push({ Entreprise: '' });
    }

    if (recherche) {
      conditions.push({
        OR: [
          { Nom: { contains: recherche } },
          { Prenom: { contains: recherche } },
          { Entreprise: { contains: recherche } },
        ],
      });
    }

    const membres = await this.prisma.membres.findMany({
      where: { AND: conditions },
      select: {
        PK_UUID: true,
        ...NOM,
        Actif: true,
        EstUnProspect: true,
        DateSortie: true,
      },
    });
    return membres
      .map((m) => ({
        PK_UUID: m.PK_UUID,
        NomComplet: nomComplet(m),
        Entreprise: m.Entreprise !== '',
        Actif: m.Actif,
        EstUnProspect: m.EstUnProspect,
        DateSortie: date(m.DateSortie),
      }))
      .sort((a, b) => a.NomComplet.localeCompare(b.NomComplet, 'fr'));
  }

  /** Inscrit les membres ; ceux déjà inscrits sont ignorés. Renvoie le nombre d'inscriptions. */
  async inscrire(idActivite: string, membres: string[]): Promise<number> {
    const ids = [...new Set(membres)];

    return this.prisma.$transaction(async (tx) => {
      await this.exigerActivite(tx, idActivite, true);
      const trouves = await tx.membres.count({
        where: { PK_UUID: { in: ids }, DateSuppression: null },
      });

      if (trouves !== ids.length) {
        throw new BadRequestException('Membre introuvable');
      }

      const deja = await tx.participations.findMany({
        where: { ActiviteUUID: idActivite, MembreUUID: { in: ids } },
        select: { MembreUUID: true },
      });
      const inscrits = new Set(deja.map((p) => p.MembreUUID));
      const { count } = await tx.participations.createMany({
        data: ids
          .filter((id) => !inscrits.has(id))
          .map((MembreUUID) => ({
            PK_UUID: nouvelUuid(),
            MembreUUID,
            ActiviteUUID: idActivite,
          })),
      });
      return count;
    });
  }

  async retirer(idActivite: string, participations: string[]): Promise<void> {
    await this.exigerActivite(this.prisma, idActivite);
    await this.prisma.participations.deleteMany({
      where: { ActiviteUUID: idActivite, PK_UUID: { in: participations } },
    });
  }

  async marquerPresence(
    idActivite: string,
    participations: string[],
    Present: boolean,
  ): Promise<void> {
    await this.exigerActivite(this.prisma, idActivite);
    await this.prisma.participations.updateMany({
      where: { ActiviteUUID: idActivite, PK_UUID: { in: participations } },
      data: { Present },
    });
  }

  // ----- Vue du membre -----

  /** Participations du membre, et ses absences aux activités déjà commencées (comme 4D). */
  async duMembre(
    idMembre: string,
  ): Promise<{ Participations: ParticipationMembre[]; NbAbsences: number }> {
    await this.exigerMembre(this.prisma, idMembre);
    const lignes = await this.prisma.participations.findMany({
      where: { MembreUUID: idMembre },
      include: { oneActivite: true },
    });
    const jour = aujourdhui();
    const Participations = lignes
      .filter((p) => p.oneActivite)
      .map(({ oneActivite: a, ...p }) => ({
        PK_UUID: p.PK_UUID,
        ActiviteUUID: a!.PK_UUID,
        Code: a!.Code,
        Description: a!.Description,
        Detail: p.Detail ?? '',
        Prestation: a!.Prestation,
        DatePresta: date(p.DatePresta),
        DateDebut: date(a!.DateDebut),
        DateFin: date(a!.DateFin),
        Duree: a!.Duree,
        Present: p.Present,
      }))
      .sort((a, b) =>
        (b.DatePresta ?? b.DateDebut ?? '').localeCompare(
          a.DatePresta ?? a.DateDebut ?? '',
        ),
      );
    const NbAbsences = Participations.filter(
      (p) => !p.Present && p.DateDebut !== null && p.DateDebut <= jour,
    ).length;
    return { Participations, NbAbsences };
  }

  async ajouter(idMembre: string, dto: AjouterParticipationDto): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await this.exigerMembre(tx, idMembre);
      const activite = await this.exigerActivite(tx, dto.ActiviteUUID, true);

      if (!activite.Prestation) {
        const deja = await tx.participations.count({
          where: { ActiviteUUID: activite.PK_UUID, MembreUUID: idMembre },
        });

        if (deja > 0) {
          throw new ConflictException(
            'Ce membre est déjà inscrit à cette activité',
          );
        }
      }

      await tx.participations.create({
        data: {
          PK_UUID: nouvelUuid(),
          MembreUUID: idMembre,
          ActiviteUUID: activite.PK_UUID,
          Present: dto.Present ?? false,
          Detail: dto.Detail ?? '',
          DatePresta:
            dto.DatePresta === undefined
              ? activite.DateDebut
              : convertir(dto.DatePresta),
        },
      });
    });
  }

  async modifier(
    idMembre: string,
    idParticipation: string,
    dto: ModifierParticipationDto,
  ): Promise<void> {
    const { count } = await this.prisma.participations.updateMany({
      where: {
        PK_UUID: idParticipation,
        MembreUUID: idMembre,
        oneMembre: { DateSuppression: null },
      },
      data: {
        Present: dto.Present,
        Detail: dto.Detail,
        DatePresta:
          dto.DatePresta === undefined ? undefined : convertir(dto.DatePresta),
      },
    });

    if (count === 0) {
      throw new NotFoundException('Participation introuvable');
    }
  }

  async supprimer(idMembre: string, idParticipation: string): Promise<void> {
    const { count } = await this.prisma.participations.deleteMany({
      where: { PK_UUID: idParticipation, MembreUUID: idMembre },
    });

    if (count === 0) {
      throw new NotFoundException('Participation introuvable');
    }
  }

  // ----- Contrôles -----

  /** `verrou` : bloque l'activité jusqu'à la fin de la transaction (inscriptions simultanées). */
  private async exigerActivite(
    tx: Prisma.TransactionClient,
    id: string,
    verrou = false,
  ) {
    if (verrou) {
      await tx.$queryRaw`SELECT 1 FROM "Activites" WHERE "PK_UUID" = ${id} FOR UPDATE`;
    }

    const activite = await tx.activites.findUnique({ where: { PK_UUID: id } });

    if (!activite) {
      throw new NotFoundException('Activité introuvable');
    }

    return activite;
  }

  private async exigerMembre(
    tx: Prisma.TransactionClient,
    id: string,
  ): Promise<void> {
    const membre = await tx.membres.findFirst({
      where: { PK_UUID: id, DateSuppression: null },
      select: { PK_UUID: true },
    });

    if (!membre) {
      throw new NotFoundException('Membre introuvable');
    }
  }
}

function convertir(texte: string | null): Date | null {
  if (texte === null) {
    return null;
  }

  const valeur = lireDate(texte);

  if (!valeur) {
    throw new BadRequestException("La date de la prestation n'existe pas");
  }

  return valeur;
}
