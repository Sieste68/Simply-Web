import { Module } from '@nestjs/common';
import { CleSauvegardeService } from './cle-sauvegarde.service';
import { SauvegardesController } from './sauvegardes.controller';
import { SauvegardesService } from './sauvegardes.service';

/** Sauvegardes chiffrées : clés, sauvegarde téléchargée et automatique, conservation. */
@Module({
  controllers: [SauvegardesController],
  providers: [SauvegardesService, CleSauvegardeService],
  exports: [SauvegardesService],
})
export class SauvegardesModule {}
