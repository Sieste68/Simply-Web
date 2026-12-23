import { Equals, IsString, Matches, MaxLength } from 'class-validator';
import { NOM_SAUVEGARDE } from './sauvegardes.service';

export class CreerCleDto {
  @IsString()
  @MaxLength(500)
  Phrase!: string;

  @IsString()
  @MaxLength(500)
  Confirmation!: string;
}

export class VerifierPhraseDto {
  @IsString()
  @MaxLength(500)
  Phrase!: string;
}

export class ControleRestaurationDto {
  @IsString()
  @Matches(NOM_SAUVEGARDE, { message: 'Nom de sauvegarde invalide' })
  Nom!: string;

  /** Phrase secrète de l'installation qui a fait la sauvegarde. */
  @IsString()
  @MaxLength(500)
  Phrase!: string;
}

export class LancerRestaurationDto extends ControleRestaurationDto {
  /** Tapé par l'administrateur : la base actuelle sera remplacée. */
  @Equals('REMPLACER', { message: 'Tapez REMPLACER pour confirmer' })
  Confirmation!: string;
}
