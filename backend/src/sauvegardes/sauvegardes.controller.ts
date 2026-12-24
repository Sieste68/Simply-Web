import { createReadStream } from 'node:fs';
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  StreamableFile,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { EtatCleSauvegarde } from './cle-sauvegarde.service';
import { CleSauvegardeService } from './cle-sauvegarde.service';
import { CreerCleDto, VerifierPhraseDto } from './sauvegardes.dto';
import type { EtatSauvegardes, ResultatAuto } from './sauvegardes.service';
import { SauvegardesService } from './sauvegardes.service';
import { Can } from '@nestjs/authorization';
import { AdministrationPolicy } from '../securite/administration.policy';
import { PermisEnLectureSeule } from '../licence/permis-lecture-seule.decorator';

const fichier = (chemin: string, nom: string, apres?: () => void) => {
  const flux = createReadStream(chemin);
  if (apres) flux.on('close', apres);
  return new StreamableFile(flux, {
    type: 'application/octet-stream',
    disposition: `attachment; filename="${nom}"`,
  });
};

/** Écran Paramètres, Sauvegardes. Restauration : `restauration.controller.ts` (ou `npm run restaurer` sur le serveur). */
@Can.Anyone()
// Permis après l'essai sans licence (réglages, sauvegardes, documents déjà enregistrés)
@PermisEnLectureSeule()
@Controller('parametres/sauvegardes')
export class SauvegardesController {
  constructor(
    private readonly sauvegardes: SauvegardesService,
    private readonly cles: CleSauvegardeService,
  ) {}

  @Get()
  etat(): Promise<EtatSauvegardes> {
    return this.sauvegardes.etat();
  }

  @Can(AdministrationPolicy, 'administrer')
  @Post('cle')
  creer(
    @Body() dto: CreerCleDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<EtatCleSauvegarde> {
    if (dto.Phrase !== dto.Confirmation) {
      throw new BadRequestException('Les deux phrases ne sont pas identiques');
    }

    return this.cles.creer(dto.Phrase, par);
  }

  @Can(AdministrationPolicy, 'administrer')
  @Post('cle/verification')
  @HttpCode(200)
  async verifier(
    @Body() dto: VerifierPhraseDto,
  ): Promise<{ Correcte: boolean }> {
    return { Correcte: await this.cles.verifier(dto.Phrase) };
  }

  /** Nouvelle sauvegarde, téléchargée puis effacée du serveur. */
  @Can(AdministrationPolicy, 'administrer')
  @Get('telechargement')
  async telecharger(): Promise<StreamableFile> {
    const { chemin, nom } = await this.sauvegardes.temporaire();
    return fichier(
      chemin,
      nom,
      () => void this.sauvegardes.effacerTemporaire(chemin),
    );
  }

  /** Sauvegarde automatique, du dossier des sauvegardes. */
  @Can(AdministrationPolicy, 'administrer')
  @Get('fichiers/:nom')
  async fichier(@Param('nom') nom: string): Promise<StreamableFile> {
    return fichier(await this.sauvegardes.chemin(nom), nom);
  }

  /** Sauvegarde dans le dossier tout de suite (essai d'un dossier partagé, par exemple). */
  @Can(AdministrationPolicy, 'administrer')
  @Post('maintenant')
  @HttpCode(200)
  async maintenant(): Promise<{
    Resultat: ResultatAuto;
    Etat: EtatSauvegardes;
  }> {
    const Resultat = await this.sauvegardes.auto(true);
    return { Resultat, Etat: await this.sauvegardes.etat() };
  }
}
