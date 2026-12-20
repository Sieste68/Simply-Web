import { Module } from '@nestjs/common';
import { ConnexionModule } from '../connexion/connexion.module';
import { FichesXDataService } from './fiches-xdata.service';
import { ParametresController } from './parametres.controller';
import { ParametresService } from './parametres.service';

@Module({
  imports: [ConnexionModule],
  controllers: [ParametresController],
  providers: [FichesXDataService, ParametresService],
  exports: [ParametresService],
})
export class ParametresModule {}
