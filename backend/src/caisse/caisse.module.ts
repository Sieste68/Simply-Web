import { SceauxModule } from '../sceaux/sceaux.module';
import { Module } from '@nestjs/common';
import { FacturesModule } from '../factures/factures.module';
import { FichiersService } from '../fichiers/fichiers.service';
import { ParametresModule } from '../parametres/parametres.module';
import { CaisseController } from './caisse.controller';
import { CaisseService } from './caisse.service';
import { ImputationsService } from './imputations.service';
import { JustificatifsService } from './justificatifs.service';
import { VerificationService } from './verification.service';

@Module({
  imports: [ParametresModule, SceauxModule, FacturesModule],
  controllers: [CaisseController],
  providers: [
    CaisseService,
    VerificationService,
    JustificatifsService,
    ImputationsService,
    FichiersService,
  ],
  exports: [VerificationService],
})
export class CaisseModule {}
