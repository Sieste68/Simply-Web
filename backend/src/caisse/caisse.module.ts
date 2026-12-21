import { Module } from '@nestjs/common';
import { ParametresModule } from '../parametres/parametres.module';
import { CaisseController } from './caisse.controller';
import { CaisseService } from './caisse.service';

@Module({
  imports: [ParametresModule],
  controllers: [CaisseController],
  providers: [CaisseService],
})
export class CaisseModule {}
