import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { nettoyer } from '../utilisateurs/utilisateurs.regles';

/** Nom d'un groupe : obligatoire, unique (casse et accents ignorés). */
export class GroupeDto {
  @Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? nettoyer(value) : value,
  )
  @IsString()
  @Matches(/\S/, { message: 'Le nom du groupe est obligatoire' })
  @MaxLength(255)
  Nom: string;
}

/** Membres à ajouter au groupe ou à en retirer. */
export class MembresGroupeDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'Aucun membre choisi' })
  @ArrayMaxSize(5000)
  @Matches(/^[0-9A-F]{32}$/, {
    each: true,
    message: "$property n'est pas un identifiant",
  })
  Membres: string[];
}
