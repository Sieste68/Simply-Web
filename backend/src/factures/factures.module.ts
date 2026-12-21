import { Module } from '@nestjs/common';
import { ParametresModule } from '../parametres/parametres.module';
import { FacturesController } from './factures.controller';
import { FacturesService } from './factures.service';

@Module({
  imports: [ParametresModule],
  controllers: [FacturesController],
  providers: [FacturesService],
})
export class FacturesModule {}
