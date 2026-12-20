import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { FichiersService } from '../fichiers/fichiers.service';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import { InteractionDto } from './dto/interaction.dto';
import { aujourdhui, ecrireDate, lireDate } from './membres.regles';
import { MembresService } from './membres.service';

const CHAMPS = {
  PK_UUID: true,
  Quand: true,
  Nature: true,
  Sujet: true,
  Commentaire: true,
} satisfies Prisma.InteractionsSelect;

type Ligne = Prisma.InteractionsGetPayload<{ select: typeof CHAMPS }>;
export type Interaction = Omit<Ligne, 'Quand'> & { Quand: string | null };

/** Suivi des contacts avec un membre (onglet « Suivi Contact » de 4D). */
@Injectable()
export class InteractionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly membres: MembresService,
    private readonly fichiers: FichiersService,
  ) {}

  async lister(id: string): Promise<Interaction[]> {
    await this.membres.exiger(id);
    const lignes = await this.prisma.interactions.findMany({
      where: { MembreUUID: id },
      select: CHAMPS,
      orderBy: [{ Quand: 'asc' }, { PK_UUID: 'asc' }],
    });
    return lignes.map(presenter);
  }

  async ajouter(id: string, dto: InteractionDto): Promise<Interaction> {
    await this.membres.exiger(id);
    return presenter(
      await this.prisma.interactions.create({
        data: { ...champs(dto), PK_UUID: nouvelUuid(), MembreUUID: id },
        select: CHAMPS,
      }),
    );
  }

  async modifier(
    id: string,
    idInteraction: string,
    dto: InteractionDto,
  ): Promise<Interaction> {
    await this.exiger(id, idInteraction);
    return presenter(
      await this.prisma.interactions.update({
        where: { PK_UUID: idInteraction },
        data: champs(dto),
        select: CHAMPS,
      }),
    );
  }

  /** Comme dans 4D, les documents joints partent avec l'interaction. */
  async supprimer(id: string, idInteraction: string): Promise<void> {
    await this.exiger(id, idInteraction);
    const documents = await this.prisma.$transaction(async (tx) => {
      // L'interaction d'abord : attend la fin d'un ajout de document en cours
      await tx.interactions.deleteMany({ where: { PK_UUID: idInteraction } });
      const lies = { where: { RefUUID: idInteraction } };
      const documents = await tx.documents.findMany({
        ...lies,
        select: { Doc: true },
      });
      await tx.documents.deleteMany(lies);
      return documents;
    });
    await this.fichiers.supprimer(documents.map((d) => d.Doc));
  }

  /** Erreur 404 si l'interaction n'existe pas ou n'est pas celle du membre. */
  async exiger(id: string, idInteraction: string): Promise<void> {
    const ligne = await this.prisma.interactions.findFirst({
      where: { PK_UUID: idInteraction, MembreUUID: id },
      select: { PK_UUID: true },
    });

    if (!ligne) {
      throw new NotFoundException('Interaction introuvable');
    }
  }
}

function presenter(ligne: Ligne): Interaction {
  return { ...ligne, Quand: ligne.Quand && ecrireDate(ligne.Quand) };
}

function champs({ Quand, Nature, Sujet, Commentaire }: InteractionDto) {
  const date = lireDate(Quand);

  if (!date) {
    throw new BadRequestException("Quand n'est pas une date valide");
  }

  if (Quand > aujourdhui()) {
    throw new BadRequestException('Quand ne peut pas être dans le futur');
  }

  if (Sujet === '' && Commentaire.trim() === '') {
    throw new BadRequestException('Le sujet ou le commentaire est obligatoire');
  }

  return { Quand: date, Nature, Sujet, Commentaire };
}
