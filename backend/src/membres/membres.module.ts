import { Module } from '@nestjs/common';
import { ChiffrementService } from '../chiffrement/chiffrement.service';
import { FichiersService } from '../fichiers/fichiers.service';
import { MessagerieModule } from '../messagerie/messagerie.module';
import { ParametresModule } from '../parametres/parametres.module';
import { PublipostageController } from './publipostage.controller';
import { PublipostageService } from './publipostage.service';
import { AnniversairesService } from './anniversaires.service';
import { ConversionTelephonesService } from './conversion-telephones.service';
import { DocumentsFicheService } from './documents-fiche.service';
import { DocumentsInteractionService } from './documents-interaction.service';
import { EmailsMembreService } from './emails-membre.service';
import { EnvoiInteractionService } from './envoi-interaction.service';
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
  imports: [ParametresModule, MessagerieModule],
  controllers: [
    // Avant MembresController : « import » n'est pas un identifiant de membre
    ImportMembresController,
    MembresController,
    SuiviMembreController,
    FichiersMembreController,
    PublipostageController,
  ],
  providers: [
    MembresService,
    GraphiqueMembresService,
    RibService,
    InteractionsService,
    SuppressionMembreService,
    PhotoService,
    DocumentsInteractionService,
    EnvoiInteractionService,
    EmailsMembreService,
    DocumentsFicheService,
    ConversionTelephonesService,
    ImportMembresService,
    FichiersService,
    ChiffrementService,
    PublipostageService,
    AnniversairesService,
  ],
  exports: [MembresService],
})
export class MembresModule {}
