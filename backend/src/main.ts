import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { configurerApplication } from './configurer-application';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Conteneur Docker : le serveur fournit aussi l'interface, et ses routes passent sous /api
  // (en développement, Vite fait ce travail et retire /api)
  const interfaceWeb = process.env.DOSSIER_INTERFACE;
  configurerApplication(app, Boolean(interfaceWeb));

  if (interfaceWeb) {
    app.setGlobalPrefix('api');
    app.useStaticAssets(interfaceWeb, {
      index: 'index.html',
      // Les fichiers de l'interface changent de nom à chaque version : gardés en cache.
      // Pages HTML et guide d'utilisation (noms fixes) : revalidés à chaque ouverture.
      setHeaders: (reponse, chemin) => {
        reponse.setHeader(
          'Cache-Control',
          chemin.endsWith('.html') || /[\\/]guide[\\/]/.test(chemin)
            ? 'no-cache'
            : 'public, max-age=31536000, immutable',
        );
      },
    });
  }

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
