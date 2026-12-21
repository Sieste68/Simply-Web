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
  ClasserMouvementDto,
  ListerCaisseDto,
  MouvementDto,
  RetirerMouvementDto,
} from './dto/caisse.dto';

/** Journal des recettes et des dépenses, tous moyens de paiement confondus. */
@Controller('caisse')
export class CaisseController {
  constructor(private readonly service: CaisseService) {}

  @Get()
  lister(@Query() dto: ListerCaisseDto): Promise<Mouvement[]> {
    return this.service.lister(dto);
  }

  /** Mouvements modifiés ou retirés, du plus récent au plus ancien. */
  @Get('corrections')
  corrections(): Promise<CorrectionCaisse[]> {
    return this.service.corrections();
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
