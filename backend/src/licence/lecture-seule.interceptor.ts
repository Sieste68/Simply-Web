import {
  CallHandler,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Observable } from 'rxjs';
import { LicenceService } from './licence.service';
import { MESSAGE_LECTURE_SEULE, PERMIS_LECTURE_SEULE } from './licence.regles';

/** Méthodes qui ne modifient rien. */
const LECTURES = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Lecture seule après l'essai sans licence (décision B) : toute modification est refusée (403), sauf sur les
 * routes marquées @PermisEnLectureSeule(). Intercepteur, et non garde : il passe après l'authentification et les
 * droits, donc une personne non connectée reçoit toujours 401 et n'apprend rien de la licence.
 */
@Injectable()
export class LectureSeuleInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly licence: LicenceService,
  ) {}

  async intercept(
    contexte: ExecutionContext,
    suite: CallHandler,
  ): Promise<Observable<unknown>> {
    if (contexte.getType() === 'http') {
      const methode = contexte
        .switchToHttp()
        .getRequest<{ method: string }>().method;
      const permis =
        LECTURES.has(methode) ||
        this.reflector.getAllAndOverride<boolean>(PERMIS_LECTURE_SEULE, [
          contexte.getHandler(),
          contexte.getClass(),
        ]);

      if (!permis && (await this.licence.lectureSeule())) {
        throw new ForbiddenException(MESSAGE_LECTURE_SEULE);
      }
    }

    return suite.handle();
  }
}
