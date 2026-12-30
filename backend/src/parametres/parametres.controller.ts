import { Body, Controller, Get, Put } from '@nestjs/common';
import { DelaiInactiviteService } from '../connexion/delai-inactivite.service';
import {
  ModifierAssociationDto,
  ModifierCorrectionsDto,
  ModifierFacturationDto,
  ModifierLettresTypesDto,
  ModifierInactiviteDto,
  ModifierOptionsDto,
} from './dto/parametres.dto';
import { MOYENS_PAIEMENT } from './parametres.regles';
import type {
  Association,
  Corrections,
  Facturation,
  LettresTypes,
  Options,
} from './parametres.service';
import { ParametresService } from './parametres.service';
import { Can } from '@nestjs/authorization';
import { AdministrationPolicy } from '../securite/administration.policy';
import { PermisEnLectureSeule } from '../licence/permis-lecture-seule.decorator';

@Can.Anyone()
// Permis après l'essai sans licence (réglages, sauvegardes, documents déjà enregistrés)
@PermisEnLectureSeule()
@Controller('parametres')
export class ParametresController {
  constructor(
    private readonly parametres: ParametresService,
    private readonly inactivite: DelaiInactiviteService,
  ) {}

  @Get('association')
  lireAssociation(): Promise<Association> {
    return this.parametres.lireAssociation();
  }

  @Can(AdministrationPolicy, 'administrer')
  @Put('association')
  modifierAssociation(
    @Body() dto: ModifierAssociationDto,
  ): Promise<Association> {
    return this.parametres.modifierAssociation(dto);
  }

  @Get('facturation')
  lireFacturation(): Promise<Facturation> {
    return this.parametres.lireFacturation();
  }

  @Can(AdministrationPolicy, 'administrer')
  @Put('facturation')
  modifierFacturation(
    @Body() dto: ModifierFacturationDto,
  ): Promise<Facturation> {
    return this.parametres.modifierFacturation(dto);
  }

  /** Liste de choix de la page Facturation. */
  @Get('moyens-paiement')
  moyensPaiement(): typeof MOYENS_PAIEMENT {
    return MOYENS_PAIEMENT;
  }

  @Get('lettres-types')
  lireLettresTypes(): Promise<LettresTypes> {
    return this.parametres.lireLettresTypes();
  }

  @Can(AdministrationPolicy, 'administrer')
  @Put('lettres-types')
  modifierLettresTypes(
    @Body() dto: ModifierLettresTypesDto,
  ): Promise<LettresTypes> {
    return this.parametres.modifierLettresTypes(dto);
  }

  /** Corrections de la caisse réservées à ceux qui en ont le droit (Contrôle des sceaux). */
  @Get('corrections')
  lireCorrections(): Promise<Corrections> {
    return this.parametres.lireCorrections();
  }

  @Can(AdministrationPolicy, 'administrer')
  @Put('corrections')
  modifierCorrections(
    @Body() dto: ModifierCorrectionsDto,
  ): Promise<Corrections> {
    return this.parametres.modifierCorrections(dto);
  }

  @Get('options')
  lireOptions(): Promise<Options> {
    return this.parametres.lireOptions();
  }

  @Can(AdministrationPolicy, 'administrer')
  @Put('options')
  modifierOptions(@Body() dto: ModifierOptionsDto): Promise<Options> {
    return this.parametres.modifierOptions(dto);
  }

  @Get('inactivite')
  async lireInactivite(): Promise<ModifierInactiviteDto> {
    return { Minutes: await this.inactivite.lire() };
  }

  @Can(AdministrationPolicy, 'administrer')
  @Put('inactivite')
  async modifierInactivite(
    @Body() dto: ModifierInactiviteDto,
  ): Promise<ModifierInactiviteDto> {
    await this.inactivite.modifier(dto.Minutes);
    return this.lireInactivite();
  }
}
