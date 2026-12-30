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
import { enTeteTelechargement } from '../fichiers/fichiers.regles';
import type { DevisAccepte, DevisListe, FicheDevis } from './devis.service';
import { DevisService } from './devis.service';
import {
  CreerDevisDto,
  EmettreDevisDto,
  ListerDevisDto,
  ModifierDevisDto,
} from './dto/devis.dto';
import type { ControleDevis } from './emission-devis.service';
import { EmissionDevisService } from './emission-devis.service';
import { Can } from '@nestjs/authorization';
import { Verrouillee } from '../verrous/verrou.guard';

/** Totaux d'une saisie en cours : `POST /factures/totaux`, même calcul. */
@Can.Anyone()
@Controller('devis')
export class DevisController {
  constructor(
    private readonly service: DevisService,
    private readonly emission: EmissionDevisService,
  ) {}

  @Get()
  lister(@Query() dto: ListerDevisDto): Promise<DevisListe[]> {
    return this.service.lister(dto);
  }

  @Get(':id')
  lire(@Param('id') id: string): Promise<FicheDevis> {
    return this.service.lire(id);
  }

  /** Problèmes et avertissements à montrer avant l'émission. */
  @Get(':id/controle')
  controler(@Param('id') id: string): Promise<ControleDevis> {
    return this.emission.controler(id);
  }

  /** Devis émis : PDF enregistré. Brouillon : épreuve à vérifier, produite à la demande. */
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

  /** Sans retour en arrière. */
  @Verrouillee('Devis')
  @Post(':id/emission')
  @HttpCode(200)
  async emettre(
    @Param('id') id: string,
    @Body() dto: EmettreDevisDto,
  ): Promise<FicheDevis> {
    await this.emission.emettre(id, dto);
    return this.service.lire(id);
  }

  /** Renvoie aussi le brouillon de facture créé. */
  @Verrouillee('Devis')
  @Post(':id/acceptation')
  @HttpCode(200)
  accepter(@Param('id') id: string): Promise<DevisAccepte> {
    return this.service.accepter(id);
  }

  /** Sans retour en arrière. */
  @Verrouillee('Devis')
  @Post(':id/refus')
  @HttpCode(200)
  refuser(@Param('id') id: string): Promise<FicheDevis> {
    return this.service.refuser(id);
  }

  @Post(':id/duplication')
  dupliquer(@Param('id') id: string): Promise<FicheDevis> {
    return this.service.dupliquer(id);
  }

  @Post()
  creer(@Body() dto: CreerDevisDto): Promise<FicheDevis> {
    return this.service.creer(dto);
  }

  @Verrouillee('Devis')
  @Put(':id')
  modifier(
    @Param('id') id: string,
    @Body() dto: ModifierDevisDto,
  ): Promise<FicheDevis> {
    return this.service.modifier(id, dto);
  }

  @Verrouillee('Devis')
  @Delete(':id')
  @HttpCode(204)
  supprimer(@Param('id') id: string): Promise<void> {
    return this.service.supprimer(id);
  }
}
