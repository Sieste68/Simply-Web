import { Module } from '@nestjs/common';
import { ConnexionModule } from '../connexion/connexion.module';
import { FichiersService } from '../fichiers/fichiers.service';
import { FichesXDataService } from './fiches-xdata.service';
import { ImagesParametresController } from './images-parametres.controller';
import { ImagesParametresService } from './images-parametres.service';
import { ParametresController } from './parametres.controller';
import { ParametresService } from './parametres.service';
import { RecusFiscauxController } from './recus-fiscaux.controller';
import { RecusFiscauxService } from './recus-fiscaux.service';
import { VeilleFormulairesService } from './veille-formulaires';

@Module({
  imports: [ConnexionModule],
  controllers: [
    ParametresController,
    ImagesParametresController,
    RecusFiscauxController,
  ],
  providers: [
    FichesXDataService,
    ParametresService,
    ImagesParametresService,
    RecusFiscauxService,
    VeilleFormulairesService,
    FichiersService,
  ],
  exports: [
    ParametresService,
    ImagesParametresService,
    RecusFiscauxService,
    FichesXDataService,
  ],
})
export class ParametresModule {}
