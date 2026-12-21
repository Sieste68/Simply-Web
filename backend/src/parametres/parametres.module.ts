import { Module } from '@nestjs/common';
import { ConnexionModule } from '../connexion/connexion.module';
import { FichiersService } from '../fichiers/fichiers.service';
import { FichesXDataService } from './fiches-xdata.service';
import { ImagesParametresController } from './images-parametres.controller';
import { ImagesParametresService } from './images-parametres.service';
import { ParametresController } from './parametres.controller';
import { ParametresService } from './parametres.service';

@Module({
  imports: [ConnexionModule],
  controllers: [ParametresController, ImagesParametresController],
  providers: [
    FichesXDataService,
    ParametresService,
    ImagesParametresService,
    FichiersService,
  ],
  exports: [ParametresService, ImagesParametresService],
})
export class ParametresModule {}
