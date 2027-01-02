import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { archiveZip, nomSur } from '../fichiers/archive';
import { decouperNom } from '../fichiers/fichiers.regles';
import type { FichierRecu } from '../fichiers/fichiers.service';
import { FichiersService } from '../fichiers/fichiers.service';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import { ecrireDate } from './membres.regles';
import { InteractionsService } from './interactions.service';

/** Numéro de la table Interactions dans 4D (Documents.RefTable). */
const TABLE_INTERACTIONS = 37;

const CHAMPS = { PK_UUID: true, Nom: true, Extension: true } as const;

export interface DocumentJoint {
  PK_UUID: string;
  Nom: string;
  Extension: string;
}

/** Pièces jointes d'une interaction. */
@Injectable()
export class DocumentsInteractionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fichiers: FichiersService,
    private readonly interactions: InteractionsService,
  ) {}

  async lister(id: string, idInteraction: string): Promise<DocumentJoint[]> {
    await this.interactions.exiger(id, idInteraction);
    return this.prisma.documents.findMany({
      where: { RefUUID: idInteraction },
      select: CHAMPS,
      orderBy: [{ Nom: 'asc' }, { PK_UUID: 'asc' }],
    });
  }

  /** Toutes les pièces jointes de l'interaction en un ZIP. */
  async archive(id: string, idInteraction: string) {
    await this.interactions.exiger(id, idInteraction);
    const interaction = await this.prisma.interactions.findUniqueOrThrow({
      where: { PK_UUID: idInteraction },
      select: { Quand: true, Nature: true, Sujet: true },
    });
    const documents = await this.prisma.documents.findMany({
      where: { RefUUID: idInteraction },
      select: { Nom: true, Extension: true, Doc: true },
      orderBy: [{ Nom: 'asc' }, { PK_UUID: 'asc' }],
    });
    const titre = [
      interaction.Quand && ecrireDate(interaction.Quand),
      interaction.Sujet || interaction.Nature,
    ]
      .filter(Boolean)
      .join(' ');
    return archiveZip(
      `Pièces jointes - ${titre || 'interaction'}`,
      documents.map((d) => ({
        chemin: nomSur(d.Nom + d.Extension),
        lire: () => this.fichiers.lire(d.Doc ?? ''),
      })),
    );
  }

  /** Un document du même nom n'est remplacé que si c'est demandé (question posée par 4D). */
  async ajouter(
    id: string,
    idInteraction: string,
    fichier: FichierRecu | undefined,
    remplacer: boolean,
  ): Promise<DocumentJoint> {
    if (!fichier?.buffer.length) {
      throw new BadRequestException('Le fichier est absent ou vide');
    }

    await this.interactions.exiger(id, idInteraction);
    const nom = decouperNom(fichier.originalname);
    const chemin = await this.fichiers.enregistrer('documents', fichier.buffer);

    try {
      const { document, anciens } = await this.prisma.$transaction(
        async (tx) => {
          // L'interaction ne doit pas disparaître, ni recevoir deux fois le même nom
          const verrou = await tx.$queryRaw<unknown[]>`
            SELECT 1 FROM "Interactions"
            WHERE "PK_UUID" = ${idInteraction} FOR UPDATE`;

          if (verrou.length === 0) {
            throw new NotFoundException('Interaction introuvable');
          }

          const memeNom = { RefUUID: idInteraction, ...nom };
          const anciens = await tx.documents.findMany({
            where: memeNom,
            select: { Doc: true },
          });

          if (anciens.length > 0 && !remplacer) {
            throw new ConflictException(
              `Le document « ${nom.Nom}${nom.Extension} » existe déjà`,
            );
          }

          await tx.documents.deleteMany({ where: memeNom });
          const document = await tx.documents.create({
            data: {
              PK_UUID: nouvelUuid(),
              RefTable: TABLE_INTERACTIONS,
              RefUUID: idInteraction,
              Doc: chemin,
              ...nom,
            },
            select: CHAMPS,
          });
          return { document, anciens };
        },
      );
      await this.fichiers.supprimer(anciens.map((a) => a.Doc));
      return document;
    } catch (erreur) {
      await this.fichiers.supprimer([chemin]);
      throw erreur;
    }
  }

  async lire(
    id: string,
    idInteraction: string,
    idDocument: string,
  ): Promise<{ nom: string; contenu: Buffer }> {
    const { Nom, Extension, Doc } = await this.exiger(
      id,
      idInteraction,
      idDocument,
    );

    if (!Doc) {
      throw new NotFoundException('Document sans fichier');
    }

    return { nom: Nom + Extension, contenu: await this.fichiers.lire(Doc) };
  }

  async supprimer(
    id: string,
    idInteraction: string,
    idDocument: string,
  ): Promise<void> {
    const { Doc } = await this.exiger(id, idInteraction, idDocument);
    await this.prisma.documents.deleteMany({ where: { PK_UUID: idDocument } });
    await this.fichiers.supprimer([Doc]);
  }

  private async exiger(id: string, idInteraction: string, idDocument: string) {
    await this.interactions.exiger(id, idInteraction);
    const document = await this.prisma.documents.findFirst({
      where: { PK_UUID: idDocument, RefUUID: idInteraction },
      select: { Nom: true, Extension: true, Doc: true },
    });

    if (!document) {
      throw new NotFoundException('Document introuvable');
    }

    return document;
  }
}
