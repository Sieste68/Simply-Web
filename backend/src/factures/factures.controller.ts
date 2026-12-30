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
  Query,
  StreamableFile,
} from '@nestjs/common';
import {
  AnnulerFactureDto,
  CalculerFactureDto,
  CreerFactureDto,
  DeduireAcomptesDto,
  EmettreFactureDto,
  ListerFacturesDto,
  ModifierFactureDto,
} from './dto/factures.dto';
import { enTeteTelechargement } from '../fichiers/fichiers.regles';
import type { ControleAvoir, ControleFacture } from './emission.service';
import { EmissionService } from './emission.service';
import type {
  AcompteDeduit,
  FactureListe,
  FicheFacture,
  TotauxEuros,
  TVAARevoir,
} from './factures.service';
import { FacturesService } from './factures.service';
import type { TotauxFactures } from './graphique.service';
import { GraphiqueFacturesService } from './graphique.service';
import { Can } from '@nestjs/authorization';
import { PermisEnLectureSeule } from '../licence/permis-lecture-seule.decorator';
import { Verrouillee } from '../verrous/verrou.guard';

@Can.Anyone()
@Controller('factures')
export class FacturesController {
  constructor(
    private readonly service: FacturesService,
    private readonly emission: EmissionService,
    private readonly graphique: GraphiqueFacturesService,
  ) {}

  @Get()
  lister(@Query() dto: ListerFacturesDto): Promise<FactureListe[]> {
    return this.service.lister(dto);
  }

  /** Totaux d'une saisie en cours ; rien n'est enregistré. */
  @PermisEnLectureSeule()
  @Post('totaux')
  @HttpCode(200)
  totaux(@Body() dto: CalculerFactureDto): Promise<TotauxEuros> {
    return this.service.totaux(dto);
  }

  /** Ce que le régime de TVA actuel ne permet pas de facturer tel quel. */
  @Get('tva-a-revoir')
  tvaARevoir(): Promise<TVAARevoir> {
    return this.service.tvaARevoir();
  }

  /** Facturé, payé et reste par saison, facturé par activité. */
  @Get('totaux-saisons')
  totauxSaisons(): Promise<TotauxFactures> {
    return this.graphique.totaux();
  }

  @Get(':id')
  lire(@Param('id') id: string): Promise<FicheFacture> {
    return this.service.lire(id);
  }

  /** Problèmes et avertissements à montrer avant l'émission. */
  @Get(':id/controle')
  controler(@Param('id') id: string): Promise<ControleFacture> {
    return this.emission.controler(id);
  }

  /** Facture émise : PDF Factur-X enregistré. Brouillon : épreuve à vérifier, produite à la demande. */
  @Get(':id/pdf')
  @Header('Cache-Control', 'no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  async pdf(@Param('id') id: string): Promise<StreamableFile> {
    const { nom, contenu } = await this.emission.pdf(id);
    return new StreamableFile(contenu, {
      type: 'application/pdf',
      disposition: enTeteTelechargement(nom, 'inline'),
    });
  }

  /** Sans retour en arrière : une facture émise s'annule par un avoir. */
  @Verrouillee('Factures')
  @Post(':id/emission')
  @HttpCode(200)
  async emettre(
    @Param('id') id: string,
    @Body() dto: EmettreFactureDto,
  ): Promise<FicheFacture> {
    await this.emission.emettre(id, dto);
    return this.service.lire(id);
  }

  @Get(':id/avoir/controle')
  controlerAvoir(@Param('id') id: string): Promise<ControleAvoir> {
    return this.emission.controlerAvoir(id);
  }

  /** Annule la facture, sans retour en arrière ; renvoie l'avoir émis. */
  @Verrouillee('Factures')
  @Post(':id/avoir')
  async annuler(
    @Param('id') id: string,
    @Body() dto: AnnulerFactureDto,
  ): Promise<FicheFacture> {
    return this.service.lire(await this.emission.annuler(id, dto));
  }

  /** Nouveau brouillon à partir d'une facture annulée. */
  @Verrouillee('Factures')
  @Post(':id/refaire')
  refaire(@Param('id') id: string): Promise<FicheFacture> {
    return this.service.refaire(id);
  }

  /** Factures d'acompte que ce brouillon peut déduire (cadre S4), celles déjà choisies comprises. */
  @Get(':id/acomptes-deductibles')
  deductibles(@Param('id') id: string): Promise<AcompteDeduit[]> {
    return this.service.deductibles(id);
  }

  /** Remplace la liste des factures d'acompte déduites dans le brouillon. */
  @Verrouillee('Factures')
  @Put(':id/acomptes-deduits')
  deduire(
    @Param('id') id: string,
    @Body() dto: DeduireAcomptesDto,
  ): Promise<FicheFacture> {
    return this.service.deduire(id, dto.Factures);
  }

  @Post()
  creer(@Body() dto: CreerFactureDto): Promise<FicheFacture> {
    return this.service.creer(dto);
  }

  @Verrouillee('Factures')
  @Put(':id')
  modifier(
    @Param('id') id: string,
    @Body() dto: ModifierFactureDto,
  ): Promise<FicheFacture> {
    return this.service.modifier(id, dto);
  }

  @Verrouillee('Factures')
  @Delete(':id')
  @HttpCode(204)
  supprimer(@Param('id') id: string): Promise<void> {
    return this.service.supprimer(id);
  }
}
