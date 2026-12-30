import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
} from 'class-validator';
import { EMAIL_REGEX, nettoyer } from '../utilisateurs.regles';

const nettoyerTexte = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? nettoyer(value) : value;

/** Initiales et mot de passe exclus : initiales non modifiables, mot de passe via sa route dédiée. */
export class ModifierUtilisateurDto {
  @IsOptional()
  @Transform(nettoyerTexte)
  @IsString()
  @Length(1, 50, { message: 'Le nom doit faire de 1 à 50 caractères' })
  Nom?: string;

  @IsOptional()
  @Transform(nettoyerTexte)
  @IsString()
  @Length(1, 25, { message: 'Le prénom doit faire de 1 à 25 caractères' })
  Prenom?: string;

  @IsOptional()
  @Transform(nettoyerTexte)
  @IsString()
  @MaxLength(255)
  @Matches(EMAIL_REGEX, { message: "L'adresse e-mail n'est pas valide" })
  Email?: string;

  @IsOptional()
  @Transform(nettoyerTexte)
  @IsString()
  @Matches(/^(\d{4})?$/, { message: "L'anniversaire doit être au format JJMM" })
  Anniversaire?: string;

  @IsOptional()
  @IsBoolean()
  Mec?: boolean;

  /** Réservé aux administrateurs ; ignoré pour le premier utilisateur, toujours administrateur. */
  @IsOptional()
  @IsBoolean()
  Administrateur?: boolean;

  /** Droit de corriger la caisse, quand l'option est activée (Contrôle des sceaux) ; réservé aux administrateurs. */
  @IsOptional()
  @IsBoolean()
  Corrections?: boolean;

  @IsOptional()
  @Transform(nettoyerTexte)
  @IsString()
  @MaxLength(50)
  NomJeuneFille?: string;
}
