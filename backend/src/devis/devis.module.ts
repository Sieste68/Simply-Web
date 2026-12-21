import { Module } from '@nestjs/common';
import { FacturesModule } from '../factures/factures.module';
import { FichiersService } from '../fichiers/fichiers.service';
import { ParametresModule } from '../parametres/parametres.module';
import { DevisController } from './devis.controller';
import { DevisService } from './devis.service';
import { EmissionDevisService } from './emission-devis.service';

@Module({
  imports: [ParametresModule, FacturesModule],
  controllers: [DevisController],
  providers: [DevisService, EmissionDevisService, FichiersService],
  exports: [DevisService, EmissionDevisService],
})
export class DevisModule {}
