import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { archiveZip, nomSur } from '../fichiers/archive';
import { decouperNom, typeJustificatif } from '../fichiers/fichiers.regles';
import type { FichierRecu } from '../fichiers/fichiers.service';
import { FichiersService } from '../fichiers/fichiers.service';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import { TABLE_DOCUMENTS_MANDAT } from './bureau.service';

const CHAMPS = { PK_UUID: true, Nom: true, Extension: true } as const;

export interface DocumentMandat {
  PK_UUID: string;
  Nom: string;
  /** Avec son point : « .pdf ». */
  Extension: string;
}

/**
 * Documents d'un mandat (table 21 de 4D) : procès-verbal d'AG, récépissé de déclaration, statuts…
 * Tout type de fichier ; un nom déjà pris reçoit un numéro (4D remplaçait le document du même nom).
 */
@Injectable()
export class DocumentsMandatService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fichiers: FichiersService,
  ) {}

  async lister(id: string): Promise<DocumentMandat[]> {
    await this.exigerMandat(id);
    return this.prisma.documents.findMany({
      where: { RefTable: TABLE_DOCUMENTS_MANDAT, RefUUID: id },
      select: CHAMPS,
      orderBy: [{ Nom: 'asc' }, { PK_UUID: 'asc' }],
    });
  }

  async ajouter(id: string, fichier?: FichierRecu): Promise<DocumentMandat> {
    if (!fichier?.buffer.length) {
      throw new BadRequestException('Le fichier est absent ou vide');
    }

    const { Nom, Extension } = decouperNom(fichier.originalname);
    // Écrit avant la base, effacé si elle refuse : jamais de document sans fichier
    const chemin = await this.fichiers.enregistrer('documents', fichier.buffer);

    try {
      return await this.prisma.$transaction(async (tx) => {
        // Même verrou que la composition et la suppression du mandat
        const cle = `Bureau/${id}`;
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${cle}))`;

        if (!(await tx.cA.count({ where: { PK_UUID: id } }))) {
          throw new NotFoundException('Mandat introuvable');
        }

        const joints = await tx.documents.findMany({
          where: { RefTable: TABLE_DOCUMENTS_MANDAT, RefUUID: id },
          select: { Nom: true, Extension: true },
        });
        return tx.documents.create({
          data: {
            PK_UUID: nouvelUuid(),
            RefTable: TABLE_DOCUMENTS_MANDAT,
            RefUUID: id,
            Nom: nomLibre(
              Nom,
              joints
                .filter(
                  (j) => j.Extension.toLowerCase() === Extension.toLowerCase(),
                )
                .map((j) => j.Nom),
            ),
            Extension,
            Doc: chemin,
          },
          select: CHAMPS,
        });
      });
    } catch (erreur) {
      await this.fichiers.supprimer([chemin]);
      throw erreur;
    }
  }

  /** `type` : connu pour un PDF ou une image (affichés), absent sinon (téléchargés). */
  async lire(
    id: string,
    idDocument: string,
  ): Promise<{ nom: string; type?: string; contenu: Buffer }> {
    const document = await this.prisma.documents.findFirst({
      where: {
        PK_UUID: idDocument,
        RefTable: TABLE_DOCUMENTS_MANDAT,
        RefUUID: id,
      },
    });

    if (!document?.Doc) {
      throw new NotFoundException('Document introuvable');
    }

    const contenu = await this.fichiers.lire(document.Doc);
    return {
      nom: document.Nom + document.Extension,
      type: typeJustificatif(contenu)?.type,
      contenu,
    };
  }

  /** Tous les documents du mandat en un ZIP, nommé d'après son début. */
  async archive(id: string) {
    const mandat = await this.prisma.cA.findUnique({
      where: { PK_UUID: id },
      select: { DateDebut: true },
    });

    if (!mandat) {
      throw new NotFoundException('Mandat introuvable');
    }

    const documents = await this.prisma.documents.findMany({
      where: { RefTable: TABLE_DOCUMENTS_MANDAT, RefUUID: id },
      select: { Nom: true, Extension: true, Doc: true },
      orderBy: [{ Nom: 'asc' }, { PK_UUID: 'asc' }],
    });
    const debut = mandat.DateDebut?.toISOString().slice(0, 10);
    return archiveZip(
      debut ? `Documents du mandat ${debut}` : 'Documents du mandat',
      documents.map((d) => ({
        chemin: nomSur(d.Nom + d.Extension),
        lire: () => this.fichiers.lire(d.Doc ?? ''),
      })),
    );
  }

  /** La confirmation est à faire par l'interface ; le fichier est effacé après la base. */
  async supprimer(id: string, idDocument: string): Promise<void> {
    const document = await this.prisma.documents.findFirst({
      where: {
        PK_UUID: idDocument,
        RefTable: TABLE_DOCUMENTS_MANDAT,
        RefUUID: id,
      },
    });

    if (!document) {
      throw new NotFoundException('Document introuvable');
    }

    await this.prisma.documents.deleteMany({ where: { PK_UUID: idDocument } });
    await this.fichiers.supprimer([document.Doc]);
  }

  private async exigerMandat(id: string): Promise<void> {
    if (!(await this.prisma.cA.count({ where: { PK_UUID: id } }))) {
      throw new NotFoundException('Mandat introuvable');
    }
  }
}

/** « PV AG », puis « PV AG (2) »… ; casse ignorée. */
function nomLibre(nom: string, pris: string[]): string {
  const existants = new Set(pris.map((p) => p.toLowerCase()));
  let libre = nom;

  for (let i = 2; existants.has(libre.toLowerCase()); i++) {
    libre = `${nom} (${i})`;
  }

  return libre;
}
