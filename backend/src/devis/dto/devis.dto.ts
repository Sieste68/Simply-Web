import {
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import {
  CalculerFactureDto,
  Facultatif,
  Identifiant,
  Transformer,
} from '../../factures/dto/factures.dto';
import { nettoyer } from '../../utilisateurs/utilisateurs.regles';

export const FILTRES_DEVIS = [
  'tous',
  'brouillons',
  'attente',
  'acceptes',
  'refuses',
] as const;

export class ListerDevisDto {
  @IsOptional()
  @IsIn(FILTRES_DEVIS, { message: 'Filtre inconnu' })
  filtre?: (typeof FILTRES_DEVIS)[number];

  /** Cherché dans le numéro et le nom du client. */
  @IsOptional()
  @Transformer(nettoyer)
  @IsString()
  @MaxLength(100)
  recherche?: string;

  /** Devis de ce membre, ou de celui à qui il est facturé. */
  @IsOptional()
  @Identifiant()
  membre?: string;
}

/** Mêmes lignes et même remise qu'une facture. */
export class ModifierDevisDto extends CalculerFactureDto {
  /** Dernier jour où le client peut accepter. */
  @IsString()
  @Matches(/^[12]\d{3}-\d{2}-\d{2}$/, {
    message: 'La date de fin de validité est obligatoire',
  })
  ValidTo: string;

  @Transformer((v) => v.trim())
  @IsString()
  @MaxLength(1000, { message: 'La remarque fait 1 000 caractères au plus' })
  Remarque: string;

  /** Acheteur public (Chorus Pro), repris par la facture ; absent : inchangé (vide à la création). */
  @Facultatif()
  @Transformer((v) => v.trim())
  @IsString()
  @MaxLength(100, { message: 'Le code service fait 100 caractères au plus' })
  CodeService?: string;

  @Facultatif()
  @Transformer((v) => v.trim())
  @IsString()
  @MaxLength(50, {
    message: "Le numéro d'engagement fait 50 caractères au plus",
  })
  NumeroEngagement?: string;
}

export class CreerDevisDto extends ModifierDevisDto {
  @Identifiant()
  MembreUUID: string;
}

export class EmettreDevisDto {
  /** Total TTC affiché à l'utilisateur : l'émission est refusée s'il a changé. */
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Le total doit être un nombre à 2 décimales au plus' },
  )
  TTC: number;
}
