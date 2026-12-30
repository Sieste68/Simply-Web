import {
  BadRequestException,
  Body,
  Controller,
  Headers,
  HttpCode,
  Post,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { PermisEnLectureSeule } from '../licence/permis-lecture-seule.decorator';
import { AdministrationPolicy } from '../securite/administration.policy';
import type { UtilisateurPublic } from '../utilisateurs/utilisateurs.service';
import { VerrouDto } from './dto/verrou.dto';
import { EN_TETE_ONGLET, MOTIF_ONGLET } from './verrous.regles';
import { type EtatVerrou, VerrousService } from './verrous.service';

/** Jeton de l'onglet, exigé pour prendre ou libérer un verrou. */
function lireOnglet(onglet: string | undefined): string {
  if (!onglet || !MOTIF_ONGLET.test(onglet)) {
    throw new BadRequestException(`En-tête ${EN_TETE_ONGLET} manquant`);
  }

  return onglet;
}

/**
 * Verrou des fiches ouvertes : pris à l'ouverture et renouvelé toutes les 30 s (même route), libéré à la fermeture.
 * Permis en lecture seule : il ne modifie aucune donnée de l'association.
 */
@Can.Anyone()
@PermisEnLectureSeule()
@Controller('verrous')
export class VerrousController {
  constructor(private readonly verrous: VerrousService) {}

  @Post()
  @HttpCode(200)
  prendre(
    @Body() dto: VerrouDto,
    @Headers(EN_TETE_ONGLET) onglet: string | undefined,
    @CurrentUser() connecte: UtilisateurPublic,
  ): Promise<EtatVerrou> {
    return this.verrous.prendre(
      dto.Table,
      dto.Id,
      lireOnglet(onglet),
      connecte,
    );
  }

  @Post('liberation')
  @HttpCode(204)
  liberer(
    @Body() dto: VerrouDto,
    @Headers(EN_TETE_ONGLET) onglet: string | undefined,
  ): Promise<void> {
    return this.verrous.liberer(dto.Table, dto.Id, lireOnglet(onglet));
  }

  /** Fiche restée bloquée : un administrateur la libère. */
  @Can(AdministrationPolicy, 'administrer')
  @Post('forcage')
  @HttpCode(204)
  forcer(@Body() dto: VerrouDto): Promise<void> {
    return this.verrous.forcer(dto.Table, dto.Id);
  }
}
