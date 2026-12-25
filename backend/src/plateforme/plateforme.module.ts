import { Module } from '@nestjs/common';
import { ChiffrementService } from '../chiffrement/chiffrement.service';
import { FichesXDataService } from '../parametres/fiches-xdata.service';
import { PlateformeController } from './plateforme.controller';
import { PlateformeService } from './plateforme.service';

@Module({
  controllers: [PlateformeController],
  providers: [ChiffrementService, FichesXDataService, PlateformeService],
})
export class PlateformeModule {}
