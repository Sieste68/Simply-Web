import { Controller, Get, Post } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { EtatCleSceaux } from './cle-sceaux.service';
import { CleSceauxService } from './cle-sceaux.service';
import { Can } from '@nestjs/authorization';
import { AdministrationPolicy } from '../securite/administration.policy';
import { PermisEnLectureSeule } from '../licence/permis-lecture-seule.decorator';

/** État et activation de la clé des sceaux ; la clé elle-même ne sort jamais du serveur. */
@Can.Anyone()
// Permis après l'essai sans licence (réglages, sauvegardes, documents déjà enregistrés)
@PermisEnLectureSeule()
@Controller('parametres/cle-sceaux')
export class CleSceauxController {
  constructor(private readonly cles: CleSceauxService) {}

  @Get()
  etat(): Promise<EtatCleSceaux> {
    return this.cles.etat();
  }

  @Can(AdministrationPolicy, 'administrer')
  @Post()
  activer(@CurrentUser('Initiales') par: string): Promise<EtatCleSceaux> {
    return this.cles.activer(par);
  }
}
