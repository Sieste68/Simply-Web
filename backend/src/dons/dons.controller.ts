import { GraphiqueDonsService } from './graphique-dons.service';
import type { TotauxDons } from './graphique-dons.service';
import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
  StreamableFile,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { enTeteTelechargement } from '../fichiers/fichiers.regles';
import type { Don } from './dons.service';
import { DonsService } from './dons.service';
import { RecusService } from './recus.service';
import type { ControleRecus } from './sceaux-recus.service';
import { SceauxRecusService } from './sceaux-recus.service';
import type { GroupeRecu, LigneRegistre, Recapitulatif } from './recus.service';
import {
  AnnulerDonDto,
  ApercuGroupeDto,
  DonDto,
  ListerDonsDto,
  PeriodeRecusDto,
  RecuGroupeDto,
  RetirerDonDto,
} from './dto/dons.dto';
import { Can } from '@nestjs/authorization';
import { Verrouillee } from '../verrous/verrou.guard';

@Can.Anyone()
@Controller('dons')
export class DonsController {
  constructor(
    private readonly dons: DonsService,
    private readonly recus: RecusService,
    private readonly sceaux: SceauxRecusService,
    private readonly graphique: GraphiqueDonsService,
  ) {}

  @Get()
  lister(@Query() dto: ListerDonsDto): Promise<Don[]> {
    return this.dons.lister(dto);
  }

  /** Déclarée avant `:id`, qui la prendrait sinon pour un identifiant. */
  @Get('imputation-proposee')
  imputationProposee(): Promise<{ CodeImputation: string }> {
    return this.dons.imputationProposee();
  }

  /** Reçu annuel ou par période : dons sans reçu, réunis par donateur. */
  @Get('recus-periode')
  groupes(@Query() dto: PeriodeRecusDto): Promise<GroupeRecu[]> {
    return this.recus.groupes(dto.du, dto.au);
  }

  /** Totaux par saison de gestion et par nature, pour le graphique. */
  @Get('totaux-saisons')
  totaux(): Promise<TotauxDons> {
    return this.graphique.totaux();
  }

  /** Contrôle des sceaux des reçus fiscaux, en lecture seule. */
  @Get('sceaux')
  controlerSceaux(): Promise<ControleRecus> {
    return this.sceaux.controler();
  }

  /** Reçus émis pendant la période, annulés compris, dans l'ordre des numéros. */
  @Get('registre-recus')
  registre(@Query() dto: PeriodeRecusDto): Promise<LigneRegistre[]> {
    return this.recus.registre(dto.du, dto.au);
  }

  /** Chiffres de la déclaration annuelle des dons (article 222 bis du CGI). */
  @Get('recapitulatif')
  recapitulatif(@Query() dto: PeriodeRecusDto): Promise<Recapitulatif> {
    return this.recus.recapitulatif(dto.du, dto.au);
  }

  @Get('recus-periode/apercu')
  @Header('Cache-Control', 'no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  async apercuGroupe(@Query() dto: ApercuGroupeDto): Promise<StreamableFile> {
    return new StreamableFile(await this.recus.apercu(dto.dons), {
      type: 'application/pdf',
      disposition: enTeteTelechargement('Reçu fiscal (spécimen).pdf', 'inline'),
    });
  }

  @Post('recus-periode')
  @HttpCode(200)
  emettreGroupe(
    @Body() dto: RecuGroupeDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<{ Numero: string }> {
    return this.recus.emettreGroupe(dto.Dons, par);
  }

  @Get(':id')
  lire(@Param('id') id: string): Promise<Don> {
    return this.dons.lire(id);
  }

  @Post()
  creer(@Body() dto: DonDto): Promise<Don> {
    return this.dons.creer(dto);
  }

  @Verrouillee('Dons')
  @Put(':id')
  modifier(
    @Param('id') id: string,
    @Body() dto: DonDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<Don> {
    return this.dons.modifier(id, dto, par);
  }

  /** POST et non DELETE : un motif est exigé. */
  @Verrouillee('Dons')
  @Post(':id/retrait')
  @HttpCode(204)
  retirer(
    @Param('id') id: string,
    @Body() dto: RetirerDonDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<void> {
    return this.dons.retirer(id, dto.Motif, par);
  }

  /** Mouvement de caisse déjà vérifié : compensé par un mouvement inverse. */
  @Verrouillee('Dons')
  @Post(':id/annulation')
  @HttpCode(200)
  annuler(
    @Param('id') id: string,
    @Body() dto: AnnulerDonDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<Don> {
    return this.dons.annuler(id, dto.Motif, par);
  }

  /** Ce qui empêcherait le reçu fiscal, à montrer avant de le délivrer. */
  @Get(':id/recu/controle')
  controle(
    @Param('id') id: string,
  ): Promise<{ Problemes: string[]; Apercu: boolean }> {
    return this.recus.controle(id);
  }

  /** Aperçu du reçu fiscal, marqué « SPÉCIMEN », sans numéro. */
  @Get(':id/recu/apercu')
  @Header('Cache-Control', 'no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  async apercu(@Param('id') id: string): Promise<StreamableFile> {
    return new StreamableFile(await this.recus.apercu([id]), {
      type: 'application/pdf',
      disposition: enTeteTelechargement('Reçu fiscal (spécimen).pdf', 'inline'),
    });
  }

  @Verrouillee('Dons')
  @Post(':id/recu')
  @HttpCode(200)
  emettre(
    @Param('id') id: string,
    @CurrentUser('Initiales') par: string,
  ): Promise<Don> {
    return this.recus.emettre(id, par);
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

  @Verrouillee('Dons')
  @Post(':id/recu/annulation')
  @HttpCode(200)
  annulerRecu(
    @Param('id') id: string,
    @Body() dto: AnnulerDonDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<Don> {
    return this.recus.annuler(id, dto.Motif, par);
  }
}
