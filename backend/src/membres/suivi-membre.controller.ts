import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { InteractionDto } from './dto/interaction.dto';
import { RibDto } from './dto/rib.dto';
import type { Interaction } from './interactions.service';
import { InteractionsService } from './interactions.service';
import type { Rib } from './rib.service';
import { RibService } from './rib.service';
import { Can } from '@nestjs/authorization';
import { Verrouillee } from '../verrous/verrou.guard';

/** RIB et suivi des contacts d'un membre. */
@Can.Anyone()
@Controller('membres/:id')
export class SuiviMembreController {
  constructor(
    private readonly rib: RibService,
    private readonly interactions: InteractionsService,
  ) {}

  /** RIB en clair : seulement à l'ouverture du cadenas, jamais gardé en cache. */
  @Get('rib')
  @Header('Cache-Control', 'no-store')
  lireRib(@Param('id') id: string): Promise<Rib> {
    return this.rib.lire(id);
  }

  @Verrouillee('Membres')
  @Put('rib')
  @HttpCode(204)
  enregistrerRib(@Param('id') id: string, @Body() dto: RibDto): Promise<void> {
    return this.rib.enregistrer(id, dto);
  }

  @Verrouillee('Membres')
  @Delete('rib')
  @HttpCode(204)
  supprimerRib(@Param('id') id: string): Promise<void> {
    return this.rib.supprimer(id);
  }

  @Get('interactions')
  lister(@Param('id') id: string): Promise<Interaction[]> {
    return this.interactions.lister(id);
  }

  @Verrouillee('Membres')
  @Post('interactions')
  ajouter(
    @Param('id') id: string,
    @Body() dto: InteractionDto,
  ): Promise<Interaction> {
    return this.interactions.ajouter(id, dto);
  }

  @Verrouillee('Membres')
  @Put('interactions/:idInteraction')
  modifier(
    @Param('id') id: string,
    @Param('idInteraction') idInteraction: string,
    @Body() dto: InteractionDto,
  ): Promise<Interaction> {
    return this.interactions.modifier(id, idInteraction, dto);
  }

  @Verrouillee('Membres')
  @Delete('interactions/:idInteraction')
  @HttpCode(204)
  supprimer(
    @Param('id') id: string,
    @Param('idInteraction') idInteraction: string,
  ): Promise<void> {
    return this.interactions.supprimer(id, idInteraction);
  }
}
