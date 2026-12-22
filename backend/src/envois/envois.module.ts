import { Module } from '@nestjs/common';
import { DevisModule } from '../devis/devis.module';
import { DonsModule } from '../dons/dons.module';
import { FacturesModule } from '../factures/factures.module';
import { MessagerieModule } from '../messagerie/messagerie.module';
import { ParametresModule } from '../parametres/parametres.module';
import { EnvoisController } from './envois.controller';
import { EnvoisService } from './envois.service';

@Module({
  imports: [
    ParametresModule,
    MessagerieModule,
    FacturesModule,
    DevisModule,
    DonsModule,
  ],
  controllers: [EnvoisController],
  providers: [EnvoisService],
})
export class EnvoisModule {}
