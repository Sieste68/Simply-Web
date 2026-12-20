import { Transform } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { EMAIL_REGEX, nettoyer } from '../../utilisateurs/utilisateurs.regles';

const nettoyerTexte = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? nettoyer(value) : value;

export class ModifierMessagerieDto {
  @Transform(nettoyerTexte)
  @IsString()
  @MaxLength(255)
  @Matches(/^[a-zA-Z0-9.:-]+$/, { message: "Le serveur SMTP n'est pas valide" })
  Hote: string;

  @IsInt({ message: 'Le port doit être un nombre entier' })
  @Min(1)
  @Max(65535)
  Port: number;

  /** Vide : serveur sans authentification. */
  @Transform(nettoyerTexte)
  @IsString()
  @MaxLength(255)
  Utilisateur: string;

  /** Absent : mot de passe inchangé. */
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Le mot de passe ne peut pas être vide' })
  @MaxLength(1024)
  MotDePasse?: string;

  @Transform(nettoyerTexte)
  @IsString()
  @MaxLength(255)
  @Matches(EMAIL_REGEX, { message: "L'adresse d'expédition n'est pas valide" })
  Expediteur: string;

  @Transform(nettoyerTexte)
  @IsString()
  @MaxLength(255)
  NomExpediteur: string;
}
