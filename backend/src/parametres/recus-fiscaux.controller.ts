import { Body, Controller, Get, Put } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { ModifierRecusFiscauxDto } from './dto/recus-fiscaux.dto';
import { TYPES_ORGANISME } from './organismes';
import type { RecusFiscaux } from './recus-fiscaux.service';
import { RecusFiscauxService } from './recus-fiscaux.service';

/** Réglages imprimés sur les reçus fiscaux des dons. */
@Controller('parametres/recus-fiscaux')
export class RecusFiscauxController {
  constructor(private readonly recus: RecusFiscauxService) {}

  @Get()
  lire(): Promise<RecusFiscaux> {
    return this.recus.lire();
  }

  @Get('organismes')
  organismes(): typeof TYPES_ORGANISME {
    return TYPES_ORGANISME;
  }

  @Put()
  modifier(
    @Body() dto: ModifierRecusFiscauxDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<RecusFiscaux> {
    return this.recus.modifier(dto, par);
  }
}
