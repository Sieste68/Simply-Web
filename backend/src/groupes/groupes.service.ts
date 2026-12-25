import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { nomComplet } from '../membres/membres.regles';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';

export interface Groupe {
  PK_UUID: string;
  Nom: string;
  /** Membres non supprimés. */
  NbMembres: number;
}

export interface MembreGroupe {
  PK_UUID: string;
  NomComplet: string;
  Entreprise: string;
}

const MEMBRE_PRESENT = {
  DateSuppression: null,
} satisfies Prisma.MembresWhereInput;

/**
 * Groupes de membres (tables Groupes et Associations de 4D ; Groupe_associationEnMasse, Groupe_suppressionEnMasse,
 * Association_dupliqueGroupe). Un membre est une fois au plus dans un groupe ; le supprimer le retire de ses groupes.
 */
@Injectable()
export class GroupesService {
  constructor(private readonly prisma: PrismaService) {}

  async lister(): Promise<Groupe[]> {
    const groupes = await this.prisma.groupes.findMany({
      select: {
        PK_UUID: true,
        Nom: true,
        _count: {
          select: { allGroupes: { where: { oneMembre: MEMBRE_PRESENT } } },
        },
      },
      orderBy: { Nom: 'asc' },
    });
    return groupes.map((g) => ({
      PK_UUID: g.PK_UUID,
      Nom: g.Nom,
      NbMembres: g._count.allGroupes,
    }));
  }

  async creer(Nom: string): Promise<Groupe> {
    return this.prisma.$transaction(async (tx) => {
      await this.exigerNomLibre(tx, Nom);
      const PK_UUID = nouvelUuid();
      await tx.groupes.create({ data: { PK_UUID, Nom } });
      return { PK_UUID, Nom, NbMembres: 0 };
    });
  }

  async renommer(id: string, Nom: string): Promise<Groupe> {
    await this.prisma.$transaction(async (tx) => {
      await this.exiger(tx, id);
      await this.exigerNomLibre(tx, Nom, id);
      await tx.groupes.update({ where: { PK_UUID: id }, data: { Nom } });
    });
    return this.lire(id);
  }

  /** Nouveau groupe aux mêmes membres (Association_dupliqueGroupe). */
  async dupliquer(id: string, Nom: string): Promise<Groupe> {
    const PK_UUID = nouvelUuid();
    await this.prisma.$transaction(async (tx) => {
      await this.exiger(tx, id);
      await this.exigerNomLibre(tx, Nom);
      await tx.groupes.create({ data: { PK_UUID, Nom } });
      const liens = await tx.associations.findMany({
        where: { GroupeUUID: id, oneMembre: MEMBRE_PRESENT },
        select: { MembreUUID: true },
        distinct: ['MembreUUID'],
      });
      await tx.associations.createMany({
        data: liens.map((l) => ({
          PK_UUID: nouvelUuid(),
          MembreUUID: l.MembreUUID,
          GroupeUUID: PK_UUID,
        })),
      });
    });
    return this.lire(PK_UUID);
  }

  /** Supprime le groupe ; ses membres ne changent pas. */
  async supprimer(id: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await this.exiger(tx, id);
      await tx.associations.deleteMany({ where: { GroupeUUID: id } });
      await tx.groupes.delete({ where: { PK_UUID: id } });
    });
  }

  async membres(id: string): Promise<MembreGroupe[]> {
    await this.exiger(this.prisma, id);
    const membres = await this.prisma.membres.findMany({
      where: { ...MEMBRE_PRESENT, allMembres: { some: { GroupeUUID: id } } },
      select: { PK_UUID: true, Nom: true, Prenom: true, Entreprise: true },
      orderBy: [{ Nom: 'asc' }, { Prenom: 'asc' }],
    });
    return membres.map((m) => ({
      PK_UUID: m.PK_UUID,
      NomComplet: nomComplet(m),
      Entreprise: m.Entreprise,
    }));
  }

  /** Ajoute les membres qui n'y sont pas encore (membres supprimés ou inconnus ignorés). */
  async ajouter(id: string, membres: string[]): Promise<{ Ajoutes: number }> {
    return this.prisma.$transaction(async (tx) => {
      await this.exiger(tx, id, true);
      const presents = await tx.associations.findMany({
        where: { GroupeUUID: id },
        select: { MembreUUID: true },
      });
      const deja = new Set(presents.map((p) => p.MembreUUID));
      const valides = await tx.membres.findMany({
        where: { ...MEMBRE_PRESENT, PK_UUID: { in: membres } },
        select: { PK_UUID: true },
      });
      const nouveaux = valides.filter((m) => !deja.has(m.PK_UUID));
      await tx.associations.createMany({
        data: nouveaux.map((m) => ({
          PK_UUID: nouvelUuid(),
          MembreUUID: m.PK_UUID,
          GroupeUUID: id,
        })),
      });
      return { Ajoutes: nouveaux.length };
    });
  }

  async retirer(id: string, membres: string[]): Promise<{ Retires: number }> {
    await this.exiger(this.prisma, id);
    const { count } = await this.prisma.associations.deleteMany({
      where: { GroupeUUID: id, MembreUUID: { in: membres } },
    });
    return { Retires: count };
  }

  private async lire(id: string): Promise<Groupe> {
    const groupe = (await this.lister()).find((g) => g.PK_UUID === id);
    if (!groupe) throw new NotFoundException('Groupe introuvable');
    return groupe;
  }

  /** Groupe existant ; `verrou` : ligne verrouillée jusqu'à la fin de la transaction (ajouts simultanés). */
  private async exiger(
    tx: Prisma.TransactionClient,
    id: string,
    verrou = false,
  ): Promise<void> {
    const lignes = verrou
      ? await tx.$queryRaw<
          unknown[]
        >`SELECT 1 FROM "Groupes" WHERE "PK_UUID" = ${id} FOR UPDATE`
      : await tx.groupes.findMany({
          where: { PK_UUID: id },
          select: { PK_UUID: true },
        });
    if (lignes.length === 0) {
      throw new NotFoundException('Groupe introuvable');
    }
  }

  /** Nom unique, casse et accents ignorés (interclassement fr_ci_ai de la colonne), sous verrou. */
  private async exigerNomLibre(
    tx: Prisma.TransactionClient,
    Nom: string,
    sauf?: string,
  ): Promise<void> {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('Groupes/nom'))`;
    const meme = await tx.groupes.findFirst({
      where: { Nom, ...(sauf && { PK_UUID: { not: sauf } }) },
      select: { PK_UUID: true },
    });
    if (meme) {
      throw new ConflictException(`Un groupe s'appelle déjà « ${Nom} »`);
    }
  }
}
