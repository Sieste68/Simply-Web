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
import { sansEspaces } from '../../parametres/parametres.regles';
import {
  capitaliserMots,
  EMAIL_REGEX,
  nettoyer,
} from '../../utilisateurs/utilisateurs.regles';
import type { FormeDon, NatureDon } from '../dons.regles';
import { FORMES_DON, NATURES_DON, PAIEMENTS_DON } from '../dons.regles';

const Texte = (fonction = nettoyer) =>
  Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? fonction(value) : value,
  );

const UUID = /^[0-9A-F]{32}$/;

export class ListerDonsDto {
  /** Année civile du don. */
  @IsOptional()
  @Matches(/^[12]\d{3}$/, { message: "L'année est incorrecte" })
  annee?: string;

  /** Cherché dans le nom, le prénom et le numéro. */
  @IsOptional()
  @Texte()
  @IsString()
  @MaxLength(100)
  recherche?: string;
}

/** Toutes les zones sont dans la requête ; vides si elles ne sont pas connues. */
export class DonDto {
  /** Membre donateur ; null s'il est saisi à la main. Les coordonnées restent celles de la requête. */
  @IsOptional()
  @Matches(UUID, { message: 'Membre inconnu' })
  MembreUUID: string | null;

  /** Vrai : `Nom` est la dénomination. */
  @IsBoolean()
  Entreprise: boolean;

  @IsIn(['', 'Madame', 'Monsieur'], { message: 'Civilité inconnue' })
  Civilite: string;

  @Texte()
  @IsString()
  @Matches(/\S/, { message: 'Le nom du donateur est obligatoire' })
  @MaxLength(255)
  Nom: string;

  @Texte()
  @IsString()
  @MaxLength(255)
  Prenom: string;

  /** Entreprise seulement. */
  @Texte()
  @IsString()
  @MaxLength(100)
  FormeJuridique: string;

  @Texte(sansEspaces)
  @IsString()
  @MaxLength(9, { message: 'Le SIREN doit faire 9 chiffres' })
  SIREN: string;

  @Texte()
  @IsString()
  @MaxLength(255)
  @Matches(new RegExp(`^$|${EMAIL_REGEX.source}`), {
    message: "L'adresse e-mail n'est pas valide",
  })
  Email: string;

  @Texte(capitaliserMots)
  @IsString()
  @MaxLength(255)
  Adresse1: string;

  @Texte(capitaliserMots)
  @IsString()
  @MaxLength(255)
  Adresse2: string;

  @Texte()
  @IsString()
  @MaxLength(10)
  CP: string;

  @Texte((v) => nettoyer(v).toLocaleUpperCase('fr-FR'))
  @IsString()
  @MaxLength(50)
  Ville: string;

  @Texte()
  @IsString()
  @MaxLength(30)
  Pays: string;

  @IsString()
  @Matches(/^[12]\d{3}-\d{2}-\d{2}$/, {
    message: 'La date du don est obligatoire',
  })
  DateDuDon: string;

  /** Valeur en euros, aussi pour un don en nature. */
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Le montant doit être un nombre à 2 décimales au plus' },
  )
  @Min(0.01, { message: 'Le montant doit être supérieur à 0' })
  @Max(9_999_999_999, { message: 'Le montant est trop grand' })
  Montant: number;

  @IsIn(NATURES_DON, { message: 'Nature du don inconnue' })
  Nature: NatureDon;

  @IsIn(FORMES_DON, { message: 'Forme du don inconnue' })
  Forme: FormeDon;

  /** Obligatoire pour la nature « autres » : biens ou prestations reçus. */
  @Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(2000)
  Detail: string;

  /** Vide si le don n'est pas en numéraire. */
  @IsIn(['', ...PAIEMENTS_DON], { message: 'Paiement inconnu' })
  TypePaiement: string;

  @Texte()
  @IsString()
  @MaxLength(50)
  NumeroCheque: string;

  /** Enregistré sur le mouvement de caisse, s'il y en a un. */
  @Texte()
  @IsString()
  @MaxLength(100)
  CodeImputation: string;
}

export class RetirerDonDto {
  @Texte()
  @IsString()
  @Matches(/\S/, { message: 'Le motif est obligatoire' })
  @MaxLength(255)
  Motif: string;
}

export class AnnulerDonDto {
  /** Court : il est écrit dans la description du mouvement inverse. */
  @Texte()
  @IsString()
  @Matches(/\S/, { message: 'Le motif est obligatoire' })
  @MaxLength(100)
  Motif: string;
}

const JOUR = /^[12]\d{3}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** Période d'un reçu annuel ou par période : un an au plus. */
export class PeriodeRecusDto {
  @Matches(JOUR, { message: 'Date de début incorrecte' })
  du: string;

  @Matches(JOUR, { message: 'Date de fin incorrecte' })
  au: string;
}

/** Dons d'un même donateur, couverts par un seul reçu. */
export class RecuGroupeDto {
  @IsArray()
  @ArrayNotEmpty({ message: 'Aucun don choisi' })
  @ArrayMaxSize(500)
  @Matches(UUID, { each: true, message: 'Don inconnu' })
  Dons: string[];
}

/** Même liste, en paramètre d'adresse (aperçu ouvert dans un onglet) : identifiants séparés par des virgules. */
export class ApercuGroupeDto {
  @Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? value.split(',') : value,
  )
  @IsArray()
  @ArrayNotEmpty({ message: 'Aucun don choisi' })
  @ArrayMaxSize(500)
  @Matches(UUID, { each: true, message: 'Don inconnu' })
  dons: string[];
}
