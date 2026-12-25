import { Body, Controller, Get, HttpCode, Post, Put } from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { PermisEnLectureSeule } from '../licence/permis-lecture-seule.decorator';
import { AdministrationPolicy } from '../securite/administration.policy';
import { ModifierPlateformeDto } from './plateforme.dto';
import type { PlateformePublique } from './plateforme.service';
import { PlateformeService } from './plateforme.service';

/** Réglages de la plateforme agréée de facturation électronique ; l'envoi des factures viendra plus tard. */
@Can.Anyone()
// Permis après l'essai sans licence, comme les autres réglages
@PermisEnLectureSeule()
@Controller('parametres/plateforme')
export class PlateformeController {
  constructor(private readonly service: PlateformeService) {}

  @Get()
  lire(): Promise<PlateformePublique> {
    return this.service.lirePublic();
  }

  @Can(AdministrationPolicy, 'administrer')
  @Put()
  modifier(@Body() dto: ModifierPlateformeDto): Promise<PlateformePublique> {
    return this.service.modifier(dto);
  }

  /** Demande un jeton d'accès à la plateforme, rien d'autre (502 avec la raison en cas d'échec). */
  @Can(AdministrationPolicy, 'administrer')
  @Post('test')
  @HttpCode(200)
  tester(): Promise<{ ExpireDans: number | null }> {
    return this.service.tester();
  }
}
