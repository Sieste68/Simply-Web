import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { EntreeArchive } from '../fichiers/archive';
import { archiveZip, nomSur } from '../fichiers/archive';
import { decouperNom } from '../fichiers/fichiers.regles';
import type { FichierRecu } from '../fichiers/fichiers.service';
import { FichiersService } from '../fichiers/fichiers.service';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import type { DocumentJoint } from './documents-interaction.service';
import { ecrireDate, nomComplet, TABLE_MEMBRES } from './membres.regles';
import { MembresService } from './membres.service';

const CHAMPS = { PK_UUID: true, Nom: true, Extension: true } as const;
const ORDRE = [{ Nom: 'asc' as const }, { PK_UUID: 'asc' as const }];

/** Interaction qui a des pièces jointes, rappelée dans l'onglet Documents (lecture seule). */
export interface InteractionAvecDocuments {
  PK_UUID: string;
  Quand: string | null;
  Nature: string;
  Sujet: string;
  Documents: DocumentJoint[];
}

/** Documents rangés dans la fiche d'un membre ou d'un prospect (point central de documentation). */
@Injectable()
export class DocumentsFicheService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fichiers: FichiersService,
    private readonly membres: MembresService,
  ) {}

  /** Documents de la fiche elle-même. */
  async lister(id: string): Promise<DocumentJoint[]> {
    await this.membres.exiger(id);
    return this.prisma.documents.findMany({
      where: { RefTable: TABLE_MEMBRES, RefUUID: id },
      select: CHAMPS,
      orderBy: ORDRE,
    });
  }

  /** Pièces jointes des interactions, de la plus récente à la plus ancienne (rappel, lecture seule). */
  async listerInteractions(id: string): Promise<InteractionAvecDocuments[]> {
    await this.membres.exiger(id);
    const interactions = await this.prisma.interactions.findMany({
      where: { MembreUUID: id },
      select: { PK_UUID: true, Quand: true, Nature: true, Sujet: true },
      orderBy: [{ Quand: 'desc' }, { PK_UUID: 'asc' }],
    });
    const joints = await this.prisma.documents.findMany({
      where: { RefUUID: { in: interactions.map((i) => i.PK_UUID) } },
      select: { ...CHAMPS, RefUUID: true },
      orderBy: ORDRE,
    });
    return interactions.flatMap((i) => {
      const Documents = joints
        .filter((d) => d.RefUUID === i.PK_UUID)
        .map(({ PK_UUID, Nom, Extension }) => ({ PK_UUID, Nom, Extension }));
      return Documents.length === 0
        ? []
        : [{ ...i, Quand: i.Quand && ecrireDate(i.Quand), Documents }];
    });
  }

  /**
   * Tous les documents de l'onglet en un ZIP : ceux de la fiche à la racine, puis les pièces jointes de chaque
   * interaction dans « Interactions/AAAA-MM-JJ Sujet ».
   */
  async archive(id: string) {
    const membre = await this.membres.exiger(id);
    const propres = await this.prisma.documents.findMany({
      where: { RefTable: TABLE_MEMBRES, RefUUID: id },
      select: { Nom: true, Extension: true, Doc: true },
      orderBy: ORDRE,
    });
    const interactions = await this.prisma.interactions.findMany({
      where: { MembreUUID: id },
      select: { PK_UUID: true, Quand: true, Nature: true, Sujet: true },
      orderBy: [{ Quand: 'desc' }, { PK_UUID: 'asc' }],
    });
    const joints = await this.prisma.documents.findMany({
      where: { RefUUID: { in: interactions.map((i) => i.PK_UUID) } },
      select: { Nom: true, Extension: true, Doc: true, RefUUID: true },
      orderBy: ORDRE,
    });
    const entree = (
      dossier: string,
      d: { Nom: string; Extension: string; Doc: string | null },
    ): EntreeArchive => ({
      chemin: dossier + nomSur(d.Nom + d.Extension),
      lire: () => this.fichiers.lire(d.Doc ?? ''),
    });
    const entrees = [
      ...propres.map((d) => entree('', d)),
      ...interactions.flatMap((i) => {
        const titre = [i.Quand && ecrireDate(i.Quand), i.Sujet || i.Nature]
          .filter(Boolean)
          .join(' ');
        const dossier = `Interactions/${nomSur(titre || 'Interaction')}/`;
        return joints
          .filter((d) => d.RefUUID === i.PK_UUID)
          .map((d) => entree(dossier, d));
      }),
    ];
    return archiveZip(`Documents - ${nomComplet(membre)}`, entrees);
  }

  /** Un document du même nom n'est remplacé que si c'est demandé, comme pour les interactions. */
  async ajouter(
    id: string,
    fichier: FichierRecu | undefined,
    remplacer: boolean,
  ): Promise<DocumentJoint> {
    if (!fichier?.buffer.length) {
      throw new BadRequestException('Le fichier est absent ou vide');
    }

    await this.membres.exiger(id);
    const nom = decouperNom(fichier.originalname);
    const chemin = await this.fichiers.enregistrer('documents', fichier.buffer);

    try {
      const { document, anciens } = await this.prisma.$transaction(
        async (tx) => {
          // La fiche ne doit pas être supprimée pendant l'ajout, ni recevoir deux fois le même nom
          const verrou = await tx.$queryRaw<unknown[]>`
            SELECT 1 FROM "Membres"
            WHERE "PK_UUID" = ${id} AND "DateSuppression" IS NULL FOR UPDATE`;

          if (verrou.length === 0) {
            throw new NotFoundException('Membre introuvable');
          }

          const memeNom = { RefTable: TABLE_MEMBRES, RefUUID: id, ...nom };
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
              RefTable: TABLE_MEMBRES,
              RefUUID: id,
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
    idDocument: string,
  ): Promise<{ nom: string; contenu: Buffer }> {
    const { Nom, Extension, Doc } = await this.exiger(id, idDocument);

    if (!Doc) {
      throw new NotFoundException('Document sans fichier');
    }

    return { nom: Nom + Extension, contenu: await this.fichiers.lire(Doc) };
  }

  async supprimer(id: string, idDocument: string): Promise<void> {
    const { Doc } = await this.exiger(id, idDocument);
    await this.prisma.documents.deleteMany({ where: { PK_UUID: idDocument } });
    await this.fichiers.supprimer([Doc]);
  }

  private async exiger(id: string, idDocument: string) {
    await this.membres.exiger(id);
    const document = await this.prisma.documents.findFirst({
      where: { PK_UUID: idDocument, RefTable: TABLE_MEMBRES, RefUUID: id },
      select: { Nom: true, Extension: true, Doc: true },
    });

    if (!document) {
      throw new NotFoundException('Document introuvable');
    }

    return document;
  }
}
