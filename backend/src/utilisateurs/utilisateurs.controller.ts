import {
  Body,
  Controller,
  Delete,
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
import { UtilisateurPublic, UtilisateursService } from './utilisateurs.service';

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

  @Post()
  creer(@Body() dto: CreerUtilisateurDto): Promise<UtilisateurPublic> {
    return this.service.creer(dto);
  }

  @Patch(':id')
  modifier(
    @Param('id') id: string,
    @Body() dto: ModifierUtilisateurDto,
  ): Promise<UtilisateurPublic> {
    return this.service.modifier(id, dto);
  }

  @Patch(':id/mot-de-passe')
  @HttpCode(204)
  changerMotDePasse(
    @Param('id') id: string,
    @Body() dto: ChangerMotDePasseDto,
    @CurrentSession() session: SessionRecord,
  ): Promise<void> {
    return this.service.changerMotDePasse(id, dto, session.id);
  }

  @Delete(':id')
  @HttpCode(204)
  supprimer(
    @Param('id') id: string,
    @CurrentUser('PK_UUID') idUtilisateurConnecte: string,
  ): Promise<void> {
    return this.service.supprimer(id, idUtilisateurConnecte);
  }
}
