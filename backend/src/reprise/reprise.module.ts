import { Module } from '@nestjs/common';
import { FichiersService } from '../fichiers/fichiers.service';
import { RepriseController } from './reprise.controller';
import { RepriseXDataService } from './reprise-xdata.service';

@Module({
  controllers: [RepriseController],
  providers: [RepriseXDataService, FichiersService],
})
export class RepriseModule {}
