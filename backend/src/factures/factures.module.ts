import { Module } from '@nestjs/common';
import { FichiersService } from '../fichiers/fichiers.service';
import { ParametresModule } from '../parametres/parametres.module';
import { EmissionService } from './emission.service';
import { FacturesController } from './factures.controller';
import { FacturesService } from './factures.service';
import { RecuService } from './recu.service';
import { ReglementsController } from './reglements.controller';
import { ReglementsService } from './reglements.service';

@Module({
  imports: [ParametresModule],
  controllers: [ReglementsController, FacturesController],
  providers: [
    FacturesService,
    EmissionService,
    ReglementsService,
    RecuService,
    FichiersService,
  ],
  // Mêmes calculs, contrôles et PDF pour les devis
  exports: [FacturesService, EmissionService],
})
export class FacturesModule {}
