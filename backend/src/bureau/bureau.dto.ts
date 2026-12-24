import { applyDecorators } from '@nestjs/common';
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

  /** Déclaration du changement ; absente : inchangée, null : effacée. */
  @IsOptional()
  @ValidateIf((_, valeur) => valeur !== null)
  @DateJour()
  DateDeclaration?: string | null;

  /** Récépissé reçu ; absent : inchangé, null : effacé. */
  @IsOptional()
  @ValidateIf((_, valeur) => valeur !== null)
  @DateJour()
  DateRecepisse?: string | null;
}

/** Nouveau mandat recopié du plus récent. */
export class NouveauMandatDto {
  /** AG qui élit le nouveau bureau : début et date d'AG du nouveau mandat. */
  @DateJour()
  DateAG: string;

  /** Vrai : le mandat recopié, s'il n'a pas de fin, se termine ce même jour (passation de pouvoir). */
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

/** Texte nettoyé, vide permis. */
const Texte = (longueur: number) =>
  applyDecorators(Nettoyer(), IsString(), MaxLength(longueur));

/** Informations déclarées d'un dirigeant ; toutes présentes dans la requête, vides permises. */
export class DeclarationDto {
  /** Tous les prénoms, dans l'ordre de l'état civil. */
  @Texte(255)
  Prenoms: string;

  @Texte(150)
  Profession: string;

  @Texte(100)
  Nationalite: string;

  @Texte(255)
  Adresse1: string;

  @Texte(255)
  Adresse2: string;

  @Texte(20)
  CP: string;

  @Texte(100)
  Ville: string;

  @Texte(100)
  Pays: string;

  /** AAAA-MM-JJ, ou vide. */
  @IsString()
  @Matches(/^$|^\d{4}-\d{2}-\d{2}$/, {
    message: 'DateNaissance doit être au format AAAA-MM-JJ',
  })
  DateNaissance: string;

  @Texte(150)
  LieuNaissance: string;
}
