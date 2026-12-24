import { Module } from '@nestjs/common';
import { MessagerieModule } from '../messagerie/messagerie.module';
import { ParametresModule } from '../parametres/parametres.module';
import { CLE_PUBLIQUE_LICENCE } from './cle-publique';
import { LectureSeuleInterceptor } from './lecture-seule.interceptor';
import { LicenceController } from './licence.controller';
import { JETON_CLE_PUBLIQUE } from './licence.regles';
import { LicenceService } from './licence.service';
import { ADRESSE_TARIF } from './editeur';
import { JETON_ADRESSE_TARIF, TarifService } from './tarif.service';

@Module({
  imports: [ParametresModule, MessagerieModule],
  controllers: [LicenceController],
  providers: [
    LicenceService,
    TarifService,
    { provide: JETON_ADRESSE_TARIF, useValue: ADRESSE_TARIF },
    LectureSeuleInterceptor,
    { provide: JETON_CLE_PUBLIQUE, useValue: CLE_PUBLIQUE_LICENCE },
  ],
  exports: [LicenceService, LectureSeuleInterceptor],
})
export class LicenceModule {}
