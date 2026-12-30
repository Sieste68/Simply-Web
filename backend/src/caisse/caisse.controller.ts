import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  enTeteTelechargement,
  RECEPTION_DOCUMENT,
} from '../fichiers/fichiers.regles';
import type { FichierRecu } from '../fichiers/fichiers.service';
import type { UtilisateurPublic } from '../utilisateurs/utilisateurs.service';
import type {
  CorrectionCaisse,
  Mouvement,
  MouvementListe,
  SoldeCaisse,
} from './caisse.service';
import { CaisseService } from './caisse.service';
import {
  AnnulerMouvementDto,
  ClasserMouvementDto,
  ListerCaisseDto,
  MouvementDto,
  PeriodeDto,
  RenommerImputationDto,
  RetirerMouvementDto,
  VerifierMouvementsDto,
} from './dto/caisse.dto';
import type { Imputations, TotauxCaisse } from './imputations.service';
import { ImputationsService } from './imputations.service';
import type { Justificatif } from './justificatifs.service';
import { JustificatifsService } from './justificatifs.service';
import type { ControleCaisse } from './verification.service';
import { VerificationService } from './verification.service';
import { Can } from '@nestjs/authorization';

/** Journal des recettes et des dépenses, tous moyens de paiement confondus. */
@Can.Anyone()
@Controller('caisse')
export class CaisseController {
  constructor(
    private readonly service: CaisseService,
    private readonly verification: VerificationService,
    private readonly justificatifs: JustificatifsService,
    private readonly imputations: ImputationsService,
  ) {}

  @Get()
  lister(@Query() dto: ListerCaisseDto): Promise<MouvementListe[]> {
    return this.service.lister(dto);
  }

  /** Solde au jour, depuis le solde de départ ; null s'il n'est pas saisi. */
  @Get('solde')
  async solde(): Promise<{ Solde: SoldeCaisse | null }> {
    return { Solde: await this.service.solde() };
  }

  /** Mouvements modifiés ou retirés, du plus récent au plus ancien. */
  @Get('corrections')
  corrections(@Query() dto: PeriodeDto): Promise<CorrectionCaisse[]> {
    return this.service.corrections(dto);
  }

  /** Contrôle des sceaux, en lecture seule. */
  @Get('sceaux')
  controler(): Promise<ControleCaisse> {
    return this.verification.controler();
  }

  /** Totaux par saison et par code d'imputation, pour le graphique. */
  @Get('totaux')
  totaux(): Promise<TotauxCaisse> {
    return this.imputations.totaux();
  }

  /** Codes utilisés, et renommages déjà faits. */
  @Get('imputations')
  listerImputations(): Promise<Imputations> {
    return this.imputations.lister();
  }

  @Post('imputations/renommage')
  @HttpCode(204)
  renommerImputation(
    @Body() dto: RenommerImputationDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<void> {
    return this.imputations.renommer(dto, par);
  }

  /** Fige les mouvements choisis, sans retour. */
  @Post('verification')
  @HttpCode(204)
  verifier(
    @Body() dto: VerifierMouvementsDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<void> {
    return this.verification.verifier(dto, par);
  }

  @Post()
  creer(@Body() dto: MouvementDto): Promise<Mouvement> {
    return this.service.creer(dto);
  }

  @Put(':id')
  async modifier(
    @Param('id') id: string,
    @Body() dto: MouvementDto,
    @CurrentUser() connecte: UtilisateurPublic,
  ): Promise<Mouvement> {
    await this.service.exigerDroitCorrection(connecte);
    return this.service.modifier(id, dto, connecte.Initiales);
  }

  /** Pièce et imputation seules : permis aussi pour un mouvement venu d'une facture. */
  @Put(':id/classement')
  classer(
    @Param('id') id: string,
    @Body() dto: ClasserMouvementDto,
    @CurrentUser('Initiales') par: string,
  ): Promise<Mouvement> {
    return this.service.classer(id, dto, par);
  }

  @Get(':id/justificatifs')
  listerJustificatifs(@Param('id') id: string): Promise<Justificatif[]> {
    return this.justificatifs.lister(id);
  }

  /** Champ multipart « fichier » ; permis aussi après la vérification. */
  @Post(':id/justificatifs')
  @UseInterceptors(FileInterceptor('fichier', RECEPTION_DOCUMENT))
  joindre(
    @Param('id') id: string,
    @UploadedFile() fichier?: FichierRecu,
  ): Promise<Justificatif> {
    return this.justificatifs.ajouter(id, fichier);
  }

  /** Affiché dans le navigateur : seuls PDF et images sont acceptés, reconnus à leur contenu. */
  @Get(':id/justificatifs/:idDocument')
  @Header('Cache-Control', 'no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  async lireJustificatif(
    @Param('id') id: string,
    @Param('idDocument') idDocument: string,
  ): Promise<StreamableFile> {
    const { nom, type, contenu } = await this.justificatifs.lire(
      id,
      idDocument,
    );
    return new StreamableFile(contenu, {
      type: type ?? 'application/octet-stream',
      disposition: enTeteTelechargement(nom, type ? 'inline' : 'attachment'),
    });
  }

  /** Refusé une fois le mouvement vérifié. */
  @Delete(':id/justificatifs/:idDocument')
  @HttpCode(204)
  supprimerJustificatif(
    @Param('id') id: string,
    @Param('idDocument') idDocument: string,
    @CurrentUser('Initiales') par: string,
  ): Promise<void> {
    return this.justificatifs.supprimer(id, idDocument, par);
  }

  /** Mouvement vérifié : compensé par un mouvement inverse. */
  @Post(':id/annulation')
  @HttpCode(204)
  async annuler(
    @Param('id') id: string,
    @Body() dto: AnnulerMouvementDto,
    @CurrentUser() connecte: UtilisateurPublic,
  ): Promise<void> {
    await this.service.exigerDroitCorrection(connecte);
    return this.verification.annuler(id, dto.Motif, connecte.Initiales);
  }

  /** POST et non DELETE : un motif est exigé. */
  @Post(':id/retrait')
  @HttpCode(204)
  async retirer(
    @Param('id') id: string,
    @Body() dto: RetirerMouvementDto,
    @CurrentUser() connecte: UtilisateurPublic,
  ): Promise<void> {
    await this.service.exigerDroitCorrection(connecte);
    return this.service.retirer(id, dto.Motif, connecte.Initiales);
  }
}
