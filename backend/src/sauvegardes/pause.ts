import type { NextFunction, Request, Response } from 'express';

/** Adresse de l'état de la restauration, seule à répondre pendant la pause. */
export const ROUTE_ETAT_RESTAURATION = '/parametres/sauvegardes/restauration';

/**
 * Pause du logiciel pendant une restauration (un seul serveur : état gardé en mémoire).
 * Posée par `RestaurationService`, lue par le middleware ci-dessous avant toute route.
 */
export const pause = { active: false };

/**
 * Refuse (503) toute demande de données pendant la pause, sauf l'état de la restauration :
 * personne ne lit ni n'écrit une base en cours de remplacement. Les fichiers de l'interface restent servis.
 */
export function middlewarePause(routesApi: (chemin: string) => boolean) {
  return (requete: Request, reponse: Response, suite: NextFunction): void => {
    if (
      !pause.active ||
      !routesApi(requete.path) ||
      requete.path.endsWith(ROUTE_ETAT_RESTAURATION)
    ) {
      suite();
      return;
    }

    reponse.status(503).json({
      statusCode: 503,
      message:
        'Restauration d’une sauvegarde en cours : Simply Asso Web sera de nouveau disponible dans quelques minutes.',
      restauration: true,
    });
  };
}
