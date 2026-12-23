import {
  Controller,
  HttpCode,
  Post,
  UploadedFile,
  UseInterceptors,
  Body,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { FileInterceptor } from '@nestjs/platform-express';
import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';
import type { FichierRecu } from '../../fichiers/fichiers.service';
import { ImportMembresService } from './import-membres.service';
import type { RapportImport } from './import-membres.service';
import { Can } from '@nestjs/authorization';

const RECEPTION_IMPORT = {
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  defParamCharset: 'utf8',
};

/** Totaux annoncés par l'aperçu (champs du formulaire multipart, donc en texte). */
export class EnregistrementImportDto {
  @Type(() => Number)
  @IsInt()
  @Min(0)
  Creer: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  Completer: number;
}

/** Import des membres depuis un fichier CSV : aperçu, puis enregistrement des lignes valides. */
@Can.Anyone()
@Controller('membres/import')
export class ImportMembresController {
  constructor(private readonly service: ImportMembresService) {}

  /** Rien n'est enregistré. Champ multipart « fichier ». */
  @Post('analyse')
  @HttpCode(200)
  @UseInterceptors(FileInterceptor('fichier', RECEPTION_IMPORT))
  analyser(@UploadedFile() fichier?: FichierRecu): Promise<RapportImport> {
    return this.service.analyser(fichier);
  }

  /** Même fichier que l'aperçu ; 409 si le résultat a changé depuis. */
  @Post('enregistrement')
  @HttpCode(200)
  @UseInterceptors(FileInterceptor('fichier', RECEPTION_IMPORT))
  importer(
    @Body() dto: EnregistrementImportDto,
    @CurrentUser('Initiales') par: string,
    @UploadedFile() fichier?: FichierRecu,
  ): Promise<RapportImport> {
    return this.service.importer(fichier, dto, par);
  }
}
