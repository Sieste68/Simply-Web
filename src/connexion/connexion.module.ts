import { Module } from '@nestjs/common';
import { MessagerieModule } from '../messagerie/messagerie.module';
import { UtilisateursModule } from '../utilisateurs/utilisateurs.module';
import { ConnexionController } from './connexion.controller';
import { DelaiInactiviteService } from './delai-inactivite.service';
import { MotDePasseOublieService } from './mot-de-passe-oublie.service';
import { SessionAuth } from './session-auth.provider';
import { SessionsStore } from './sessions.store';
import { TentativesService } from './tentatives.service';

@Module({
  imports: [UtilisateursModule, MessagerieModule],
  controllers: [ConnexionController],
  providers: [
    DelaiInactiviteService,
    SessionsStore,
    SessionAuth,
    TentativesService,
    MotDePasseOublieService,
  ],
})
export class ConnexionModule {}
