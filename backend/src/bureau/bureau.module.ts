import { Module } from '@nestjs/common';
import { ParametresModule } from '../parametres/parametres.module';
import { BureauController } from './bureau.controller';
import { BureauService } from './bureau.service';

@Module({
  imports: [ParametresModule],
  controllers: [BureauController],
  providers: [BureauService],
})
export class BureauModule {}
