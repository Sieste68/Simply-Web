import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  capitaliserMots,
  EMAIL_REGEX,
  nettoyer,
} from '../../utilisateurs/utilisateurs.regles';
import {
  EXONERATIONS_TVA,
  MOYENS_PAIEMENT,
  sansEspaces,
} from '../parametres.regles';

const Transformer = (fonction: (valeur: string) => string) =>
  Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? fonction(value) : value,
  );

const compacter = (valeur: string) => sansEspaces(valeur).toUpperCase();

/** Toutes les zones sont obligatoires dans la requête, mais peuvent être vides (sauf le nom). */
export class ModifierAssociationDto {
  @Transformer(nettoyer)
  @IsString()
  @Length(1, 255, { message: "Le nom de l'association est obligatoire" })
  Nom: string;

  @Transformer(capitaliserMots)
  @IsString()
  @MaxLength(255)
  Adresse1: string;

  @Transformer(capitaliserMots)
  @IsString()
  @MaxLength(255)
  Adresse2: string;

  @Transformer(nettoyer)
  @IsString()
  @MaxLength(10)
  CP: string;

  @Transformer((v) => nettoyer(v).toLocaleUpperCase('fr-FR'))
  @IsString()
  @MaxLength(255)
  Ville: string;

  @Transformer(nettoyer)
  @IsString()
  @MaxLength(255)
  @Matches(new RegExp(`^$|${EMAIL_REGEX.source}`), {
    message: "L'adresse e-mail n'est pas valide",
  })
  Email: string;

  @Transformer(sansEspaces)
  @IsString()
  @MaxLength(14)
  SIRET: string;

  @Transformer(compacter)
  @IsString()
  @MaxLength(10)
  APE: string;

  /** Absent : calculé depuis le SIRET. */
  @IsOptional()
  @Transformer(compacter)
  @IsString()
  @MaxLength(15)
  NumTVA?: string;
}

export class ModifierFacturationDto {
  @Transformer(capitaliserMots)
  @IsString()
  @MaxLength(255)
  Banque: string;

  @Transformer(compacter)
  @IsString()
  @MaxLength(34)
  IBAN: string;

  @Transformer(compacter)
  @IsString()
  @Matches(/^$|^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/, {
    message: 'Le BIC est incorrect (8 ou 11 caractères)',
  })
  BIC: string;

  @IsIn(
    MOYENS_PAIEMENT.map((m) => m.Code),
    { message: 'Moyen de paiement inconnu' },
  )
  MoyenPaiement: string;

  /** Vide : texte légal par défaut sur les factures. */
  @IsString()
  @MaxLength(2000)
  Penalite: string;

  @IsString()
  @MaxLength(255)
  Assureur: string;

  @IsString()
  @MaxLength(255)
  PoliceAssurance: string;

  @IsIn(EXONERATIONS_TVA, { message: 'Exonération de TVA inconnue' })
  ExonerationTVA: (typeof EXONERATIONS_TVA)[number];
}

export class ModifierOptionsDto {
  @IsBoolean()
  DonActif: boolean;

  @IsBoolean()
  BureauActif: boolean;

  @IsBoolean()
  DevisActif: boolean;

  /** Vrai : un don ne crée pas de mouvement de caisse. */
  @IsBoolean()
  DonSansCaisse: boolean;

  @IsBoolean()
  PostItActifs: boolean;

  @IsBoolean()
  PostItAuDemarrage: boolean;

  @IsInt()
  @Min(1)
  @Max(3650)
  PostItDelaiJours: number;
}

export class ModifierInactiviteDto {
  /** 0 : pas de déconnexion. */
  @IsInt()
  @Min(0)
  @Max(1440)
  Minutes: number;
}
