import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthorizationModule } from '@nestjs/authorization';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MailModule } from '@nestjs/mail';
import { ActivitesModule } from './activites/activites.module';
import { AppController } from './app.controller';
import { PostItModule } from './post-it/post-it.module';
import { AssistantModule } from './assistant/assistant.module';
import { VersionController } from './version/version.controller';
import { GuideCompletController } from './guide/guide-complet.controller';
import { VersionService } from './version/version.service';
import { AppService } from './app.service';
import { AdministrationPolicy } from './securite/administration.policy';
import { CaisseModule } from './caisse/caisse.module';
import { ClotureModule } from './cloture/cloture.module';
import { RepriseModule } from './reprise/reprise.module';
import { ConnexionModule } from './connexion/connexion.module';
import { DevisModule } from './devis/devis.module';
import { DonsModule } from './dons/dons.module';
import { EnvoisModule } from './envois/envois.module';
import { FacturesModule } from './factures/factures.module';
import { MembresModule } from './membres/membres.module';
import { VerrousModule } from './verrous/verrous.module';
import { MessagerieModule } from './messagerie/messagerie.module';
import { PlateformeModule } from './plateforme/plateforme.module';
import { GroupesModule } from './groupes/groupes.module';
import { PreferencesModule } from './preferences/preferences.module';
import { TransportMessagerie } from './messagerie/transport-messagerie';
import { ParametresModule } from './parametres/parametres.module';
import { PrismaModule } from './prisma/prisma.module';
import { SauvegardesModule } from './sauvegardes/sauvegardes.module';
import { BureauModule } from './bureau/bureau.module';
import { LectureSeuleInterceptor } from './licence/lecture-seule.interceptor';
import { LicenceModule } from './licence/licence.module';
import { UtilisateursModule } from './utilisateurs/utilisateurs.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    // Protège toutes les routes, sauf celles marquées @Public()
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        session: {
          absoluteTtl: '7d',
          // Inactivité contrôlée par SessionsStore (délai modifiable dans XData)
          idleTtl: 0,
          touchInterval: '10s',
          // COOKIE_SECURE=false : seulement pour un serveur en HTTP simple sur le réseau local
          cookie: { secure: config.get<string>('COOKIE_SECURE') !== 'false' },
        },
      }),
    }),
    // Après l'authentification (son garde fournit l'utilisateur) ; refuse toute route qui ne dit pas qui y a droit
    AuthorizationModule.forRoot(),
    MailModule.forRoot({
      imports: [MessagerieModule],
      transport: TransportMessagerie,
    }),
    MessagerieModule,
    UtilisateursModule,
    ConnexionModule,
    ParametresModule,
    VerrousModule,
    MembresModule,
    ActivitesModule,
    FacturesModule,
    CaisseModule,
    DevisModule,
    DonsModule,
    ClotureModule,
    RepriseModule,
    PlateformeModule,
    GroupesModule,
    PreferencesModule,
    EnvoisModule,
    SauvegardesModule,
    BureauModule,
    PostItModule,
    AssistantModule,
    LicenceModule,
  ],
  controllers: [AppController, VersionController, GuideCompletController],
  providers: [
    AppService,
    AdministrationPolicy,
    VersionService,
    // Après l'authentification et les droits : lecture seule après l'essai sans licence
    { provide: APP_INTERCEPTOR, useExisting: LectureSeuleInterceptor },
  ],
})
export class AppModule {}
