import { Transform } from 'class-transformer';
import {
  IsBoolean,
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
import { nettoyerSignature, SIGNATURE_MAX } from '../signature';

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

  /** Signature des e-mails écrits par l'association ; absente : inchangée, vide : « Cordialement, » et le nom. */
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? nettoyerSignature(value) : value,
  )
  @IsString()
  @MaxLength(SIGNATURE_MAX, {
    message: `La signature ne doit pas dépasser ${SIGNATURE_MAX} caractères`,
  })
  Signature?: string;

  /** Copie cachée à l'association proposée par défaut à chaque envoi ; absente : inchangée. */
  @IsOptional()
  @IsBoolean()
  CopieAssociation?: boolean;
}
