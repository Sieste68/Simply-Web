import { Body, Controller, Get, HttpCode, Post, Put } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { ModifierMessagerieDto } from './dto/modifier-messagerie.dto';
import { MessagerieService } from './messagerie.service';
import type { MessageriePublique } from './parametres-messagerie.service';
import { ParametresMessagerieService } from './parametres-messagerie.service';
import { Can } from '@nestjs/authorization';
import { AdministrationPolicy } from '../securite/administration.policy';
import { PermisEnLectureSeule } from '../licence/permis-lecture-seule.decorator';

@Can.Anyone()
// Permis après l'essai sans licence (réglages, sauvegardes, documents déjà enregistrés)
@PermisEnLectureSeule()
@Controller('parametres/messagerie')
export class MessagerieController {
  constructor(
    private readonly parametres: ParametresMessagerieService,
    private readonly messagerie: MessagerieService,
  ) {}

  @Get()
  async lire(): Promise<{ reglages: MessageriePublique | null }> {
    return { reglages: await this.parametres.lirePublic() };
  }

  @Can(AdministrationPolicy, 'administrer')
  @Put()
  modifier(@Body() dto: ModifierMessagerieDto): Promise<MessageriePublique> {
    return this.parametres.modifier(dto);
  }

  /** Envoie un message d'essai à l'utilisateur connecté. */
  @Can(AdministrationPolicy, 'administrer')
  @Post('test')
  @HttpCode(204)
  tester(@CurrentUser('Email') email: string): Promise<void> {
    return this.messagerie.tester(email);
  }
}
