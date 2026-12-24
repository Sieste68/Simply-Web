import { Body, Controller, Get, Put } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { ModifierRecusFiscauxDto } from './dto/recus-fiscaux.dto';
import { TYPES_ORGANISME } from './organismes';
import type { RecusFiscaux } from './recus-fiscaux.service';
import { RecusFiscauxService } from './recus-fiscaux.service';
import { Can } from '@nestjs/authorization';
import { AdministrationPolicy } from '../securite/administration.policy';
import { PermisEnLectureSeule } from '../licence/permis-lecture-seule.decorator';

/** Réglages imprimés sur les reçus fiscaux des dons. */
@Can.Anyone()
// Permis après l'essai sans licence (réglages, sauvegardes, documents déjà enregistrés)
@PermisEnLectureSeule()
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

  @Can(AdministrationPolicy, 'administrer')
  @Put()
  modifier(
    @Body() dto: ModifierRecusFiscauxDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<RecusFiscaux> {
    return this.recus.modifier(dto, par);
  }
}
