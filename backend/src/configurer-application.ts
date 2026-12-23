import { INestApplication, ValidationPipe } from '@nestjs/common';
import { middlewarePause } from './sauvegardes/pause';
import { enTetesSecurite } from './securite/en-tetes';

/**
 * Réglages communs au serveur et aux tests e2e.
 * `avecInterface` : le serveur fournit aussi l'interface (Docker) ; ses routes de données sont alors sous /api.
 */
export function configurerApplication(
  app: INestApplication,
  avecInterface = false,
): void {
  const routesApi = (chemin: string) =>
    avecInterface ? chemin === '/api' || chemin.startsWith('/api/') : true;
  // En-têtes de sécurité, avant tout le reste (fichiers de l'interface compris)
  app.use(enTetesSecurite(routesApi));
  // Pendant une restauration, les données ne répondent plus (503)
  app.use(middlewarePause(routesApi));
  // Refuse les écritures venant d'un autre site (CSRF)
  app.enableCsrfProtection();
  // Validation des données reçues : champs inconnus refusés, nettoyage appliqué
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
}
