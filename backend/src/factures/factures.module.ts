import { Module } from '@nestjs/common';
import { FichiersService } from '../fichiers/fichiers.service';
import { ParametresModule } from '../parametres/parametres.module';
import { EmissionService } from './emission.service';
import { FacturesController } from './factures.controller';
import { FacturesService } from './factures.service';

@Module({
  imports: [ParametresModule],
  controllers: [FacturesController],
  providers: [FacturesService, EmissionService, FichiersService],
})
export class FacturesModule {}
