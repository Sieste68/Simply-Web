import {
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  enTeteTelechargement,
  RECEPTION_DOCUMENT,
  RECEPTION_PHOTO,
} from '../fichiers/fichiers.regles';
import type { FichierRecu } from '../fichiers/fichiers.service';
import type { InteractionAvecDocuments } from './documents-fiche.service';
import { DocumentsFicheService } from './documents-fiche.service';
import type { DocumentJoint } from './documents-interaction.service';
import { DocumentsInteractionService } from './documents-interaction.service';
import { PhotoService } from './photo.service';
import { Can } from '@nestjs/authorization';
import { Verrouillee } from '../verrous/verrou.guard';

const DOCUMENTS = 'interactions/:idInteraction/documents';

/** Photo du membre, documents de sa fiche et pièces jointes de ses interactions ; champ multipart « fichier ». */
@Can.Anyone()
@Controller('membres/:id')
export class FichiersMembreController {
  constructor(
    private readonly photo: PhotoService,
    private readonly documents: DocumentsInteractionService,
    private readonly documentsFiche: DocumentsFicheService,
  ) {}

  @Get('photo')
  @Header('Cache-Control', 'private, no-cache')
  @Header('X-Content-Type-Options', 'nosniff')
  async lirePhoto(@Param('id') id: string): Promise<StreamableFile> {
    const { contenu, type } = await this.photo.lire(id);
    return new StreamableFile(contenu, { type });
  }

  @Verrouillee('Membres')
  @Put('photo')
  @HttpCode(204)
  @UseInterceptors(FileInterceptor('fichier', RECEPTION_PHOTO))
  enregistrerPhoto(
    @Param('id') id: string,
    @UploadedFile() fichier?: FichierRecu,
  ): Promise<void> {
    return this.photo.enregistrer(id, fichier);
  }

  @Verrouillee('Membres')
  @Delete('photo')
  @HttpCode(204)
  supprimerPhoto(@Param('id') id: string): Promise<void> {
    return this.photo.supprimer(id);
  }

  /** Documents de la fiche elle-même. */
  @Get('documents')
  listerFiche(@Param('id') id: string): Promise<DocumentJoint[]> {
    return this.documentsFiche.lister(id);
  }

  /** Rappel des pièces jointes des interactions, pour l'onglet Documents (lecture seule). */
  @Get('documents-interactions')
  listerDocumentsInteractions(
    @Param('id') id: string,
  ): Promise<InteractionAvecDocuments[]> {
    return this.documentsFiche.listerInteractions(id);
  }

  @Verrouillee('Membres')
  @Post('documents')
  @UseInterceptors(FileInterceptor('fichier', RECEPTION_DOCUMENT))
  ajouterFiche(
    @Param('id') id: string,
    @Query('remplacer') remplacer?: string,
    @UploadedFile() fichier?: FichierRecu,
  ): Promise<DocumentJoint> {
    return this.documentsFiche.ajouter(id, fichier, remplacer === 'true');
  }

  /** Documents de la fiche et pièces jointes des interactions, en un ZIP. */
  @Get('documents-archive')
  @Header('Cache-Control', 'no-store')
  archiveFiche(@Param('id') id: string): Promise<StreamableFile> {
    return this.documentsFiche.archive(id);
  }

  /** Toujours téléchargé, jamais affiché, comme les pièces jointes des interactions. */
  @Get('documents/:idDocument')
  @Header('Cache-Control', 'no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  async lireFiche(
    @Param('id') id: string,
    @Param('idDocument') idDocument: string,
  ): Promise<StreamableFile> {
    const { nom, contenu } = await this.documentsFiche.lire(id, idDocument);
    return new StreamableFile(contenu, {
      type: 'application/octet-stream',
      disposition: enTeteTelechargement(nom),
    });
  }

  @Verrouillee('Membres')
  @Delete('documents/:idDocument')
  @HttpCode(204)
  supprimerFiche(
    @Param('id') id: string,
    @Param('idDocument') idDocument: string,
  ): Promise<void> {
    return this.documentsFiche.supprimer(id, idDocument);
  }

  @Get(DOCUMENTS)
  lister(
    @Param('id') id: string,
    @Param('idInteraction') idInteraction: string,
  ): Promise<DocumentJoint[]> {
    return this.documents.lister(id, idInteraction);
  }

  @Verrouillee('Membres')
  @Post(DOCUMENTS)
  @UseInterceptors(FileInterceptor('fichier', RECEPTION_DOCUMENT))
  ajouter(
    @Param('id') id: string,
    @Param('idInteraction') idInteraction: string,
    @Query('remplacer') remplacer?: string,
    @UploadedFile() fichier?: FichierRecu,
  ): Promise<DocumentJoint> {
    return this.documents.ajouter(
      id,
      idInteraction,
      fichier,
      remplacer === 'true',
    );
  }

  /** Pièces jointes de l'interaction, en un ZIP. */
  @Get('interactions/:idInteraction/documents-archive')
  @Header('Cache-Control', 'no-store')
  archive(
    @Param('id') id: string,
    @Param('idInteraction') idInteraction: string,
  ): Promise<StreamableFile> {
    return this.documents.archive(id, idInteraction);
  }

  /** Toujours téléchargé, jamais affiché : un document piégé ne s'exécute pas dans l'application. */
  @Get(`${DOCUMENTS}/:idDocument`)
  @Header('Cache-Control', 'no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  async lire(
    @Param('id') id: string,
    @Param('idInteraction') idInteraction: string,
    @Param('idDocument') idDocument: string,
  ): Promise<StreamableFile> {
    const { nom, contenu } = await this.documents.lire(
      id,
      idInteraction,
      idDocument,
    );
    return new StreamableFile(contenu, {
      type: 'application/octet-stream',
      disposition: enTeteTelechargement(nom),
    });
  }

  @Verrouillee('Membres')
  @Delete(`${DOCUMENTS}/:idDocument`)
  @HttpCode(204)
  supprimer(
    @Param('id') id: string,
    @Param('idInteraction') idInteraction: string,
    @Param('idDocument') idDocument: string,
  ): Promise<void> {
    return this.documents.supprimer(id, idInteraction, idDocument);
  }
}
