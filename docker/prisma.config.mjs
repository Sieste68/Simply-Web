// Réglages de Prisma dans le conteneur : DATABASE_URL est fournie par le point d'entrée,
// pas par un fichier .env (dotenv ne sert qu'en développement et n'est pas dans l'image).
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: env('DATABASE_URL') },
});
