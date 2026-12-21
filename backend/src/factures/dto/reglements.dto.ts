import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsNumber,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { nettoyer } from '../../utilisateurs/utilisateurs.regles';
import { TYPES_PAIEMENT } from '../reglements.regles';

const Texte = () =>
  Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? nettoyer(value) : value,
  );

/** Règlement d'une facture émise, ou acompte sur un brouillon. */
export class SaisirReglementDto {
  /** Jamais négatif : un remboursement se fera par un avoir. */
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Le montant doit être un nombre à 2 décimales au plus' },
  )
  @Min(0.01, { message: 'Le montant doit être supérieur à 0' })
  @Max(9_999_999_999, { message: 'Le montant est trop grand' })
  Montant: number;

  @IsString()
  @Matches(/^[12]\d{3}-\d{2}-\d{2}$/, { message: 'La date est obligatoire' })
  DateEmission: string;

  @IsIn(TYPES_PAIEMENT, { message: 'Choisissez une nature de paiement' })
  TypePaiement: (typeof TYPES_PAIEMENT)[number];

  @Texte()
  @IsString()
  @MaxLength(50)
  NumeroCheque: string;

  /** Banque du chèque. Non gardée pour un acompte : la caisse n'a pas ce champ. */
  @Texte()
  @IsString()
  @MaxLength(100)
  Banque: string;

  @Texte()
  @IsString()
  @MaxLength(100)
  CodeImputation: string;

  @IsBoolean()
  CotisationSociale: boolean;
}

/** Raison d'une correction, gardée avec les anciennes valeurs. */
export class RetirerReglementDto {
  @Texte()
  @IsString()
  @Matches(/\S/, { message: 'Le motif est obligatoire' })
  @MaxLength(255)
  Motif: string;
}

export class CorrigerReglementDto extends SaisirReglementDto {
  @Texte()
  @IsString()
  @Matches(/\S/, { message: 'Le motif est obligatoire' })
  @MaxLength(255)
  Motif: string;
}
