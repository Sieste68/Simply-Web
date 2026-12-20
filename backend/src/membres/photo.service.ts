import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { typeImage } from '../fichiers/fichiers.regles';
import type { FichierRecu } from '../fichiers/fichiers.service';
import { FichiersService } from '../fichiers/fichiers.service';
import { PrismaService } from '../prisma/prisma.service';
import { MembresService } from './membres.service';

@Injectable()
export class PhotoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fichiers: FichiersService,
    private readonly membres: MembresService,
  ) {}

  async lire(id: string): Promise<{ contenu: Buffer; type: string }> {
    const membre = await this.prisma.membres.findFirst({
      where: { PK_UUID: id, DateSuppression: null },
      select: { Photo: true },
    });

    if (!membre?.Photo) {
      throw new NotFoundException('Aucune photo enregistrée');
    }

    const contenu = await this.fichiers.lire(membre.Photo);
    return { contenu, type: typeImage(contenu) ?? 'application/octet-stream' };
  }

  async enregistrer(id: string, fichier?: FichierRecu): Promise<void> {
    if (!fichier || !typeImage(fichier.buffer)) {
      throw new BadRequestException('La photo doit être un JPEG, PNG ou WebP');
    }

    await this.membres.exiger(id);
    const chemin = await this.fichiers.enregistrer('photos', fichier.buffer);

    try {
      await this.remplacer(id, chemin);
    } catch (erreur) {
      await this.fichiers.supprimer([chemin]);
      throw erreur;
    }
  }

  async supprimer(id: string): Promise<void> {
    await this.remplacer(id, null);
  }

  /** Change le chemin en base, puis efface l'ancien fichier. */
  private async remplacer(id: string, Photo: string | null): Promise<void> {
    const ancienne = await this.prisma.$transaction(async (tx) => {
      const [ligne] = await tx.$queryRaw<{ Photo: string | null }[]>`
        SELECT "Photo" FROM "Membres"
        WHERE "PK_UUID" = ${id} AND "DateSuppression" IS NULL FOR UPDATE`;

      if (!ligne) {
        throw new NotFoundException('Membre introuvable');
      }

      await tx.membres.updateMany({ where: { PK_UUID: id }, data: { Photo } });
      return ligne.Photo;
    });
    await this.fichiers.supprimer([ancienne]);
  }
}
