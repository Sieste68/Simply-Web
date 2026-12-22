import { Module } from '@nestjs/common';
import { ChiffrementService } from '../chiffrement/chiffrement.service';
import { CleSceauxController } from './cle-sceaux.controller';
import { CleSceauxService } from './cle-sceaux.service';

/** Clé des sceaux, commune aux factures, à la caisse et aux reçus fiscaux. */
@Module({
  controllers: [CleSceauxController],
  providers: [CleSceauxService, ChiffrementService],
  exports: [CleSceauxService],
})
export class SceauxModule {}
