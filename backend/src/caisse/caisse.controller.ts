import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { CorrectionCaisse, Mouvement } from './caisse.service';
import { CaisseService } from './caisse.service';
import {
  AnnulerMouvementDto,
  ClasserMouvementDto,
  ListerCaisseDto,
  MouvementDto,
  RetirerMouvementDto,
  VerifierMouvementsDto,
} from './dto/caisse.dto';
import type { ControleCaisse } from './verification.service';
import { VerificationService } from './verification.service';

/** Journal des recettes et des dépenses, tous moyens de paiement confondus. */
@Controller('caisse')
export class CaisseController {
  constructor(
    private readonly service: CaisseService,
    private readonly verification: VerificationService,
  ) {}

  @Get()
  lister(@Query() dto: ListerCaisseDto): Promise<Mouvement[]> {
    return this.service.lister(dto);
  }

  /** Mouvements modifiés ou retirés, du plus récent au plus ancien. */
  @Get('corrections')
  corrections(): Promise<CorrectionCaisse[]> {
    return this.service.corrections();
  }

  /** Contrôle des sceaux, en lecture seule. */
  @Get('sceaux')
  controler(): Promise<ControleCaisse> {
    return this.verification.controler();
  }

  /** Fige les mouvements choisis, sans retour. */
  @Post('verification')
  @HttpCode(204)
  verifier(
    @Body() dto: VerifierMouvementsDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<void> {
    return this.verification.verifier(dto, par);
  }

  @Post()
  creer(@Body() dto: MouvementDto): Promise<Mouvement> {
    return this.service.creer(dto);
  }

  @Put(':id')
  modifier(
    @Param('id') id: string,
    @Body() dto: MouvementDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<Mouvement> {
    return this.service.modifier(id, dto, par);
  }

  /** Pièce et imputation seules : permis aussi pour un mouvement venu d'une facture. */
  @Put(':id/classement')
  classer(
    @Param('id') id: string,
    @Body() dto: ClasserMouvementDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<Mouvement> {
    return this.service.classer(id, dto, par);
  }

  /** Mouvement vérifié : compensé par un mouvement inverse. */
  @Post(':id/annulation')
  @HttpCode(204)
  annuler(
    @Param('id') id: string,
    @Body() dto: AnnulerMouvementDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<void> {
    return this.verification.annuler(id, dto.Motif, par);
  }

  /** POST et non DELETE : un motif est exigé. */
  @Post(':id/retrait')
  @HttpCode(204)
  retirer(
    @Param('id') id: string,
    @Body() dto: RetirerMouvementDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<void> {
    return this.service.retirer(id, dto.Motif, par);
  }
}
