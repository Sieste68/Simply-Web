import { Module } from '@nestjs/common';
import { MessagerieModule } from '../messagerie/messagerie.module';
import { ParametresModule } from '../parametres/parametres.module';
import { BureauController, BureauMembreController } from './bureau.controller';
import { BureauService } from './bureau.service';
import { ConvocationController } from './convocation.controller';
import { JETON_RYTHME, RYTHME } from './convocation.regles';
import { ConvocationService } from './convocation.service';
import { DocumentsMandatService } from './documents-mandat.service';
import { FichiersService } from '../fichiers/fichiers.service';

@Module({
  imports: [ParametresModule, MessagerieModule],
  controllers: [
    BureauController,
    BureauMembreController,
    ConvocationController,
  ],
  providers: [
    BureauService,
    DocumentsMandatService,
    FichiersService,
    ConvocationService,
    { provide: JETON_RYTHME, useValue: RYTHME },
  ],
})
export class BureauModule {}
