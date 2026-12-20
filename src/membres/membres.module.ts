import { Module } from '@nestjs/common';
import { ChiffrementService } from '../chiffrement/chiffrement.service';
import { InteractionsService } from './interactions.service';
import { MembresController } from './membres.controller';
import { MembresService } from './membres.service';
import { RibService } from './rib.service';
import { SuppressionMembreService } from './suppression-membre.service';
import { SuiviMembreController } from './suivi-membre.controller';

@Module({
  controllers: [MembresController, SuiviMembreController],
  providers: [
    MembresService,
    RibService,
    InteractionsService,
    SuppressionMembreService,
    ChiffrementService,
  ],
  exports: [MembresService],
})
export class MembresModule {}
