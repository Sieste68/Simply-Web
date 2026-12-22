import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import {
  DeclarationDto,
  FonctionDto,
  MandatDto,
  NouveauMandatDto,
  PersonneDto,
} from './bureau.dto';
import type {
  Candidat,
  FicheMandat,
  ListeDirigeants,
  Mandat,
} from './bureau.service';
import { BureauService } from './bureau.service';

/** Bureau ou comité de direction : mandats et personnes qui y ont une fonction. */
@Controller('bureau')
export class BureauController {
  constructor(private readonly service: BureauService) {}

  @Get()
  lister(): Promise<Mandat[]> {
    return this.service.lister();
  }

  /** Fonctions proposées, puis celles déjà saisies librement. */
  @Get('fonctions')
  fonctions(): Promise<string[]> {
    return this.service.fonctions();
  }

  /** Nouveau mandat recopié du plus récent. */
  @Post('nouveau')
  nouveau(@Body() dto: NouveauMandatDto): Promise<FicheMandat> {
    return this.service.nouveau(dto);
  }

  @Get(':id')
  lire(@Param('id') id: string): Promise<FicheMandat> {
    return this.service.lire(id);
  }

  @Post()
  creer(@Body() dto: MandatDto): Promise<FicheMandat> {
    return this.service.creer(dto);
  }

  @Put(':id')
  modifier(
    @Param('id') id: string,
    @Body() dto: MandatDto,
  ): Promise<FicheMandat> {
    return this.service.modifier(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  supprimer(@Param('id') id: string): Promise<void> {
    return this.service.supprimer(id);
  }

  @Get(':id/candidats')
  candidats(@Param('id') id: string): Promise<Candidat[]> {
    return this.service.candidats(id);
  }

  @Post(':id/personnes')
  ajouterPersonne(
    @Param('id') id: string,
    @Body() dto: PersonneDto,
  ): Promise<FicheMandat> {
    return this.service.ajouterPersonne(id, dto);
  }

  @Put(':id/personnes/:idPersonne')
  modifierPersonne(
    @Param('id') id: string,
    @Param('idPersonne') idPersonne: string,
    @Body() dto: FonctionDto,
  ): Promise<FicheMandat> {
    return this.service.modifierPersonne(id, idPersonne, dto);
  }

  /** Informations à déclarer pour cette personne (profession, nationalité, domicile, naissance). */
  @Put(':id/personnes/:idPersonne/declaration')
  modifierDeclaration(
    @Param('id') id: string,
    @Param('idPersonne') idPersonne: string,
    @Body() dto: DeclarationDto,
  ): Promise<FicheMandat> {
    return this.service.modifierDeclaration(id, idPersonne, dto);
  }

  /** Liste des personnes chargées de l'administration, à joindre à la déclaration. */
  @Get(':id/dirigeants')
  dirigeants(@Param('id') id: string): Promise<ListeDirigeants> {
    return this.service.listeDirigeants(id);
  }

  @Delete(':id/personnes/:idPersonne')
  retirerPersonne(
    @Param('id') id: string,
    @Param('idPersonne') idPersonne: string,
  ): Promise<FicheMandat> {
    return this.service.retirerPersonne(id, idPersonne);
  }
}
