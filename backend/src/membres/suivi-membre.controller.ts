import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  Param,
  Post,
  Put,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { PIECES_MAX, RECEPTION_PIECES } from '../messagerie/envoi-serie.regles';
import type { PieceRecue } from '../messagerie/envoi-serie.service';
import { EnvoiInteractionDto } from './dto/envoi-interaction.dto';
import type {
  EnvoiInteraction,
  PreparationEnvoiInteraction,
} from './envoi-interaction.service';
import { EnvoiInteractionService } from './envoi-interaction.service';
import type { EmailMembre } from './emails-membre.service';
import { EmailsMembreService } from './emails-membre.service';
import { InteractionDto } from './dto/interaction.dto';
import { RibDto } from './dto/rib.dto';
import type { Interaction } from './interactions.service';
import { InteractionsService } from './interactions.service';
import type { Rib } from './rib.service';
import { RibService } from './rib.service';
import { Can } from '@nestjs/authorization';
import { Verrouillee } from '../verrous/verrou.guard';

/** RIB et suivi des contacts d'un membre. */
@Can.Anyone()
@Controller('membres/:id')
export class SuiviMembreController {
  constructor(
    private readonly rib: RibService,
    private readonly interactions: InteractionsService,
    private readonly envoi: EnvoiInteractionService,
    private readonly emails: EmailsMembreService,
  ) {}

  /** E-mails envoyés à la fiche (e-mails aux membres, convocations, factures, devis, reçus, interactions). */
  @Get('emails')
  listerEmails(@Param('id') id: string): Promise<EmailMembre[]> {
    return this.emails.lister(id);
  }

  /** Message proposé (adresse, objet, texte signé), pièces jointes à cocher, envois déjà faits. */
  @Get('interactions/:idInteraction/envoi')
  preparerEnvoi(
    @Param('id') id: string,
    @Param('idInteraction') idInteraction: string,
  ): Promise<PreparationEnvoiInteraction> {
    return this.envoi.preparer(id, idInteraction);
  }

  /**
   * E-mail à la personne ; nouveaux fichiers : champ multipart « pieces » (10 fichiers, 10 Mo au total avec les pièces
   * cochées), enregistrés aussi dans l'interaction.
   */
  @Verrouillee('Membres')
  @Post('interactions/:idInteraction/envoi')
  @UseInterceptors(FilesInterceptor('pieces', PIECES_MAX, RECEPTION_PIECES))
  envoyer(
    @Param('id') id: string,
    @Param('idInteraction') idInteraction: string,
    @Body() dto: EnvoiInteractionDto,
    @UploadedFiles() pieces: PieceRecue[] = [],
  ): Promise<EnvoiInteraction[]> {
    return this.envoi.envoyer(
      id,
      idInteraction,
      {
        Destinataire: dto.Destinataire,
        Objet: dto.Objet,
        Texte: dto.Texte,
        Documents: lireIdentifiants(dto.Documents),
        CopieAssociation:
          dto.CopieAssociation === undefined
            ? undefined
            : dto.CopieAssociation === 'oui',
      },
      pieces,
    );
  }

  /** RIB en clair : seulement à l'ouverture du cadenas, jamais gardé en cache. */
  @Get('rib')
  @Header('Cache-Control', 'no-store')
  lireRib(@Param('id') id: string): Promise<Rib> {
    return this.rib.lire(id);
  }

  @Verrouillee('Membres')
  @Put('rib')
  @HttpCode(204)
  enregistrerRib(@Param('id') id: string, @Body() dto: RibDto): Promise<void> {
    return this.rib.enregistrer(id, dto);
  }

  @Verrouillee('Membres')
  @Delete('rib')
  @HttpCode(204)
  supprimerRib(@Param('id') id: string): Promise<void> {
    return this.rib.supprimer(id);
  }

  @Get('interactions')
  lister(@Param('id') id: string): Promise<Interaction[]> {
    return this.interactions.lister(id);
  }

  @Verrouillee('Membres')
  @Post('interactions')
  ajouter(
    @Param('id') id: string,
    @Body() dto: InteractionDto,
  ): Promise<Interaction> {
    return this.interactions.ajouter(id, dto);
  }

  @Verrouillee('Membres')
  @Put('interactions/:idInteraction')
  modifier(
    @Param('id') id: string,
    @Param('idInteraction') idInteraction: string,
    @Body() dto: InteractionDto,
  ): Promise<Interaction> {
    return this.interactions.modifier(id, idInteraction, dto);
  }

  @Verrouillee('Membres')
  @Delete('interactions/:idInteraction')
  @HttpCode(204)
  supprimer(
    @Param('id') id: string,
    @Param('idInteraction') idInteraction: string,
  ): Promise<void> {
    return this.interactions.supprimer(id, idInteraction);
  }
}

/** Liste JSON d'identifiants (32 hex majuscules) ; absente : aucun. */
function lireIdentifiants(texte?: string): string[] {
  if (!texte) return [];
  let liste: unknown;

  try {
    liste = JSON.parse(texte);
  } catch {
    liste = null;
  }

  if (
    !Array.isArray(liste) ||
    !liste.every((e) => typeof e === 'string' && /^[0-9A-F]{32}$/.test(e))
  ) {
    throw new BadRequestException('Documents : liste d’identifiants attendue');
  }

  return liste as string[];
}
