import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { FilesInterceptor } from '@nestjs/platform-express';
import type { FichierRecu } from '../fichiers/fichiers.service';
import { AdministrationPolicy } from '../securite/administration.policy';
import { DepotDto, PaquetDto } from './reprise.dto';
import type { EtatReprise, RapportReprise } from './reprise.service';
import { RepriseService } from './reprise.service';

/** Un paquet : 100 fichiers de 50 Mo au plus (l'interface envoie des paquets plus petits). */
const PAQUET_MAX = 100;
const RECEPTION = {
  limits: { fileSize: 50 * 1024 * 1024, files: PAQUET_MAX },
  defParamCharset: 'utf8',
};

/**
 * Reprise complète de 4D (administrateur, base neuve seulement) : dossier export-reprise déposé par paquets,
 * aperçu, puis reprise en arrière-plan.
 */
@Can.Anyone()
@Controller('reprise')
export class RepriseController {
  constructor(private readonly service: RepriseService) {}

  @Post('depot')
  @Can(AdministrationPolicy, 'administrer')
  ouvrir(): Promise<{ Depot: string }> {
    return this.service.ouvrirDepot();
  }

  @Post('depot/:depot/fichiers')
  @HttpCode(200)
  @Can(AdministrationPolicy, 'administrer')
  @UseInterceptors(FilesInterceptor('fichiers', PAQUET_MAX, RECEPTION))
  deposer(
    @Param('depot') depot: string,
    @Body() { chemins }: PaquetDto,
    @UploadedFiles() fichiers: FichierRecu[] = [],
  ): Promise<{ Gardes: number; Ecartes: number }> {
    let liste: unknown;
    try {
      liste = JSON.parse(chemins);
    } catch {
      liste = null;
    }
    if (!Array.isArray(liste) || liste.some((c) => typeof c !== 'string')) {
      throw new BadRequestException('Liste des chemins illisible');
    }
    return this.service.deposer(depot, fichiers, liste as string[]);
  }

  @Delete('depot/:depot')
  @HttpCode(204)
  @Can(AdministrationPolicy, 'administrer')
  fermer(@Param('depot') depot: string): Promise<void> {
    return this.service.fermerDepot(depot);
  }

  /** Aperçu : rien n'est enregistré. */
  @Post('analyse')
  @HttpCode(200)
  @Can(AdministrationPolicy, 'administrer')
  analyser(@Body() { Depot }: DepotDto): Promise<RapportReprise> {
    return this.service.analyser(Depot);
  }

  /** Lance la reprise (202) ; 409 si la base n'est pas neuve ou si un fichier manque. */
  @Post()
  @HttpCode(202)
  @Can(AdministrationPolicy, 'administrer')
  lancer(
    @CurrentUser('Initiales') par: string,
    @Body() { Depot }: DepotDto,
  ): Promise<EtatReprise> {
    return this.service.lancer(Depot, par);
  }

  /** Ouvert à tous : l'interface n'affiche l'onglet Reprise 4D que sur une base neuve. */
  @Get('possible')
  async possible(): Promise<{ Possible: boolean }> {
    return { Possible: await this.service.possible() };
  }

  @Get('etat')
  @Can(AdministrationPolicy, 'administrer')
  etat(): EtatReprise {
    return this.service.etat();
  }
}
