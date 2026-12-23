import { Controller, Get } from '@nestjs/common';
import type { ControleSceaux } from './sceaux.service';
import { SceauxService } from './sceaux.service';
import { Can } from '@nestjs/authorization';

/** Déclaré avant FacturesController, dont `GET /factures/:id` prendrait « sceaux » pour un identifiant. */
@Can.Anyone()
@Controller('factures/sceaux')
export class SceauxController {
  constructor(private readonly service: SceauxService) {}

  /** Lecture seule. */
  @Get()
  controler(): Promise<ControleSceaux> {
    return this.service.controler();
  }
}
