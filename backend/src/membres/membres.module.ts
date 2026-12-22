import { Module } from '@nestjs/common';
import { ChiffrementService } from '../chiffrement/chiffrement.service';
import { FichiersService } from '../fichiers/fichiers.service';
import { ParametresModule } from '../parametres/parametres.module';
import { DocumentsInteractionService } from './documents-interaction.service';
import { FichiersMembreController } from './fichiers-membre.controller';
import { GraphiqueMembresService } from './graphique-membres.service';
import { ImportMembresController } from './import/import-membres.controller';
import { ImportMembresService } from './import/import-membres.service';
import { InteractionsService } from './interactions.service';
import { MembresController } from './membres.controller';
import { MembresService } from './membres.service';
import { PhotoService } from './photo.service';
import { RibService } from './rib.service';
import { SuppressionMembreService } from './suppression-membre.service';
import { SuiviMembreController } from './suivi-membre.controller';

@Module({
  imports: [ParametresModule],
  controllers: [
    // Avant MembresController : « import » n'est pas un identifiant de membre
    ImportMembresController,
    MembresController,
    SuiviMembreController,
    FichiersMembreController,
  ],
  providers: [
    MembresService,
    GraphiqueMembresService,
    RibService,
    InteractionsService,
    SuppressionMembreService,
    PhotoService,
    DocumentsInteractionService,
    ImportMembresService,
    FichiersService,
    ChiffrementService,
  ],
  exports: [MembresService],
})
export class MembresModule {}
