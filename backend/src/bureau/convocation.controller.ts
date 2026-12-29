import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ConvocationDto, PopulationDto } from './convocation.dto';
import { PIECES_MAX, RECEPTION_PIECES } from './convocation.regles';
import type {
  EtatConvocation,
  PieceRecue,
  PreparationConvocation,
} from './convocation.service';
import { ConvocationService } from './convocation.service';
import { PermisEnLectureSeule } from '../licence/permis-lecture-seule.decorator';

/** Convocation par e-mail d'une réunion du bureau ou d'une assemblée générale, depuis un mandat. */
@Can.Anyone()
@Controller('bureau/:id/convocation')
export class ConvocationController {
  constructor(private readonly service: ConvocationService) {}

  /** Personnes à convoquer (avec ou sans adresse), envois passés de ce mandat, envoi en cours. */
  @Get()
  preparer(
    @Param('id') id: string,
    @Query() dto: PopulationDto,
  ): Promise<PreparationConvocation> {
    return this.service.preparer(id, dto.population, dto.inactifs === 'oui');
  }

  /** Avancement de l'envoi en cours (ou du dernier depuis le démarrage du serveur). */
  @Get('etat')
  etat(): EtatConvocation {
    return this.service.etat();
  }

  /** Lance l'envoi (202) ; pièces jointes : champ multipart « pieces », 10 fichiers et 10 Mo au total au plus. */
  @Post()
  @HttpCode(202)
  @UseInterceptors(FilesInterceptor('pieces', PIECES_MAX, RECEPTION_PIECES))
  lancer(
    @Param('id') id: string,
    @Body() dto: ConvocationDto,
    @UploadedFiles() pieces: PieceRecue[] = [],
  ): Promise<EtatConvocation> {
    return this.service.lancer(
      id,
      {
        Population: dto.Population,
        Inactifs: dto.Inactifs === 'oui',
        Objet: dto.Objet,
        Texte: dto.Texte,
        Membres:
          dto.Membres === undefined ? undefined : lireMembres(dto.Membres),
        CopieAssociation:
          dto.CopieAssociation === undefined
            ? undefined
            : dto.CopieAssociation === 'oui',
      },
      pieces,
    );
  }

  @PermisEnLectureSeule()
  @Post('arret')
  @HttpCode(200)
  arreter(): EtatConvocation {
    return this.service.arreter();
  }
}

function lireMembres(texte: string): string[] {
  let valeur: unknown;

  try {
    valeur = JSON.parse(texte);
  } catch {
    valeur = null;
  }

  if (
    !Array.isArray(valeur) ||
    !valeur.every((v) => typeof v === 'string' && /^[0-9A-F]{32}$/.test(v))
  ) {
    throw new BadRequestException(
      'Membres doit être une liste JSON d’identifiants',
    );
  }

  return valeur as string[];
}
