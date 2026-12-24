import { Module } from '@nestjs/common';
import { MessagerieModule } from '../messagerie/messagerie.module';
import { FichesXDataService } from '../parametres/fiches-xdata.service';
import { ConditionsModule } from '../licence/conditions.module';
import { UtilisateursModule } from '../utilisateurs/utilisateurs.module';
import { ConnexionController } from './connexion.controller';
import { DelaiInactiviteService } from './delai-inactivite.service';
import { MotDePasseOublieService } from './mot-de-passe-oublie.service';
import { SessionAuth } from './session-auth.provider';
import { SessionsStore } from './sessions.store';
import { TentativesService } from './tentatives.service';

@Module({
  imports: [UtilisateursModule, MessagerieModule, ConditionsModule],
  controllers: [ConnexionController],
  providers: [
    FichesXDataService,
    DelaiInactiviteService,
    SessionsStore,
    SessionAuth,
    TentativesService,
    MotDePasseOublieService,
  ],
  exports: [DelaiInactiviteService],
})
export class ConnexionModule {}
