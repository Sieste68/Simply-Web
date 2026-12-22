import { Module } from '@nestjs/common';
import { ParametresModule } from '../parametres/parametres.module';
import { BureauController, BureauMembreController } from './bureau.controller';
import { BureauService } from './bureau.service';
import { DocumentsMandatService } from './documents-mandat.service';
import { FichiersService } from '../fichiers/fichiers.service';

@Module({
  imports: [ParametresModule],
  controllers: [BureauController, BureauMembreController],
  providers: [BureauService, DocumentsMandatService, FichiersService],
})
export class BureauModule {}
