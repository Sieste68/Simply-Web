import { Body, Controller, Get, HttpCode, Post, Put } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { AdministrationPolicy } from '../securite/administration.policy';
import type { Commande } from './commande';
import { CommandeLicenceDto } from './dto/commande-licence.dto';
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

  /** Bon de commande à imprimer, ou à vérifier avant l'envoi. */
  @Get('commande')
  async commande(): Promise<
    Commande & { CopieAssociation: boolean; EmailAssociation: string }
  > {
    return {
      ...(await this.licence.commande()),
      ...(await this.licence.copieProposee()),
    };
  }

  /** Envoi de la commande à l'éditeur par la messagerie de l'association (administrateurs). */
  @Can(AdministrationPolicy, 'administrer')
  @Post('commande')
  @HttpCode(204)
  commander(@Body() dto: CommandeLicenceDto): Promise<void> {
    return this.licence.commander(
      dto.Evolutions,
      dto.Informee,
      dto.CopieAssociation,
    );
  }
}
