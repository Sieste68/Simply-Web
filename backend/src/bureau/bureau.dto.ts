import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { nettoyer } from '../utilisateurs/utilisateurs.regles';

const DateJour = () =>
  Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: '$property doit être au format AAAA-MM-JJ',
  });

const Nettoyer = () =>
  Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? nettoyer(value) : value,
  );

/** Mandat, à la création comme à la modification. Dates au format AAAA-MM-JJ. */
export class MandatDto {
  @DateJour()
  DateDebut: string;

  /** Vide : mandat sans fin connue. Une fin future est permise (décision F). */
  @IsOptional()
  @ValidateIf((_, valeur) => valeur !== null)
  @DateJour()
  DateFin?: string | null;

  @IsOptional()
  @ValidateIf((_, valeur) => valeur !== null)
  @DateJour()
  DateAG?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(2000)
  Description?: string;
}

/** Nouveau mandat recopié du plus récent. */
export class NouveauMandatDto {
  @DateJour()
  DateDebut: string;

  /** Vrai : le mandat recopié, s'il n'a pas de fin, se termine la veille. */
  @IsBoolean()
  ClorePrecedent: boolean;
}

export class FonctionDto {
  @Nettoyer()
  @IsString()
  @Length(1, 100, { message: 'La fonction doit faire de 1 à 100 caractères' })
  Fonction: string;
}

export class PersonneDto extends FonctionDto {
  @IsString()
  @Matches(/^[0-9A-F]{32}$/, { message: 'Membre inconnu' })
  MembreUUID: string;
}
