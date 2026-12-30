import { Global, Module } from '@nestjs/common';
import { VerrouGuard } from './verrou.guard';
import { VerrousController } from './verrous.controller';
import { VerrousService } from './verrous.service';

/** Global : les modules des fiches posent `@Verrouillee` sans l'importer. */
@Global()
@Module({
  controllers: [VerrousController],
  providers: [VerrousService, VerrouGuard],
  exports: [VerrousService, VerrouGuard],
})
export class VerrousModule {}
