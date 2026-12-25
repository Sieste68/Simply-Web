import { Module } from '@nestjs/common';
import { ChiffrementService } from '../chiffrement/chiffrement.service';
import { FichesXDataService } from '../parametres/fiches-xdata.service';
import { MessagerieController } from './messagerie.controller';
import { EnvoiSerieService } from './envoi-serie.service';
import { JETON_RYTHME, RYTHME } from './envoi-serie.regles';
import { MessagerieService } from './messagerie.service';
import { ParametresMessagerieService } from './parametres-messagerie.service';

@Module({
  controllers: [MessagerieController],
  providers: [
    ChiffrementService,
    FichesXDataService,
    ParametresMessagerieService,
    MessagerieService,
    EnvoiSerieService,
    { provide: JETON_RYTHME, useValue: RYTHME },
  ],
  exports: [ParametresMessagerieService, MessagerieService, EnvoiSerieService],
})
export class MessagerieModule {}
