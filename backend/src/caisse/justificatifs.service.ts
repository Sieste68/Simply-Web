import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TABLE_CAISSE } from '../factures/caisse-facture';
import { decouperNom, typeJustificatif } from '../fichiers/fichiers.regles';
import type { FichierRecu } from '../fichiers/fichiers.service';
import { FichiersService } from '../fichiers/fichiers.service';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import { tracer, valeurs, verrouiller } from './caisse.service';

const CHAMPS = { PK_UUID: true, Nom: true, Extension: true } as const;

export interface Justificatif {
  PK_UUID: string;
  Nom: string;
  Extension: string;
}

/**
 * Justificatifs d'un mouvement (absents de 4D) : factures reçues, tickets, relevés.
 * Ils peuvent s'ajouter après la vérification, mais plus se supprimer.
 */
@Injectable()
export class JustificatifsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fichiers: FichiersService,
  ) {}

  async lister(id: string): Promise<Justificatif[]> {
    const existe = await this.prisma.caisse.count({ where: { PK_UUID: id } });

    if (!existe) {
      throw new NotFoundException('Mouvement introuvable');
    }

    return this.prisma.documents.findMany({
      where: { RefTable: TABLE_CAISSE, RefUUID: id },
      select: CHAMPS,
      orderBy: [{ Nom: 'asc' }, { PK_UUID: 'asc' }],
    });
  }

  async ajouter(id: string, fichier?: FichierRecu): Promise<Justificatif> {
    if (!fichier?.buffer.length) {
      throw new BadRequestException('Le fichier est absent ou vide');
    }

    const reconnu = typeJustificatif(fichier.buffer);

    if (!reconnu) {
      throw new BadRequestException(
        'Ce fichier doit être un PDF ou une image JPEG, PNG ou WebP',
      );
    }

    const { Nom } = decouperNom(fichier.originalname);
    const { Extension } = reconnu;
    const chemin = await this.fichiers.enregistrer('documents', fichier.buffer);

    try {
      return await this.prisma.$transaction(async (tx) => {
        // Le mouvement ne doit pas être retiré, ni recevoir deux fois le même nom
        const verrou = await tx.$queryRaw<unknown[]>`
          SELECT 1 FROM "Caisse" WHERE "PK_UUID" = ${id} FOR UPDATE`;

        if (verrou.length === 0) {
          throw new NotFoundException('Mouvement introuvable');
        }

        const joints = await tx.documents.findMany({
          where: { RefTable: TABLE_CAISSE, RefUUID: id },
          select: { Nom: true },
        });
        return tx.documents.create({
          data: {
            PK_UUID: nouvelUuid(),
            RefTable: TABLE_CAISSE,
            RefUUID: id,
            Nom: nomLibre(
              Nom,
              joints.map((j) => j.Nom),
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

  async lire(
    id: string,
    idDocument: string,
  ): Promise<{ nom: string; type?: string; contenu: Buffer }> {
    const document = await this.prisma.documents.findFirst({
      where: { PK_UUID: idDocument, RefTable: TABLE_CAISSE, RefUUID: id },
    });

    if (!document?.Doc) {
      throw new NotFoundException('Justificatif introuvable');
    }

    const contenu = await this.fichiers.lire(document.Doc);
    return {
      nom: document.Nom + document.Extension,
      type: typeJustificatif(contenu)?.type,
      contenu,
    };
  }

  /** Mouvement non vérifié seulement ; le nom du fichier reste dans les corrections. */
  async supprimer(id: string, idDocument: string, par: string): Promise<void> {
    const chemin = await this.prisma.$transaction(async (tx) => {
      const ligne = await verrouiller(
        tx,
        id,
        'Ce mouvement est vérifié : ses justificatifs ne se suppriment plus',
      );
      const document = await tx.documents.findFirst({
        where: { PK_UUID: idDocument, RefTable: TABLE_CAISSE, RefUUID: id },
      });

      if (!document) {
        throw new NotFoundException('Justificatif introuvable');
      }

      await tx.documents.delete({ where: { PK_UUID: idDocument } });
      await tracer(tx, id, {
        Par: par,
        Motif: `Justificatif supprimé : ${document.Nom}${document.Extension}`,
        Avant: valeurs(ligne),
        Apres: valeurs(ligne),
      });
      return document.Doc;
    });
    await this.fichiers.supprimer([chemin]);
  }
}

/** Un téléphone nomme toutes ses photos « image » : un numéro les distingue. */
function nomLibre(nom: string, pris: string[]): string {
  const existants = new Set(pris.map((p) => p.toLowerCase()));
  let libre = nom;

  for (let i = 2; existants.has(libre.toLowerCase()); i++) {
    libre = `${nom} (${i})`;
  }

  return libre;
}
