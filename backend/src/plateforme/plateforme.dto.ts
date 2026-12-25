import { Transform } from 'class-transformer';
import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { nettoyer } from '../utilisateurs/utilisateurs.regles';

const nettoyerTexte = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? nettoyer(value) : value;

export const MODES_PLATEFORME = ['essai', 'production'] as const;
export type ModePlateforme = (typeof MODES_PLATEFORME)[number];

/** Réglages de la plateforme agréée (norme AFNOR XP Z12-013 : jeton OAuth 2 « client credentials »). */
export class ModifierPlateformeDto {
  @Transform(nettoyerTexte)
  @IsString()
  @MaxLength(100)
  Nom: string;

  /** Adresse de base de l'API ; vide tant qu'elle n'est pas connue. HTTPS contrôlé par le service. */
  @Transform(nettoyerTexte)
  @IsString()
  @MaxLength(500)
  AdresseApi: string;

  /** Adresse où demander le jeton d'accès. */
  @Transform(nettoyerTexte)
  @IsString()
  @MaxLength(500)
  AdresseJeton: string;

  @Transform(nettoyerTexte)
  @IsString()
  @MaxLength(255)
  IdentifiantClient: string;

  /** Absent : secret inchangé. */
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Le secret ne peut pas être vide' })
  @MaxLength(1024)
  Secret?: string;

  @IsIn(MODES_PLATEFORME, { message: 'Mode inconnu' })
  Mode: ModePlateforme;
}
