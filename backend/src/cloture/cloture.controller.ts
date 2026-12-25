import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  StreamableFile,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { enTeteTelechargement } from '../fichiers/fichiers.regles';
import { AdministrationPolicy } from '../securite/administration.policy';
import type { ContenuCloture } from './cloture-pdf';
import type { EtatClotures } from './cloture.service';
import { ClotureService } from './cloture.service';
import { CloturerDto, RouvrirDto } from './dto/cloture.dto';

/** Clôture des exercices : lecture pour tous ; clôture et réouverture par un administrateur. */
@Can.Anyone()
@Controller('clotures')
export class ClotureController {
  constructor(private readonly clotures: ClotureService) {}

  @Get()
  etat(): Promise<EtatClotures> {
    return this.clotures.etat();
  }

  @Get('apercu')
  apercu(): Promise<ContenuCloture> {
    return this.clotures.apercu();
  }

  @Post()
  @HttpCode(200)
  @Can(AdministrationPolicy, 'administrer')
  cloturer(
    @Body() dto: CloturerDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<EtatClotures> {
    return this.clotures.cloturer(dto.Au, par);
  }

  @Post(':id/reouverture')
  @HttpCode(200)
  @Can(AdministrationPolicy, 'administrer')
  rouvrir(
    @Param('id') id: string,
    @Body() dto: RouvrirDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<EtatClotures> {
    return this.clotures.rouvrir(id, dto.Motif, par);
  }

  @Get(':id/pdf')
  async pdf(@Param('id') id: string): Promise<StreamableFile> {
    const { nom, contenu } = await this.clotures.pdf(id);
    return new StreamableFile(contenu, {
      type: 'application/pdf',
      disposition: enTeteTelechargement(nom, 'inline'),
    });
  }
}
