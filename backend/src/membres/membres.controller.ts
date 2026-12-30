import type { Anniversaires } from './anniversaires.regles';
import { AnniversairesService } from './anniversaires.service';
import { GraphiqueMembresService } from './graphique-membres.service';
import type { TotauxMembres } from './graphique-membres.service';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  AdresseDto,
  ContactDto,
  CreerMembreDto,
  ListerMembresDto,
  ModifierMembreDto,
} from './dto/membres.dto';
import { NATURES_CONTACT, NATURES_INTERACTION } from './membres.regles';
import type {
  Adresse,
  Contact,
  FicheMembre,
  MembreDetail,
  MembreListe,
} from './membres.service';
import { MembresService } from './membres.service';
import { SuppressionMembreService } from './suppression-membre.service';
import { Can } from '@nestjs/authorization';
import { Verrouillee } from '../verrous/verrou.guard';

@Can.Anyone()
@Controller('membres')
export class MembresController {
  constructor(
    private readonly service: MembresService,
    private readonly suppression: SuppressionMembreService,
    private readonly graphique: GraphiqueMembresService,
    private readonly anniversaires: AnniversairesService,
  ) {}

  @Get()
  lister(@Query() dto: ListerMembresDto): Promise<MembreListe[]> {
    return this.service.lister(dto);
  }

  /** Fête du jour et prochain anniversaire des membres actifs. */
  @Get('anniversaires')
  lireAnniversaires(): Promise<Anniversaires> {
    return this.anniversaires.lire();
  }

  /** Liste affichée en détail, pour l'impression et l'export. */
  @Get('details')
  details(@Query() dto: ListerMembresDto): Promise<MembreDetail[]> {
    return this.service.details(dto);
  }

  /** Nouveaux, départs et effectif par saison de gestion, pour le graphique. */
  @Get('totaux-saisons')
  totaux(): Promise<TotauxMembres> {
    return this.graphique.totaux();
  }

  @Get('types-prospect')
  typesProspect(): Promise<string[]> {
    return this.service.typesProspect();
  }

  @Get('natures-contact')
  naturesContact(): string[] {
    return NATURES_CONTACT;
  }

  @Get('natures-interaction')
  naturesInteraction(): string[] {
    return NATURES_INTERACTION;
  }

  @Get(':id')
  lire(@Param('id') id: string): Promise<FicheMembre> {
    return this.service.lire(id);
  }

  @Post()
  creer(@Body() dto: CreerMembreDto): Promise<FicheMembre> {
    return this.service.creer(dto);
  }

  @Verrouillee('Membres')
  @Patch(':id')
  modifier(
    @Param('id') id: string,
    @Body() dto: ModifierMembreDto,
  ): Promise<FicheMembre> {
    return this.service.modifier(id, dto);
  }

  /** Sans retour en arrière : la confirmation est demandée par l'interface. */
  @Verrouillee('Membres')
  @Delete(':id')
  @HttpCode(204)
  supprimer(@Param('id') id: string): Promise<void> {
    return this.suppression.supprimer(id);
  }

  @Verrouillee('Membres')
  @Post(':id/adresses')
  ajouterAdresse(
    @Param('id') id: string,
    @Body() dto: AdresseDto,
  ): Promise<Adresse> {
    return this.service.ajouterAdresse(id, dto);
  }

  @Verrouillee('Membres')
  @Put(':id/adresses/:idAdresse')
  modifierAdresse(
    @Param('id') id: string,
    @Param('idAdresse') idAdresse: string,
    @Body() dto: AdresseDto,
  ): Promise<Adresse> {
    return this.service.modifierAdresse(id, idAdresse, dto);
  }

  @Verrouillee('Membres')
  @Delete(':id/adresses/:idAdresse')
  @HttpCode(204)
  supprimerAdresse(
    @Param('id') id: string,
    @Param('idAdresse') idAdresse: string,
  ): Promise<void> {
    return this.service.supprimerAdresse(id, idAdresse);
  }

  @Verrouillee('Membres')
  @Post(':id/contacts')
  ajouterContact(
    @Param('id') id: string,
    @Body() dto: ContactDto,
  ): Promise<Contact> {
    return this.service.ajouterContact(id, dto);
  }

  @Verrouillee('Membres')
  @Put(':id/contacts/:idContact')
  modifierContact(
    @Param('id') id: string,
    @Param('idContact') idContact: string,
    @Body() dto: ContactDto,
  ): Promise<Contact> {
    return this.service.modifierContact(id, idContact, dto);
  }

  @Verrouillee('Membres')
  @Delete(':id/contacts/:idContact')
  @HttpCode(204)
  supprimerContact(
    @Param('id') id: string,
    @Param('idContact') idContact: string,
  ): Promise<void> {
    return this.service.supprimerContact(id, idContact);
  }
}
