import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
} from 'class-validator';
import { EMAIL_REGEX, nettoyer } from '../utilisateurs.regles';
import { MotDePasseRobuste } from './mot-de-passe-robuste';

const nettoyerTexte = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? nettoyer(value) : value;

export class CreerUtilisateurDto {
  @Transform(nettoyerTexte)
  @IsString()
  @Length(1, 5, { message: 'Les initiales doivent faire de 1 à 5 caractères' })
  Initiales: string;

  @Transform(nettoyerTexte)
  @IsString()
  @Length(1, 50, { message: 'Le nom doit faire de 1 à 50 caractères' })
  Nom: string;

  @Transform(nettoyerTexte)
  @IsString()
  @Length(1, 25, { message: 'Le prénom doit faire de 1 à 25 caractères' })
  Prenom: string;

  @Transform(nettoyerTexte)
  @IsString()
  @MaxLength(255)
  @Matches(EMAIL_REGEX, { message: "L'adresse e-mail n'est pas valide" })
  Email: string;

  @IsString()
  @IsNotEmpty({ message: 'Le mot de passe est obligatoire' })
  @MotDePasseRobuste()
  MotDePasse: string;

  @IsString()
  Confirmation: string;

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
