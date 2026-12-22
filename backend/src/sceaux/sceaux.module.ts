import { Module } from '@nestjs/common';
import { ChiffrementService } from '../chiffrement/chiffrement.service';
import { CleSceauxController } from './cle-sceaux.controller';
import { CleSceauxService } from './cle-sceaux.service';
import { EmpreintesController } from './empreintes.controller';
import { EmpreintesService } from './empreintes.service';

/** Clé et empreintes des sceaux, communes aux factures, à la caisse et aux reçus fiscaux. */
@Module({
  controllers: [CleSceauxController, EmpreintesController],
  providers: [CleSceauxService, EmpreintesService, ChiffrementService],
  exports: [CleSceauxService],
})
export class SceauxModule {}
