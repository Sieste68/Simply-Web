import { SceauxModule } from '../sceaux/sceaux.module';
import { Module } from '@nestjs/common';
import { FichiersService } from '../fichiers/fichiers.service';
import { ParametresModule } from '../parametres/parametres.module';
import { EmissionService } from './emission.service';
import { FacturesController } from './factures.controller';
import { FacturesService } from './factures.service';
import { GraphiqueFacturesService } from './graphique.service';
import { RecuService } from './recu.service';
import { ReglementsController } from './reglements.controller';
import { ReglementsService } from './reglements.service';
import { SceauxController } from './sceaux.controller';
import { SceauxService } from './sceaux.service';

@Module({
  imports: [ParametresModule, SceauxModule],
  controllers: [SceauxController, ReglementsController, FacturesController],
  providers: [
    FacturesService,
    EmissionService,
    ReglementsService,
    RecuService,
    SceauxService,
    GraphiqueFacturesService,
    FichiersService,
  ],
  // Mêmes calculs, contrôles et PDF pour les devis ; règlements annulés depuis la caisse
  exports: [FacturesService, EmissionService, ReglementsService],
})
export class FacturesModule {}
