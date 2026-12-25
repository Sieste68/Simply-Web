import { Module } from '@nestjs/common';
import { ChiffrementService } from '../chiffrement/chiffrement.service';
import { FacturesModule } from '../factures/factures.module';
import { FichiersService } from '../fichiers/fichiers.service';
import { ParametresModule } from '../parametres/parametres.module';
import { SceauxModule } from '../sceaux/sceaux.module';
import { RepriseController } from './reprise.controller';
import { RepriseService } from './reprise.service';

@Module({
  imports: [FacturesModule, ParametresModule, SceauxModule],
  controllers: [RepriseController],
  providers: [RepriseService, FichiersService, ChiffrementService],
})
export class RepriseModule {}
