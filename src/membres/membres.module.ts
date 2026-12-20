import { Module } from '@nestjs/common';
import { ChiffrementService } from '../chiffrement/chiffrement.service';
import { FichiersService } from '../fichiers/fichiers.service';
import { DocumentsInteractionService } from './documents-interaction.service';
import { FichiersMembreController } from './fichiers-membre.controller';
import { InteractionsService } from './interactions.service';
import { MembresController } from './membres.controller';
import { MembresService } from './membres.service';
import { PhotoService } from './photo.service';
import { RibService } from './rib.service';
import { SuppressionMembreService } from './suppression-membre.service';
import { SuiviMembreController } from './suivi-membre.controller';

@Module({
  controllers: [
    MembresController,
    SuiviMembreController,
    FichiersMembreController,
  ],
  providers: [
    MembresService,
    RibService,
    InteractionsService,
    SuppressionMembreService,
    PhotoService,
    DocumentsInteractionService,
    FichiersService,
    ChiffrementService,
  ],
  exports: [MembresService],
})
export class MembresModule {}
