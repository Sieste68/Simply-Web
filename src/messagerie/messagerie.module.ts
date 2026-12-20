import { Module } from '@nestjs/common';
import { ChiffrementService } from '../chiffrement/chiffrement.service';
import { FichesXDataService } from '../parametres/fiches-xdata.service';
import { MessagerieController } from './messagerie.controller';
import { MessagerieService } from './messagerie.service';
import { ParametresMessagerieService } from './parametres-messagerie.service';

@Module({
  controllers: [MessagerieController],
  providers: [
    ChiffrementService,
    FichesXDataService,
    ParametresMessagerieService,
    MessagerieService,
  ],
  exports: [ParametresMessagerieService, MessagerieService],
})
export class MessagerieModule {}
