import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { EnvoyerDocumentDto } from './dto/envois.dto';
import type { Envoi, PreparationEnvoi } from './envois.service';
import { EnvoisService } from './envois.service';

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
