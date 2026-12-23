import { INestApplication, ValidationPipe } from '@nestjs/common';
import { enTetesSecurite } from './securite/en-tetes';

/**
 * Réglages communs au serveur et aux tests e2e.
 * `avecInterface` : le serveur fournit aussi l'interface (Docker) ; ses routes de données sont alors sous /api.
 */
export function configurerApplication(
  app: INestApplication,
  avecInterface = false,
): void {
  // En-têtes de sécurité, avant tout le reste (fichiers de l'interface compris)
  app.use(
    enTetesSecurite((chemin) =>
      avecInterface ? chemin === '/api' || chemin.startsWith('/api/') : true,
    ),
  );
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
