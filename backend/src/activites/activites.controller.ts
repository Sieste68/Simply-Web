import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import type { Activite } from './activites.service';
import { ActivitesService } from './activites.service';
import { ActiviteDto, ListerActivitesDto } from './dto/activites.dto';
import { Can } from '@nestjs/authorization';
import { Verrouillee } from '../verrous/verrou.guard';

@Can.Anyone()
@Controller('activites')
export class ActivitesController {
  constructor(private readonly service: ActivitesService) {}

  @Get()
  lister(@Query() dto: ListerActivitesDto): Promise<Activite[]> {
    return this.service.lister(dto);
  }

  @Get(':id')
  lire(@Param('id') id: string): Promise<Activite> {
    return this.service.lire(id);
  }

  @Post()
  creer(@Body() dto: ActiviteDto): Promise<Activite> {
    return this.service.creer(dto);
  }

  @Verrouillee('Activites')
  @Put(':id')
  modifier(
    @Param('id') id: string,
    @Body() dto: ActiviteDto,
  ): Promise<Activite> {
    return this.service.modifier(id, dto);
  }

  /** `participations` : nombre de participations dont la suppression est confirmée. */
  @Verrouillee('Activites')
  @Delete(':id')
  @HttpCode(204)
  supprimer(
    @Param('id') id: string,
    @Query('participations', new DefaultValuePipe(0), ParseIntPipe)
    participations: number,
  ): Promise<void> {
    return this.service.supprimer(id, participations);
  }
}
