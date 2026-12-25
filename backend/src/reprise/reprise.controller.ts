import {
  Controller,
  HttpCode,
  Post,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { FilesInterceptor } from '@nestjs/platform-express';
import type { FichierRecu } from '../fichiers/fichiers.service';
import { AdministrationPolicy } from '../securite/administration.policy';
import type { RapportReprise } from './reprise-xdata.service';
import { RepriseXDataService } from './reprise-xdata.service';

/** Fichiers du dossier export-xdata : xdata.json (quelques Mo) et les images. */
const RECEPTION = {
  limits: { fileSize: 50 * 1024 * 1024, files: 200 },
  defParamCharset: 'utf8',
};

/** Reprise des fiches XData de 4D (administrateur, base neuve seulement). Champ multipart « fichiers ». */
@Can.Anyone()
@Controller('reprise/xdata')
export class RepriseController {
  constructor(private readonly service: RepriseXDataService) {}

  /** Aperçu : rien n'est enregistré. */
  @Post('analyse')
  @HttpCode(200)
  @Can(AdministrationPolicy, 'administrer')
  @UseInterceptors(FilesInterceptor('fichiers', 200, RECEPTION))
  analyser(@UploadedFiles() fichiers?: FichierRecu[]): Promise<RapportReprise> {
    return this.service.analyser(fichiers);
  }

  /** Reprise, en une transaction ; 409 si la base n'est pas neuve. */
  @Post()
  @HttpCode(200)
  @Can(AdministrationPolicy, 'administrer')
  @UseInterceptors(FilesInterceptor('fichiers', 200, RECEPTION))
  reprendre(
    @CurrentUser('Initiales') par: string,
    @UploadedFiles() fichiers?: FichierRecu[],
  ): Promise<RapportReprise> {
    return this.service.reprendre(fichiers, par);
  }
}
