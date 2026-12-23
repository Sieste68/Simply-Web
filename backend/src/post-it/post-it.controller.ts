import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import type { UtilisateurPublic } from '../utilisateurs/utilisateurs.service';
import { CaducDto, TextePostItDto } from './post-it.dto';
import { PostItService } from './post-it.service';

/** Post-it partagés : tout utilisateur connecté ; suppression vérifiée par le service (auteur ou administrateur). */
@Can.Anyone()
@Controller('post-it')
export class PostItController {
  constructor(private readonly postIt: PostItService) {}

  /** Notes du panneau ; `tous=oui` : caduques et masquées comprises. */
  @Get()
  lister(
    @Query('tous') tous: string | undefined,
    @CurrentUser() connecte: UtilisateurPublic,
  ) {
    return this.postIt.lister(tous === 'oui', connecte);
  }

  @Post()
  creer(
    @Body() dto: TextePostItDto,
    @CurrentUser() connecte: UtilisateurPublic,
  ) {
    return this.postIt.creer(dto.Texte, connecte);
  }

  @Put(':id')
  modifier(
    @Param('id') id: string,
    @Body() dto: TextePostItDto,
    @CurrentUser() connecte: UtilisateurPublic,
  ) {
    return this.postIt.modifier(id, dto.Texte, connecte);
  }

  @Put(':id/caduc')
  marquer(
    @Param('id') id: string,
    @Body() dto: CaducDto,
    @CurrentUser() connecte: UtilisateurPublic,
  ) {
    return this.postIt.marquer(id, dto.Caduc, connecte);
  }

  @Delete(':id')
  @HttpCode(204)
  supprimer(
    @Param('id') id: string,
    @CurrentUser() connecte: UtilisateurPublic,
  ) {
    return this.postIt.supprimer(id, connecte);
  }
}
