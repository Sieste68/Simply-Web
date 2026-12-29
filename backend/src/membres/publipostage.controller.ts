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
import { PermisEnLectureSeule } from '../licence/permis-lecture-seule.decorator';
import { PIECES_MAX, RECEPTION_PIECES } from '../messagerie/envoi-serie.regles';
import type { EtatSerie, PieceRecue } from '../messagerie/envoi-serie.service';
import { ListerMembresDto } from './dto/membres.dto';
import { PublipostageDto } from './publipostage.dto';
import type {
  DetailMessage,
  PreparationPublipostage,
} from './publipostage.service';
import { PublipostageService } from './publipostage.service';

/** E-mail libre aux membres de la liste affichée (filtre, recherche, groupe). */
@Can.Anyone()
@Controller('publipostage')
export class PublipostageController {
  constructor(private readonly service: PublipostageService) {}

  /** Destinataires (avec ou sans adresse), messages déjà envoyés, envoi en cours. */
  @Get()
  preparer(@Query() dto: ListerMembresDto): Promise<PreparationPublipostage> {
    return this.service.preparer(dto);
  }

  /** Avancement de l'envoi en cours (ou du dernier depuis le démarrage du serveur). */
  @Get('etat')
  etat(): EtatSerie {
    return this.service.etat();
  }

  @Get(':id')
  lire(@Param('id') id: string): Promise<DetailMessage> {
    return this.service.lire(id);
  }

  /** Lance l'envoi (202) ; pièces jointes : champ multipart « pieces », 10 fichiers et 10 Mo au total au plus. */
  @Post()
  @HttpCode(202)
  @UseInterceptors(FilesInterceptor('pieces', PIECES_MAX, RECEPTION_PIECES))
  lancer(
    @Body() dto: PublipostageDto,
    @UploadedFiles() pieces: PieceRecue[] = [],
  ): Promise<EtatSerie> {
    return this.service.lancer(
      { filtre: dto.filtre, recherche: dto.recherche, groupe: dto.groupe },
      {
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
  arreter(): EtatSerie {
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
