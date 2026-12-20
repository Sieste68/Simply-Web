import { Module } from '@nestjs/common';
import { UtilisateursModule } from '../utilisateurs/utilisateurs.module';
import { ConnexionController } from './connexion.controller';
import { DelaiInactiviteService } from './delai-inactivite.service';
import { SessionAuth } from './session-auth.provider';
import { SessionsStore } from './sessions.store';
import { TentativesService } from './tentatives.service';

@Module({
  imports: [UtilisateursModule],
  controllers: [ConnexionController],
  providers: [DelaiInactiviteService, SessionsStore, SessionAuth, TentativesService],
})
export class ConnexionModule {}
