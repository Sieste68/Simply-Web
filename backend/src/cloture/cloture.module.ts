import { Module } from '@nestjs/common';
import { FichiersService } from '../fichiers/fichiers.service';
import { ParametresModule } from '../parametres/parametres.module';
import { SceauxModule } from '../sceaux/sceaux.module';
import { ClotureController } from './cloture.controller';
import { ClotureService } from './cloture.service';

@Module({
  imports: [ParametresModule, SceauxModule],
  controllers: [ClotureController],
  providers: [ClotureService, FichiersService],
})
export class ClotureModule {}
