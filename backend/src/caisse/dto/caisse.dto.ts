import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { TYPES_PAIEMENT } from '../../factures/reglements.regles';
import { nettoyer } from '../../utilisateurs/utilisateurs.regles';

const Texte = () =>
  Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? nettoyer(value) : value,
  );

const DateJour = () =>
  Matches(/^[12]\d{3}-\d{2}-\d{2}$/, {
    message: '$property doit être au format AAAA-MM-JJ',
  });

export const FILTRES_CAISSE = [
  'tous',
  'recettes',
  'depenses',
  'averifier',
] as const;

export class PeriodeDto {
  /** Premier jour de la période, compris. */
  @IsOptional()
  @DateJour()
  du?: string;

  /** Dernier jour de la période, compris. */
  @IsOptional()
  @DateJour()
  au?: string;
}

export class ListerCaisseDto extends PeriodeDto {
  @IsOptional()
  @IsIn(FILTRES_CAISSE, { message: 'Filtre inconnu' })
  filtre?: (typeof FILTRES_CAISSE)[number];

  /** Code d'imputation exact, sans tenir compte de la casse ni des accents. */
  @IsOptional()
  @Texte()
  @IsString()
  @MaxLength(100)
  imputation?: string;

  /** Cherché dans la description, l'imputation, la pièce et le numéro de chèque. */
  @IsOptional()
  @Texte()
  @IsString()
  @MaxLength(100)
  recherche?: string;
}

/** Zones modifiables en caisse, même si le mouvement vient d'une facture. */
export class ClasserMouvementDto {
  @Texte()
  @IsString()
  @MaxLength(100)
  CodeImputation: string;

  /** Référence du justificatif. */
  @Texte()
  @IsString()
  @MaxLength(50)
  PieceNumero: string;
}

/** Mouvement saisi à la main ; le HT est calculé : TTC - TVA. */
export class MouvementDto extends ClasserMouvementDto {
  /** Faux : dépense. */
  @IsBoolean()
  Recette: boolean;

  @IsString()
  @Matches(/^[12]\d{3}-\d{2}-\d{2}$/, { message: 'La date est obligatoire' })
  DateEmission: string;

  @Texte()
  @IsString()
  @Matches(/\S/, { message: 'La description est obligatoire' })
  @MaxLength(255)
  Description: string;

  /** Jamais négatif : c'est le sens qui décide. */
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Le montant doit être un nombre à 2 décimales au plus' },
  )
  @Min(0.01, { message: 'Le montant doit être supérieur à 0' })
  @Max(9_999_999_999, { message: 'Le montant est trop grand' })
  MontantTTC: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'La TVA doit être un nombre à 2 décimales au plus' },
  )
  @Min(0, { message: 'La TVA ne peut pas être négative' })
  @Max(9_999_999_999, { message: 'La TVA est trop grande' })
  MontantTVA: number;

  @IsIn(TYPES_PAIEMENT, { message: 'Choisissez une nature de paiement' })
  TypePaiement: (typeof TYPES_PAIEMENT)[number];

  @Texte()
  @IsString()
  @MaxLength(50)
  NumeroCheque: string;

  @IsBoolean()
  CotisationSociale: boolean;
}

export class VerifierMouvementsDto {
  @IsArray()
  @ArrayNotEmpty({ message: 'Choisir au moins un mouvement' })
  @ArrayMaxSize(1000, { message: '1 000 mouvements au plus à la fois' })
  @Matches(/^[0-9A-F]{32}$/, { each: true, message: 'Mouvement inconnu' })
  Mouvements: string[];

  /** Recettes moins dépenses affichées, en euros : refus si un montant a changé. */
  @IsNumber({ maxDecimalPlaces: 2 })
  Total: number;
}

export class AnnulerMouvementDto {
  /** Court : il est écrit dans la description du mouvement inverse. */
  @Texte()
  @IsString()
  @Matches(/\S/, { message: 'Le motif est obligatoire' })
  @MaxLength(100)
  Motif: string;
}

export class RetirerMouvementDto {
  @Texte()
  @IsString()
  @Matches(/\S/, { message: 'Le motif est obligatoire' })
  @MaxLength(255)
  Motif: string;
}

export class RenommerImputationDto {
  /** Tel qu'il est enregistré, espaces compris. */
  @IsString()
  @MaxLength(255)
  @Matches(/\S/, { message: 'Le code à renommer est obligatoire' })
  Ancien: string;

  @Texte()
  @IsString()
  @MaxLength(100)
  @Matches(/\S/, { message: 'Le nouveau code est obligatoire' })
  Nouveau: string;

  /** Vrai si l'utilisateur a accepté de réunir deux codes existants. */
  @IsBoolean()
  Fusion: boolean;
}
