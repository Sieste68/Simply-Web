import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  SessionCookieProvider,
} from '@nestjs/authentication';
import type { SessionRecord } from '@nestjs/authentication';
import {
  UtilisateurPublic,
  UtilisateursService,
} from '../utilisateurs/utilisateurs.service';

/** Retrouve l'utilisateur à partir du cookie de session, à chaque requête. */
@Injectable()
export class SessionAuth extends SessionCookieProvider<UtilisateurPublic> {
  constructor(
    private readonly utilisateurs: UtilisateursService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  /** Renvoyer null (utilisateur supprimé) ferme la session. */
  validate(session: SessionRecord): Promise<UtilisateurPublic | null> {
    return this.utilisateurs.trouver(session.userId);
  }
}
