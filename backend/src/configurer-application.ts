import { INestApplication, ValidationPipe } from '@nestjs/common';

/** Réglages communs au serveur et aux tests e2e. */
export function configurerApplication(app: INestApplication): void {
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
