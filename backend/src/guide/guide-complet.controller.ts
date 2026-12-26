import {
  Controller,
  Get,
  Header,
  NotFoundException,
  Param,
  StreamableFile,
} from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { AdministrationPolicy } from '../securite/administration.policy';
import { PermisEnLectureSeule } from '../licence/permis-lecture-seule.decorator';

/**
 * Dossier de l'édition complète du guide (construite par frontend/guide/construire.mjs --complet).
 * Image Docker : DOSSIER_GUIDE_COMPLET ; en développement : frontend/guide-complet, à côté de backend.
 */
export function dossierGuideComplet(): string {
  return (
    process.env.DOSSIER_GUIDE_COMPLET ||
    resolve(process.cwd(), '..', 'frontend', 'guide-complet')
  );
}

/** Noms admis : lettres minuscules, chiffres et tirets ; jamais de chemin (« ../ » impossible). */
const PAGE = /^[a-z0-9-]+\.(html|css)$/;
const IMAGE = /^[a-z0-9-]+\.png$/;

/** Pages sans aucun script : feuille de style et images du guide seulement. */
const POLITIQUE =
  "default-src 'none'; style-src 'self'; img-src 'self'; frame-ancestors 'self'";

const TYPES: Record<string, string> = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  png: 'image/png',
};

/**
 * Édition complète du guide d'utilisation : réservée aux administrateurs (rôle relu à chaque requête).
 * L'édition utilisateur, sans les passages réservés, reste servie avec l'interface sous /guide/.
 */
@Can(AdministrationPolicy, 'administrer')
// Consultation : permise aussi après l'essai sans licence
@PermisEnLectureSeule()
@Controller('guide-complet')
export class GuideCompletController {
  @Get('images/:image')
  @Header('Cache-Control', 'private, no-cache')
  @Header('X-Content-Type-Options', 'nosniff')
  @Header('Content-Security-Policy', POLITIQUE)
  image(@Param('image') image: string): Promise<StreamableFile> {
    if (!IMAGE.test(image)) throw new NotFoundException();
    return this.lire(join('images', image));
  }

  @Get(':page')
  @Header('Cache-Control', 'private, no-cache')
  @Header('X-Content-Type-Options', 'nosniff')
  @Header('Content-Security-Policy', POLITIQUE)
  page(@Param('page') page: string): Promise<StreamableFile> {
    if (!PAGE.test(page)) throw new NotFoundException();
    return this.lire(page);
  }

  private async lire(chemin: string): Promise<StreamableFile> {
    const extension = chemin.slice(chemin.lastIndexOf('.') + 1);
    let contenu: Buffer;
    try {
      contenu = await readFile(join(dossierGuideComplet(), chemin));
    } catch {
      throw new NotFoundException('Page du guide introuvable');
    }
    return new StreamableFile(contenu, { type: TYPES[extension] });
  }
}
