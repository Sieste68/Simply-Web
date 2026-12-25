import { Body, Controller, Get, Put } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { PermisEnLectureSeule } from '../licence/permis-lecture-seule.decorator';
import { AdministrationPolicy } from '../securite/administration.policy';
import type { UtilisateurPublic } from '../utilisateurs/utilisateurs.service';
import { EtatAssistantDto } from './assistant.dto';
import { AssistantService } from './assistant.service';

/** Assistant de première ouverture : faut-il l'ouvrir (tous), terminé, écarté ou relancé (administrateurs). */
@Can.Anyone()
@Controller('assistant')
export class AssistantController {
  constructor(private readonly assistant: AssistantService) {}

  /** Première ouverture sur une installation neuve : crée la fiche « en cours ». */
  @Get()
  etat(@CurrentUser() connecte: UtilisateurPublic) {
    return this.assistant.etat(connecte);
  }

  @Can(AdministrationPolicy, 'administrer')
  @PermisEnLectureSeule()
  @Put()
  modifier(
    @Body() dto: EtatAssistantDto,
    @CurrentUser() connecte: UtilisateurPublic,
  ) {
    return this.assistant.modifier(dto.Etat, connecte);
  }
}
