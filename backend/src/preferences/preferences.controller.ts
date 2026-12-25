import {
  NotFoundException,
  Body,
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  Put,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { ArrayMaxSize, IsArray, Matches } from 'class-validator';
import { PermisEnLectureSeule } from '../licence/permis-lecture-seule.decorator';
import { FichesXDataService } from '../parametres/fiches-xdata.service';
import type { UtilisateurPublic } from '../utilisateurs/utilisateurs.service';
import {
  fichePreferences,
  LISTES_COLONNES,
  type ListeColonnes,
} from './preferences';

export class ColonnesDto {
  /** Clés des colonnes, dans l'ordre choisi ; leur sens est connu de l'interface. */
  @IsArray()
  @ArrayMaxSize(60)
  @Matches(/^[A-Za-z][A-Za-z0-9]{0,39}$/, {
    each: true,
    message: "$property n'est pas une colonne",
  })
  Colonnes: string[];
}

const LISTE = new ParseEnumPipe(
  Object.fromEntries(LISTES_COLONNES.map((l) => [l, l])),
  { exceptionFactory: () => new NotFoundException('Liste inconnue') },
);

/** Colonnes choisies par l'utilisateur connecté pour imprimer et exporter une liste. */
@Can.Anyone()
@Controller('preferences/colonnes')
export class PreferencesController {
  constructor(private readonly fiches: FichesXDataService) {}

  /** `Colonnes` null : jamais choisies (l'interface propose les colonnes par défaut). */
  @Get(':liste')
  async lire(
    @Param('liste', LISTE) liste: ListeColonnes,
    @CurrentUser() connecte: UtilisateurPublic,
  ): Promise<{ Colonnes: string[] | null }> {
    const objet = await this.fiches.lireObjet<Record<string, string[]>>(
      fichePreferences(connecte.PK_UUID),
    );
    return { Colonnes: objet?.[liste] ?? null };
  }

  /** Simple préférence d'affichage : permise aussi en lecture seule (licence). */
  @PermisEnLectureSeule()
  @Put(':liste')
  async ecrire(
    @Param('liste', LISTE) liste: ListeColonnes,
    @Body() dto: ColonnesDto,
    @CurrentUser() connecte: UtilisateurPublic,
  ): Promise<{ Colonnes: string[] }> {
    const cle = fichePreferences(connecte.PK_UUID);
    const avant =
      (await this.fiches.lireObjet<Record<string, string[]>>(cle)) ?? {};
    const Colonnes = [...new Set(dto.Colonnes)];
    await this.fiches.ecrireObjet(cle, { ...avant, [liste]: Colonnes });
    return { Colonnes };
  }
}
