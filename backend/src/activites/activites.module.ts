import { Module } from '@nestjs/common';
import { ParametresModule } from '../parametres/parametres.module';
import { ActivitesController } from './activites.controller';
import { ActivitesService } from './activites.service';

@Module({
  imports: [ParametresModule],
  controllers: [ActivitesController],
  providers: [ActivitesService],
})
export class ActivitesModule {}
