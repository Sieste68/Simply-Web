import { Module } from '@nestjs/common';
import { FacturesModule } from '../factures/factures.module';
import { ParametresModule } from '../parametres/parametres.module';
import { CaisseController } from './caisse.controller';
import { CaisseService } from './caisse.service';
import { VerificationService } from './verification.service';

@Module({
  imports: [ParametresModule, FacturesModule],
  controllers: [CaisseController],
  providers: [CaisseService, VerificationService],
})
export class CaisseModule {}
