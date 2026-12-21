import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  CalculerFactureDto,
  CreerFactureDto,
  ListerFacturesDto,
  ModifierFactureDto,
} from './dto/factures.dto';
import type {
  FactureListe,
  FicheFacture,
  TotauxEuros,
} from './factures.service';
import { FacturesService } from './factures.service';

@Controller('factures')
export class FacturesController {
  constructor(private readonly service: FacturesService) {}

  @Get()
  lister(@Query() dto: ListerFacturesDto): Promise<FactureListe[]> {
    return this.service.lister(dto);
  }

  /** Totaux d'une saisie en cours ; rien n'est enregistré. */
  @Post('totaux')
  @HttpCode(200)
  totaux(@Body() dto: CalculerFactureDto): Promise<TotauxEuros> {
    return this.service.totaux(dto);
  }

  @Get(':id')
  lire(@Param('id') id: string): Promise<FicheFacture> {
    return this.service.lire(id);
  }

  @Post()
  creer(@Body() dto: CreerFactureDto): Promise<FicheFacture> {
    return this.service.creer(dto);
  }

  @Put(':id')
  modifier(
    @Param('id') id: string,
    @Body() dto: ModifierFactureDto,
  ): Promise<FicheFacture> {
    return this.service.modifier(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  supprimer(@Param('id') id: string): Promise<void> {
    return this.service.supprimer(id);
  }
}
