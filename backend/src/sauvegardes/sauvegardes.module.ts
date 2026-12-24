import { Module } from '@nestjs/common';
import { LicenceModule } from '../licence/licence.module';
import { CleSauvegardeService } from './cle-sauvegarde.service';
import { RestaurationController } from './restauration.controller';
import { RestaurationService } from './restauration.service';
import { SauvegardesController } from './sauvegardes.controller';
import { SauvegardesService } from './sauvegardes.service';

/** Sauvegardes chiffrées : clés, sauvegarde téléchargée et automatique, conservation, restauration depuis l'écran. */
@Module({
  imports: [LicenceModule],
  controllers: [SauvegardesController, RestaurationController],
  providers: [SauvegardesService, CleSauvegardeService, RestaurationService],
  exports: [SauvegardesService],
})
export class SauvegardesModule {}
