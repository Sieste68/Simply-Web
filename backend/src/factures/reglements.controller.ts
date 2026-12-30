import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Param,
  Post,
  Put,
  StreamableFile,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { enTeteTelechargement } from '../fichiers/fichiers.regles';
import {
  CorrigerReglementDto,
  RetirerReglementDto,
  SaisirReglementDto,
} from './dto/reglements.dto';
import type { FicheFacture } from './factures.service';
import { FacturesService } from './factures.service';
import { RecuService } from './recu.service';
import { ReglementsService } from './reglements.service';
import { Can } from '@nestjs/authorization';
import { PermisEnLectureSeule } from '../licence/permis-lecture-seule.decorator';
import { Verrouillee } from '../verrous/verrou.guard';

/** Règlements, acomptes et reçu ; chaque changement renvoie la facture à jour. */
@Can.Anyone()
@Controller('factures')
export class ReglementsController {
  constructor(
    private readonly factures: FacturesService,
    private readonly reglements: ReglementsService,
    private readonly recus: RecuService,
  ) {}

  /** Déclarée avant `GET /factures/:id`, qui la prendrait pour un identifiant. */
  @Get('imputations')
  imputations(): Promise<string[]> {
    return this.reglements.imputations();
  }

  /** Règlement d'une facture émise ; acompte si elle est encore en brouillon. */
  @Verrouillee('Factures')
  @Post(':id/reglements')
  async ajouter(
    @Param('id') id: string,
    @Body() dto: SaisirReglementDto,
  ): Promise<FicheFacture> {
    await this.reglements.ajouter(id, dto);
    return this.factures.lire(id);
  }

  @Verrouillee('Factures')
  @Put(':id/reglements/:idReglement')
  async corriger(
    @Param('id') id: string,
    @Param('idReglement') idReglement: string,
    @Body() dto: CorrigerReglementDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<FicheFacture> {
    await this.reglements.corriger(id, idReglement, dto, par);
    return this.factures.lire(id);
  }

  /** POST et non DELETE : un motif est exigé. */
  @Verrouillee('Factures')
  @Post(':id/reglements/:idReglement/retrait')
  @HttpCode(200)
  async retirer(
    @Param('id') id: string,
    @Param('idReglement') idReglement: string,
    @Body() dto: RetirerReglementDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<FicheFacture> {
    await this.reglements.retirer(id, idReglement, dto, par);
    return this.factures.lire(id);
  }

  /** Crée le reçu d'une facture payée ; sans effet s'il existe déjà. */
  @PermisEnLectureSeule()
  @Verrouillee('Factures')
  @Post(':id/recu')
  @HttpCode(200)
  async creerRecu(@Param('id') id: string): Promise<FicheFacture> {
    await this.recus.creer(id);
    return this.factures.lire(id);
  }

  @Get(':id/recu')
  @Header('Cache-Control', 'no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  async recu(@Param('id') id: string): Promise<StreamableFile> {
    const { nom, contenu } = await this.recus.pdf(id);
    return new StreamableFile(contenu, {
      type: 'application/pdf',
      disposition: enTeteTelechargement(nom, 'inline'),
    });
  }
}
