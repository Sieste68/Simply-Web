import { Module } from '@nestjs/common';
import { FichesXDataService } from '../parametres/fiches-xdata.service';
import { PreferencesController } from './preferences.controller';

@Module({
  controllers: [PreferencesController],
  providers: [FichesXDataService],
})
export class PreferencesModule {}
