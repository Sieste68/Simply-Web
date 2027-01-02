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
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  enTeteTelechargement,
  RECEPTION_DOCUMENT,
} from '../fichiers/fichiers.regles';
import type { FichierRecu } from '../fichiers/fichiers.service';
import {
  DeclarationDto,
  FonctionDto,
  MandatDto,
  NouveauMandatDto,
  PersonneDto,
} from './bureau.dto';
import type {
  Candidat,
  FicheMandat,
  FonctionMembre,
  ListeDirigeants,
  Mandat,
} from './bureau.service';
import { BureauService } from './bureau.service';
import type { DocumentMandat } from './documents-mandat.service';
import { DocumentsMandatService } from './documents-mandat.service';
import { Can } from '@nestjs/authorization';
import { Verrouillee } from '../verrous/verrou.guard';

/** Bureau ou comité de direction : mandats et personnes qui y ont une fonction. */
@Can.Anyone()
@Controller('bureau')
export class BureauController {
  constructor(
    private readonly service: BureauService,
    private readonly documents: DocumentsMandatService,
  ) {}

  @Get()
  lister(): Promise<Mandat[]> {
    return this.service.lister();
  }

  /** Fonctions proposées, puis celles déjà saisies librement. */
  @Get('fonctions')
  fonctions(): Promise<string[]> {
    return this.service.fonctions();
  }

  /** Nouveau mandat recopié du plus récent. */
  @Post('nouveau')
  nouveau(@Body() dto: NouveauMandatDto): Promise<FicheMandat> {
    return this.service.nouveau(dto);
  }

  @Get(':id')
  lire(@Param('id') id: string): Promise<FicheMandat> {
    return this.service.lire(id);
  }

  @Post()
  creer(@Body() dto: MandatDto): Promise<FicheMandat> {
    return this.service.creer(dto);
  }

  @Verrouillee('Bureau')
  @Put(':id')
  modifier(
    @Param('id') id: string,
    @Body() dto: MandatDto,
  ): Promise<FicheMandat> {
    return this.service.modifier(id, dto);
  }

  @Verrouillee('Bureau')
  @Delete(':id')
  @HttpCode(204)
  supprimer(@Param('id') id: string): Promise<void> {
    return this.service.supprimer(id);
  }

  @Get(':id/candidats')
  candidats(@Param('id') id: string): Promise<Candidat[]> {
    return this.service.candidats(id);
  }

  @Verrouillee('Bureau')
  @Post(':id/personnes')
  ajouterPersonne(
    @Param('id') id: string,
    @Body() dto: PersonneDto,
  ): Promise<FicheMandat> {
    return this.service.ajouterPersonne(id, dto);
  }

  @Verrouillee('Bureau')
  @Put(':id/personnes/:idPersonne')
  modifierPersonne(
    @Param('id') id: string,
    @Param('idPersonne') idPersonne: string,
    @Body() dto: FonctionDto,
  ): Promise<FicheMandat> {
    return this.service.modifierPersonne(id, idPersonne, dto);
  }

  /** Informations à déclarer pour cette personne (profession, nationalité, domicile, naissance). */
  @Verrouillee('Bureau')
  @Put(':id/personnes/:idPersonne/declaration')
  modifierDeclaration(
    @Param('id') id: string,
    @Param('idPersonne') idPersonne: string,
    @Body() dto: DeclarationDto,
  ): Promise<FicheMandat> {
    return this.service.modifierDeclaration(id, idPersonne, dto);
  }

  /** Liste des personnes chargées de l'administration, à joindre à la déclaration. */
  @Get(':id/dirigeants')
  dirigeants(@Param('id') id: string): Promise<ListeDirigeants> {
    return this.service.listeDirigeants(id);
  }

  @Verrouillee('Bureau')
  @Delete(':id/personnes/:idPersonne')
  retirerPersonne(
    @Param('id') id: string,
    @Param('idPersonne') idPersonne: string,
  ): Promise<FicheMandat> {
    return this.service.retirerPersonne(id, idPersonne);
  }

  @Get(':id/documents')
  listerDocuments(@Param('id') id: string): Promise<DocumentMandat[]> {
    return this.documents.lister(id);
  }

  /** Champ multipart « fichier », 20 Mo au plus, tout type. */
  @Verrouillee('Bureau')
  @Post(':id/documents')
  @UseInterceptors(FileInterceptor('fichier', RECEPTION_DOCUMENT))
  joindre(
    @Param('id') id: string,
    @UploadedFile() fichier?: FichierRecu,
  ): Promise<DocumentMandat> {
    return this.documents.ajouter(id, fichier);
  }

  /** Tous les documents du mandat, en un ZIP. */
  @Get(':id/documents-archive')
  @Header('Cache-Control', 'no-store')
  archiveDocuments(@Param('id') id: string): Promise<StreamableFile> {
    return this.documents.archive(id);
  }

  /** PDF et images affichés dans le navigateur (reconnus à leur contenu) ; autres fichiers téléchargés. */
  @Get(':id/documents/:idDocument')
  @Header('Cache-Control', 'no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  async lireDocument(
    @Param('id') id: string,
    @Param('idDocument') idDocument: string,
  ): Promise<StreamableFile> {
    const { nom, type, contenu } = await this.documents.lire(id, idDocument);
    return new StreamableFile(contenu, {
      type: type ?? 'application/octet-stream',
      disposition: enTeteTelechargement(nom, type ? 'inline' : 'attachment'),
    });
  }

  @Verrouillee('Bureau')
  @Delete(':id/documents/:idDocument')
  @HttpCode(204)
  supprimerDocument(
    @Param('id') id: string,
    @Param('idDocument') idDocument: string,
  ): Promise<void> {
    return this.documents.supprimer(id, idDocument);
  }
}

/** Fonctions occupées par un membre, pour l'onglet Bureau de sa fiche. */
@Can.Anyone()
@Controller('membres')
export class BureauMembreController {
  constructor(private readonly service: BureauService) {}

  @Get(':id/bureau')
  fonctions(@Param('id') id: string): Promise<FonctionMembre[]> {
    return this.service.fonctionsMembre(id);
  }
}
