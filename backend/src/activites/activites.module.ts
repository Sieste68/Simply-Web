import { Module } from '@nestjs/common';
import { ParametresModule } from '../parametres/parametres.module';
import { ActivitesController } from './activites.controller';
import { ActivitesService } from './activites.service';
import {
  ParticipationsActiviteController,
  ParticipationsMembreController,
} from './participations.controller';
import { ParticipationsService } from './participations.service';

@Module({
  imports: [ParametresModule],
  controllers: [
    ActivitesController,
    ParticipationsActiviteController,
    ParticipationsMembreController,
  ],
  providers: [ActivitesService, ParticipationsService],
})
export class ActivitesModule {}
