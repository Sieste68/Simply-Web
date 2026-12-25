import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { GroupeDto, MembresGroupeDto } from './groupes.dto';
import type { Groupe, MembreGroupe } from './groupes.service';
import { GroupesService } from './groupes.service';

@Can.Anyone()
@Controller('groupes')
export class GroupesController {
  constructor(private readonly service: GroupesService) {}

  @Get()
  lister(): Promise<Groupe[]> {
    return this.service.lister();
  }

  @Post()
  creer(@Body() dto: GroupeDto): Promise<Groupe> {
    return this.service.creer(dto.Nom);
  }

  @Put(':id')
  renommer(@Param('id') id: string, @Body() dto: GroupeDto): Promise<Groupe> {
    return this.service.renommer(id, dto.Nom);
  }

  @Delete(':id')
  @HttpCode(204)
  supprimer(@Param('id') id: string): Promise<void> {
    return this.service.supprimer(id);
  }

  @Post(':id/duplication')
  dupliquer(@Param('id') id: string, @Body() dto: GroupeDto): Promise<Groupe> {
    return this.service.dupliquer(id, dto.Nom);
  }

  @Get(':id/membres')
  membres(@Param('id') id: string): Promise<MembreGroupe[]> {
    return this.service.membres(id);
  }

  @Post(':id/membres')
  @HttpCode(200)
  ajouter(
    @Param('id') id: string,
    @Body() dto: MembresGroupeDto,
  ): Promise<{ Ajoutes: number }> {
    return this.service.ajouter(id, dto.Membres);
  }

  @Post(':id/membres/retrait')
  @HttpCode(200)
  retirer(
    @Param('id') id: string,
    @Body() dto: MembresGroupeDto,
  ): Promise<{ Retires: number }> {
    return this.service.retirer(id, dto.Membres);
  }
}
