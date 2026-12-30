import { Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import type { AnalyseCotisation } from './cotisations.service';
import { CotisationsService } from './cotisations.service';
import { Verrouillee } from '../verrous/verrou.guard';

/** Reçu fiscal d'une cotisation : depuis la facture payée. */
@Can.Anyone()
@Controller('factures')
export class CotisationsController {
  constructor(private readonly service: CotisationsService) {}

  /** Ce que donnerait le reçu (parts par année, problèmes) ; rien n'est enregistré. */
  @Get(':id/cotisation')
  analyser(@Param('id') id: string): Promise<AnalyseCotisation> {
    return this.service.analyser(id);
  }

  /** Crée un don par année de versement ; le reçu se délivre ensuite depuis le don. */
  @Verrouillee('Factures')
  @Post(':id/cotisation')
  @HttpCode(200)
  preparer(@Param('id') id: string): Promise<AnalyseCotisation> {
    return this.service.preparer(id);
  }
}
