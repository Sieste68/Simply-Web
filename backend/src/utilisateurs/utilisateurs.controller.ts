import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CurrentSession, CurrentUser } from '@nestjs/authentication';
import type { SessionRecord } from '@nestjs/authentication';
import { ChangerMotDePasseDto } from './dto/changer-mot-de-passe.dto';
import { CreerUtilisateurDto } from './dto/creer-utilisateur.dto';
import { ModifierUtilisateurDto } from './dto/modifier-utilisateur.dto';
import type { UtilisateurPublic } from './utilisateurs.service';
import { UtilisateursService } from './utilisateurs.service';
import { Can } from '@nestjs/authorization';
import {
  AdministrationPolicy,
  utilisateurVise,
} from '../securite/administration.policy';
import { PermisEnLectureSeule } from '../licence/permis-lecture-seule.decorator';

@Can.Anyone()
// Permis après l'essai sans licence (réglages, sauvegardes, documents déjà enregistrés)
@PermisEnLectureSeule()
@Controller('utilisateurs')
export class UtilisateursController {
  constructor(private readonly service: UtilisateursService) {}

  @Get()
  lister(): Promise<UtilisateurPublic[]> {
    return this.service.lister();
  }

  @Get(':id')
  lire(@Param('id') id: string): Promise<UtilisateurPublic> {
    return this.service.lire(id);
  }

  @Can(AdministrationPolicy, 'administrer')
  @Post()
  creer(@Body() dto: CreerUtilisateurDto): Promise<UtilisateurPublic> {
    return this.service.creer(dto);
  }

  @Can(AdministrationPolicy, 'gererUtilisateur', utilisateurVise)
  @Patch(':id')
  modifier(
    @Param('id') id: string,
    @Body() dto: ModifierUtilisateurDto,
    @CurrentUser() connecte: UtilisateurPublic,
  ): Promise<UtilisateurPublic> {
    // Sa propre fiche : oui ; se donner le rôle : non
    if (dto.Administrateur !== undefined && !connecte.Administrateur) {
      throw new ForbiddenException(
        'Seul un administrateur peut changer le rôle administrateur',
      );
    }

    if (dto.Corrections !== undefined && !connecte.Administrateur) {
      throw new ForbiddenException(
        'Seul un administrateur peut donner le droit de corriger la caisse',
      );
    }

    return this.service.modifier(id, dto);
  }

  @Can(AdministrationPolicy, 'gererUtilisateur', utilisateurVise)
  @Patch(':id/mot-de-passe')
  @HttpCode(204)
  changerMotDePasse(
    @Param('id') id: string,
    @Body() dto: ChangerMotDePasseDto,
    @CurrentSession() session: SessionRecord,
  ): Promise<void> {
    return this.service.changerMotDePasse(id, dto, session.id);
  }

  @Can(AdministrationPolicy, 'administrer')
  @Delete(':id')
  @HttpCode(204)
  supprimer(
    @Param('id') id: string,
    @CurrentUser('PK_UUID') idUtilisateurConnecte: string,
  ): Promise<void> {
    return this.service.supprimer(id, idUtilisateurConnecte);
  }
}
