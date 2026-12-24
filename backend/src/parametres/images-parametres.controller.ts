import {
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  Param,
  Put,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { RECEPTION_PHOTO } from '../fichiers/fichiers.regles';
import type { FichierRecu } from '../fichiers/fichiers.service';
import type { NomImage } from './images-parametres.service';
import { ImagesParametresService } from './images-parametres.service';
import { Can } from '@nestjs/authorization';
import { AdministrationPolicy } from '../securite/administration.policy';
import { PermisEnLectureSeule } from '../licence/permis-lecture-seule.decorator';

/** `nom` : « logo », « rib » ou « signature » ; champ multipart « fichier ». */
@Can.Anyone()
// Permis après l'essai sans licence (réglages, sauvegardes, documents déjà enregistrés)
@PermisEnLectureSeule()
@Controller('parametres/images')
export class ImagesParametresController {
  constructor(private readonly images: ImagesParametresService) {}

  @Get()
  presentes(): Promise<Record<NomImage, boolean>> {
    return this.images.presentes();
  }

  @Get(':nom')
  @Header('Cache-Control', 'private, no-cache')
  @Header('X-Content-Type-Options', 'nosniff')
  async lire(@Param('nom') nom: string): Promise<StreamableFile> {
    const { contenu, type } = await this.images.lire(nom);
    return new StreamableFile(contenu, { type });
  }

  @Can(AdministrationPolicy, 'administrer')
  @Put(':nom')
  @HttpCode(204)
  @UseInterceptors(FileInterceptor('fichier', RECEPTION_PHOTO))
  enregistrer(
    @Param('nom') nom: string,
    @UploadedFile() fichier?: FichierRecu,
  ): Promise<void> {
    return this.images.enregistrer(nom, fichier);
  }

  @Can(AdministrationPolicy, 'administrer')
  @Delete(':nom')
  @HttpCode(204)
  supprimer(@Param('nom') nom: string): Promise<void> {
    return this.images.supprimer(nom);
  }
}
