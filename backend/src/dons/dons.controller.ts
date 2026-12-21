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
import type { Don } from './dons.service';
import { DonsService } from './dons.service';
import {
  AnnulerDonDto,
  DonDto,
  ListerDonsDto,
  RetirerDonDto,
} from './dto/dons.dto';

@Controller('dons')
export class DonsController {
  constructor(private readonly dons: DonsService) {}

  @Get()
  lister(@Query() dto: ListerDonsDto): Promise<Don[]> {
    return this.dons.lister(dto);
  }

  @Get(':id')
  lire(@Param('id') id: string): Promise<Don> {
    return this.dons.lire(id);
  }

  @Post()
  creer(@Body() dto: DonDto): Promise<Don> {
    return this.dons.creer(dto);
  }

  @Put(':id')
  modifier(
    @Param('id') id: string,
    @Body() dto: DonDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<Don> {
    return this.dons.modifier(id, dto, par);
  }

  /** POST et non DELETE : un motif est exigé. */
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
  @Post(':id/annulation')
  @HttpCode(200)
  annuler(
    @Param('id') id: string,
    @Body() dto: AnnulerDonDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<Don> {
    return this.dons.annuler(id, dto.Motif, par);
  }
}
