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
  AjouterParticipationDto,
  CandidatsDto,
  InscrireMembresDto,
  ModifierParticipationDto,
  PresenceDto,
  RetirerParticipationsDto,
} from './dto/participations.dto';
import type {
  Candidat,
  Participant,
  ParticipationMembre,
} from './participations.service';
import { ParticipationsService } from './participations.service';
import { Can } from '@nestjs/authorization';
import { Verrouillee } from '../verrous/verrou.guard';

/** Participants d'une activité : inscription en masse et présences. */
@Can.Anyone()
@Controller('activites/:id')
export class ParticipationsActiviteController {
  constructor(private readonly service: ParticipationsService) {}

  @Get('participations')
  participants(@Param('id') id: string): Promise<Participant[]> {
    return this.service.participants(id);
  }

  @Get('candidats')
  candidats(
    @Param('id') id: string,
    @Query() dto: CandidatsDto,
  ): Promise<Candidat[]> {
    return this.service.candidats(id, dto);
  }

  @Post('participations')
  async inscrire(
    @Param('id') id: string,
    @Body() dto: InscrireMembresDto,
  ): Promise<{ Inscrits: number }> {
    return { Inscrits: await this.service.inscrire(id, dto.Membres) };
  }

  @Post('participations/retirer')
  @HttpCode(204)
  retirer(
    @Param('id') id: string,
    @Body() dto: RetirerParticipationsDto,
  ): Promise<void> {
    return this.service.retirer(id, dto.Participations);
  }

  @Put('participations/presence')
  @HttpCode(204)
  presence(@Param('id') id: string, @Body() dto: PresenceDto): Promise<void> {
    return this.service.marquerPresence(id, dto.Participations, dto.Present);
  }
}

/** Onglet Activités de la fiche membre. */
@Can.Anyone()
@Controller('membres/:id/participations')
export class ParticipationsMembreController {
  constructor(private readonly service: ParticipationsService) {}

  @Get()
  lister(
    @Param('id') id: string,
  ): Promise<{ Participations: ParticipationMembre[]; NbAbsences: number }> {
    return this.service.duMembre(id);
  }

  @Verrouillee('Membres')
  @Post()
  @HttpCode(204)
  ajouter(
    @Param('id') id: string,
    @Body() dto: AjouterParticipationDto,
  ): Promise<void> {
    return this.service.ajouter(id, dto);
  }

  @Verrouillee('Membres')
  @Put(':idParticipation')
  @HttpCode(204)
  modifier(
    @Param('id') id: string,
    @Param('idParticipation') idParticipation: string,
    @Body() dto: ModifierParticipationDto,
  ): Promise<void> {
    return this.service.modifier(id, idParticipation, dto);
  }

  @Verrouillee('Membres')
  @Delete(':idParticipation')
  @HttpCode(204)
  supprimer(
    @Param('id') id: string,
    @Param('idParticipation') idParticipation: string,
  ): Promise<void> {
    return this.service.supprimer(id, idParticipation);
  }
}
