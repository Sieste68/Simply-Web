import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { PeriodeRecusDto } from '../dons/dto/dons.dto';
import { EnvoyerDocumentDto } from './dto/envois.dto';
import type { Envoi, PreparationEnvoi, RecuAEnvoyer } from './envois.service';
import { EnvoisService } from './envois.service';
import { Can } from '@nestjs/authorization';
import { PermisEnLectureSeule } from '../licence/permis-lecture-seule.decorator';

@Can.Anyone()
// Permis après l'essai sans licence (réglages, sauvegardes, documents déjà enregistrés)
@PermisEnLectureSeule()
@Controller()
export class EnvoisController {
  constructor(private readonly service: EnvoisService) {}

  /** Message proposé et envois déjà faits. */
  @Get('factures/:id/envoi')
  preparerFacture(@Param('id') id: string): Promise<PreparationEnvoi> {
    return this.service.preparer('factures', id);
  }

  @Post('factures/:id/envoi')
  @HttpCode(200)
  envoyerFacture(
    @Param('id') id: string,
    @Body() dto: EnvoyerDocumentDto,
  ): Promise<Envoi[]> {
    return this.service.envoyer('factures', id, dto);
  }

  @Get('devis/:id/envoi')
  preparerDevis(@Param('id') id: string): Promise<PreparationEnvoi> {
    return this.service.preparer('devis', id);
  }

  @Post('devis/:id/envoi')
  @HttpCode(200)
  envoyerDevis(
    @Param('id') id: string,
    @Body() dto: EnvoyerDocumentDto,
  ): Promise<Envoi[]> {
    return this.service.envoyer('devis', id, dto);
  }

  /** Reçus en vigueur d'une période, pour l'envoi groupé (deux segments : `GET dons/:id` ne la capte pas). */
  @Get('dons/recus/envois')
  recusAEnvoyer(
    @Query() { du, au }: PeriodeRecusDto,
  ): Promise<{ MessagerieReglee: boolean; Recus: RecuAEnvoyer[] }> {
    return this.service.recusAEnvoyer(du, au);
  }

  /** Reçu fiscal en vigueur du don (reçu annuel compris). */
  @Get('dons/:id/recu/envoi')
  preparerRecu(@Param('id') id: string): Promise<PreparationEnvoi> {
    return this.service.preparer('recus', id);
  }

  @Post('dons/:id/recu/envoi')
  @HttpCode(200)
  envoyerRecu(
    @Param('id') id: string,
    @Body() dto: EnvoyerDocumentDto,
  ): Promise<Envoi[]> {
    return this.service.envoyer('recus', id, dto);
  }
}
