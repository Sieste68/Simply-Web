import { Module } from '@nestjs/common';
import { CaisseModule } from '../caisse/caisse.module';
import { ParametresModule } from '../parametres/parametres.module';
import { DonsController } from './dons.controller';
import { DonsService } from './dons.service';
import { RecusService } from './recus.service';
import { FichiersService } from '../fichiers/fichiers.service';

@Module({
  imports: [ParametresModule, CaisseModule],
  controllers: [DonsController],
  providers: [DonsService, RecusService, FichiersService],
})
export class DonsModule {}
