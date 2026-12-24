import { tmpdir } from 'node:os';
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdministrationPolicy } from '../securite/administration.policy';
import { ROUTE_ETAT_RESTAURATION } from './pause';
import type { EtatRestauration } from './restauration.service';
import { DEPOT_MAX, RestaurationService } from './restauration.service';
import {
  ControleRestaurationDto,
  LancerRestaurationDto,
} from './sauvegardes.dto';
import { PermisEnLectureSeule } from '../licence/permis-lecture-seule.decorator';

/** Restauration depuis l'écran Paramètres, Sauvegardes (administrateurs). */
@Can.Anyone()
// Permis après l'essai sans licence (réglages, sauvegardes, documents déjà enregistrés)
@PermisEnLectureSeule()
@Controller(ROUTE_ETAT_RESTAURATION.slice(1))
export class RestaurationController {
  constructor(private readonly restauration: RestaurationService) {}

  /**
   * Publique : seule route qui répond pendant la pause, et lue encore après la restauration,
   * quand toutes les sessions ont été effacées. Ne contient rien de personnel.
   */
  @Public()
  @Get()
  etat(): EtatRestauration {
    return this.restauration.etat();
  }

  /** Sauvegarde envoyée depuis l'ordinateur : écrite sur le disque, jamais gardée en mémoire. */
  @Can(AdministrationPolicy, 'administrer')
  @Post('depot')
  @UseInterceptors(
    FileInterceptor('fichier', {
      dest: tmpdir(),
      limits: { fileSize: DEPOT_MAX, files: 1 },
    }),
  )
  deposer(
    @UploadedFile() fichier: { path: string } | undefined,
  ): Promise<{ Nom: string }> {
    if (!fichier) throw new BadRequestException('Aucun fichier reçu');
    return this.restauration.deposer(fichier.path);
  }

  @Can(AdministrationPolicy, 'administrer')
  @Post('controle')
  @HttpCode(200)
  controler(
    @Body() dto: ControleRestaurationDto,
  ): Promise<{ Date: string; Securite: boolean }> {
    return this.restauration.controler(dto.Nom, dto.Phrase);
  }

  @Can(AdministrationPolicy, 'administrer')
  @Post()
  @HttpCode(202)
  lancer(
    @Body() dto: LancerRestaurationDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<EtatRestauration> {
    return this.restauration.lancer(dto.Nom, dto.Phrase, par);
  }
}
