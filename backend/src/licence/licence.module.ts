import { Module } from '@nestjs/common';
import { MessagerieModule } from '../messagerie/messagerie.module';
import { ParametresModule } from '../parametres/parametres.module';
import { CLE_PUBLIQUE_LICENCE } from './cle-publique';
import { LectureSeuleInterceptor } from './lecture-seule.interceptor';
import { LicenceController } from './licence.controller';
import { JETON_CLE_PUBLIQUE } from './licence.regles';
import { LicenceService } from './licence.service';

@Module({
  imports: [ParametresModule, MessagerieModule],
  controllers: [LicenceController],
  providers: [
    LicenceService,
    LectureSeuleInterceptor,
    { provide: JETON_CLE_PUBLIQUE, useValue: CLE_PUBLIQUE_LICENCE },
  ],
  exports: [LicenceService, LectureSeuleInterceptor],
})
export class LicenceModule {}
