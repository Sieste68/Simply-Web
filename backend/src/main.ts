import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { configurerApplication } from './configurer-application';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  configurerApplication(app);

  // Conteneur Docker : le serveur fournit aussi l'interface, et ses routes passent sous /api
  // (en développement, Vite fait ce travail et retire /api)
  const interfaceWeb = process.env.DOSSIER_INTERFACE;

  if (interfaceWeb) {
    app.setGlobalPrefix('api');
    app.useStaticAssets(interfaceWeb, {
      index: 'index.html',
      // Les fichiers de l'interface changent de nom à chaque version : gardés en cache
      setHeaders: (reponse, chemin) => {
        reponse.setHeader('X-Content-Type-Options', 'nosniff');
        reponse.setHeader(
          'Cache-Control',
          chemin.endsWith('index.html')
            ? 'no-cache'
            : 'public, max-age=31536000, immutable',
        );
      },
    });
  }

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
