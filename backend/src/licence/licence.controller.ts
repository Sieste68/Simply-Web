import { Body, Controller, Get, Put } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { AdministrationPolicy } from '../securite/administration.policy';
import { SaisieLicenceDto } from './dto/saisie-licence.dto';
import type { EtatLicence } from './licence.regles';
import { LicenceService } from './licence.service';
import { PermisEnLectureSeule } from './permis-lecture-seule.decorator';

/** État de la licence (tous) et saisie de la clé (administrateurs, permise en lecture seule). */
@Can.Anyone()
@PermisEnLectureSeule()
@Controller('licence')
export class LicenceController {
  constructor(private readonly licence: LicenceService) {}

  @Get()
  etat(): Promise<EtatLicence> {
    return this.licence.etat();
  }

  @Can(AdministrationPolicy, 'administrer')
  @Put()
  enregistrer(
    @Body() dto: SaisieLicenceDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<EtatLicence> {
    return this.licence.enregistrer(dto.Cle, par);
  }
}
