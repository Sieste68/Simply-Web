import { GraphiqueDonsService } from './graphique-dons.service';
import { SceauxModule } from '../sceaux/sceaux.module';
import { Module } from '@nestjs/common';
import { CaisseModule } from '../caisse/caisse.module';
import { ParametresModule } from '../parametres/parametres.module';
import { CotisationsController } from './cotisations.controller';
import { CotisationsService } from './cotisations.service';
import { DonsController } from './dons.controller';
import { DonsService } from './dons.service';
import { RecusService } from './recus.service';
import { SceauxRecusService } from './sceaux-recus.service';
import { FichiersService } from '../fichiers/fichiers.service';

@Module({
  imports: [ParametresModule, SceauxModule, CaisseModule],
  controllers: [DonsController, CotisationsController],
  providers: [
    DonsService,
    CotisationsService,
    RecusService,
    SceauxRecusService,
    GraphiqueDonsService,
    FichiersService,
  ],
  exports: [DonsService, RecusService],
})
export class DonsModule {}
