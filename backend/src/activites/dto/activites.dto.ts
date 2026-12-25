import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import type { MotifTVA } from '../../parametres/tva.regles';
import { MOTIFS_TVA } from '../../parametres/tva.regles';
import {
  capitaliserMots,
  nettoyer,
} from '../../utilisateurs/utilisateurs.regles';

const Transformer = (fonction: (valeur: string) => string) =>
  Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? fonction(value) : value,
  );

const DateJour = () =>
  Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: '$property doit être au format AAAA-MM-JJ',
  });

export const FILTRES_ACTIVITES = ['toutes', 'avenir'] as const;

export class ListerActivitesDto {
  @IsOptional()
  @IsIn(FILTRES_ACTIVITES, { message: 'Filtre inconnu' })
  filtre?: (typeof FILTRES_ACTIVITES)[number];

  /** Cherché dans le code et la description. */
  @IsOptional()
  @Transformer(nettoyer)
  @IsString()
  @MaxLength(100)
  recherche?: string;
}

/** Fiche complète, à la création comme à la modification. */
export class ActiviteDto {
  @Transformer(capitaliserMots)
  @IsString()
  @Length(1, 10, { message: 'Le code doit faire de 1 à 10 caractères' })
  Code: string;

  @Transformer(capitaliserMots)
  @IsString()
  @MaxLength(255)
  Description: string;

  /** Négatif accepté, comme dans 4D. */
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Le tarif doit être un nombre à 2 décimales au plus' },
  )
  @Min(-9_999_999)
  @Max(9_999_999)
  Tarif: number;

  /** En pourcentage : 20 pour 20 %. */
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Le taux de TVA doit être un nombre à 2 décimales au plus' },
  )
  @Min(0, { message: 'Le taux de TVA doit être compris entre 0 et 100' })
  @Max(100, { message: 'Le taux de TVA doit être compris entre 0 et 100' })
  TauxTVA: number;

  /** Motif d'exonération ; vide ou absent si le taux s'applique. */
  @IsOptional()
  @IsIn(MOTIFS_TVA, { message: "Motif d'exonération inconnu" })
  MotifTVA?: MotifTVA;

  /** Vrai : prestation, sans dates. */
  @IsBoolean()
  Prestation: boolean;

  /** Cotisation sans contrepartie réelle, ouvrant droit à reçu fiscal ; absent : faux à la création, inchangé sinon. */
  @IsOptional()
  @IsBoolean()
  CotisationRecu?: boolean;

  @IsOptional()
  @DateJour()
  DateDebut?: string | null;

  @IsOptional()
  @DateJour()
  DateFin?: string | null;

  /** Nommée « Quantité » à l'écran, comme dans 4D. */
  @IsInt({ message: 'La quantité doit être un nombre entier' })
  @Min(0)
  @Max(1_000_000)
  Duree: number;
}
