import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import type { MotifTVA } from '../../parametres/tva.regles';
import { MOTIFS_TVA } from '../../parametres/tva.regles';
import { nettoyer } from '../../utilisateurs/utilisateurs.regles';
import { TYPES_FACTURE } from '../factures.regles';

/** Zone absente acceptée, mais null refusé (contrairement à IsOptional). */
export const Facultatif = () =>
  ValidateIf((_objet: object, valeur: unknown) => valeur !== undefined);

export const Transformer = (fonction: (valeur: string) => string) =>
  Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? fonction(value) : value,
  );

export const Identifiant = () =>
  Matches(/^[0-9A-F]{32}$/, { message: "$property n'est pas un identifiant" });

const Decimal = (message: string) =>
  IsNumber({ maxDecimalPlaces: 2 }, { message });

export const FILTRES_FACTURES = [
  'toutes',
  'brouillons',
  'impayees',
  'avoirs',
] as const;

export class ListerFacturesDto {
  @IsOptional()
  @IsIn(FILTRES_FACTURES, { message: 'Filtre inconnu' })
  filtre?: (typeof FILTRES_FACTURES)[number];

  /** Cherché dans le numéro et le nom du client. */
  @IsOptional()
  @Transformer(nettoyer)
  @IsString()
  @MaxLength(100)
  recherche?: string;

  /** Factures de ce membre, ou de celui à qui il est facturé. */
  @IsOptional()
  @Identifiant()
  membre?: string;
}

export class LigneFactureDto {
  @Transformer(nettoyer)
  @IsString()
  @MaxLength(255)
  CodeActivite: string;

  @Transformer(nettoyer)
  @IsString()
  @MaxLength(255)
  Description: string;

  @IsInt({ message: 'La quantité doit être un nombre entier' })
  @Min(1, { message: 'La quantité doit être au moins 1' })
  @Max(100_000, { message: 'La quantité est trop grande' })
  Quantite: number;

  /** Prix unitaire HT. */
  @Decimal('Le prix doit être un nombre à 2 décimales au plus')
  @Min(0, { message: 'Un prix ne peut pas être négatif : utiliser la remise' })
  @Max(9_999_999, { message: 'Le prix est trop grand' })
  MontantHT: number;

  /** En pourcentage : 20 pour 20 %. */
  @Decimal('Le taux de TVA doit être un nombre à 2 décimales au plus')
  @Min(0, { message: 'Le taux de TVA doit être compris entre 0 et 100' })
  @Max(100, { message: 'Le taux de TVA doit être compris entre 0 et 100' })
  TauxTVA: number;

  /** Motif d'exonération ; vide ou absent si le taux s'applique. */
  @IsOptional()
  @IsIn(MOTIFS_TVA, { message: "Motif d'exonération inconnu" })
  MotifTVA?: MotifTVA;
}

/** Ce qui suffit au calcul des totaux. */
export class CalculerFactureDto {
  @IsArray()
  @ArrayMaxSize(500, { message: '500 lignes au plus' })
  @ValidateNested({ each: true })
  @Type(() => LigneFactureDto)
  Lignes: LigneFactureDto[];

  /** Remise en pourcentage ; si elle n'est pas nulle, elle fixe `RemiseCalculee`. */
  @Decimal('La remise doit être un nombre à 2 décimales au plus')
  @Min(0, { message: 'La remise doit être comprise entre 0 et 100 %' })
  @Max(100, { message: 'La remise doit être comprise entre 0 et 100 %' })
  Remise: number;

  /** Remise en euros, HT ; ignorée si `Remise` n'est pas nulle. */
  @Decimal('La remise doit être un nombre à 2 décimales au plus')
  @Min(0, { message: 'La remise ne peut pas être négative' })
  @Max(9_999_999_999)
  RemiseCalculee: number;
}

export class ModifierFactureDto extends CalculerFactureDto {
  @IsIn(TYPES_FACTURE, { message: 'Type de facture inconnu' })
  Type: (typeof TYPES_FACTURE)[number];

  @Transformer((v) => v.trim())
  @IsString()
  @MaxLength(1000, { message: 'La remarque fait 1 000 caractères au plus' })
  Remarque: string;

  /** Acheteur public (Chorus Pro) : code service, BT-10 ; absent : inchangé (vide à la création). */
  // Mêmes zones dans ModifierDevisDto
  @Facultatif()
  @Transformer((v) => v.trim())
  @IsString()
  @MaxLength(100, { message: 'Le code service fait 100 caractères au plus' })
  CodeService?: string;

  /** N° d'engagement (bon de commande) de l'acheteur, BT-13 ; absent : inchangé (vide à la création). */
  @Facultatif()
  @Transformer((v) => v.trim())
  @IsString()
  @MaxLength(50, {
    message: "Le numéro d'engagement fait 50 caractères au plus",
  })
  NumeroEngagement?: string;
}

export class EmettreFactureDto {
  /** Total TTC affiché à l'utilisateur : l'émission est refusée s'il a changé. */
  @Decimal('Le total doit être un nombre à 2 décimales au plus')
  TTC: number;

  /** L'utilisateur accepte d'émettre la facture d'un client sans e-mail. */
  @IsBoolean()
  SansEmail: boolean;
}

export class DeduireAcomptesDto {
  /** Factures d'acompte à déduire dans le brouillon ; liste vide : n'en déduire aucune. */
  @IsArray()
  @ArrayMaxSize(100, { message: "100 factures d'acompte au plus" })
  @Matches(/^[0-9A-F]{32}$/, {
    each: true,
    message: "Facture d'acompte inconnue",
  })
  Factures: string[];
}

export class AnnulerFactureDto {
  /** Imprimé sur l'avoir. */
  @Transformer(nettoyer)
  @IsString()
  @Matches(/\S/, { message: 'Le motif est obligatoire' })
  @MaxLength(255)
  Motif: string;

  /** Somme à rembourser affichée à l'utilisateur : refus si un règlement a changé entre-temps. */
  @Decimal('Le montant doit être un nombre à 2 décimales au plus')
  ARembourser: number;

  /** L'utilisateur accepte d'émettre l'avoir d'un client sans e-mail. */
  @IsBoolean()
  SansEmail: boolean;
}

export class CreerFactureDto extends ModifierFactureDto {
  @Identifiant()
  MembreUUID: string;
}
