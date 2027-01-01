import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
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
import {
  capitaliserMots,
  EMAIL_REGEX,
  nettoyer,
} from '../../utilisateurs/utilisateurs.regles';
import {
  BIC_REGEX,
  formaterRNA,
  MOYENS_PAIEMENT,
  RNA_REGEX,
  sansEspaces,
} from '../parametres.regles';
import type { MotifExoneration, RegimeTVA } from '../tva.regles';
import { MOTIFS_EXONERATION, REGIMES_TVA } from '../tva.regles';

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

  /** RNA, ou n° au registre des associations en Alsace-Moselle ; absent : inchangé. */
  @IsOptional()
  @Transformer(formaterRNA)
  @IsString()
  @MaxLength(30)
  @Matches(RNA_REGEX, {
    message: 'Le numéro RNA est incorrect (W suivi de 9 caractères)',
  })
  NumeroRNA?: string;

  /** Association inscrite de droit local (Alsace-Moselle) ; absent : inchangé. */
  @IsOptional()
  @IsBoolean()
  DroitLocal?: boolean;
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
  @Matches(BIC_REGEX, {
    message: 'Le BIC est incorrect (8 ou 11 caractères)',
  })
  BIC: string;

  @IsIn(MOYENS_PAIEMENT.map((m) => m.Code), {
    message: 'Moyen de paiement inconnu',
  })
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

  @IsIn(REGIMES_TVA, { message: 'Régime de TVA inconnu' })
  ExonerationTVA: RegimeTVA;

  /** Motif appliqué à tout si le régime est « 261 » ; les activités le choisissent si « mixte ». */
  @IsIn(MOTIFS_EXONERATION, { message: "Motif d'exonération inconnu" })
  MotifExoneration: MotifExoneration;

  /** Taux proposés pour les activités, en pourcentage (20 pour 20 %). */
  @IsArray()
  @ArrayMinSize(1, { message: 'Indiquez au moins un taux de TVA' })
  @ArrayMaxSize(20)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { each: true, message: 'Un taux de TVA a plus de 2 décimales' },
  )
  @Min(0, { each: true, message: 'Un taux de TVA est inférieur à 0' })
  @Max(100, { each: true, message: 'Un taux de TVA dépasse 100' })
  TauxTVA: number[];

  /** Taux d'une nouvelle activité ; doit faire partie de TauxTVA. */
  @IsNumber({ maxDecimalPlaces: 2 })
  TauxTVADefaut: number;

  /** Argent disponible au début du jour DateSoldeDepart (négatif permis : découvert). Absent : inchangé. */
  @IsOptional()
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Le solde de départ a plus de 2 décimales' },
  )
  @Min(-999999999.99)
  @Max(999999999.99)
  SoldeDepart?: number;

  /** AAAA-MM-JJ ; vide : pas de solde de départ. Absent : inchangé. */
  @IsOptional()
  @Matches(/^(\d{4}-\d{2}-\d{2})?$/, {
    message: 'La date du solde de départ est incorrecte',
  })
  DateSoldeDepart?: string;
}

export class ModifierOptionsDto {
  /** Mois du premier jour de la saison de gestion ; 1 : année civile. */
  @IsInt()
  @Min(1)
  @Max(12)
  DebutSaison: number;

  @IsBoolean()
  DonActif: boolean;

  @IsBoolean()
  BureauActif: boolean;

  @IsBoolean()
  DevisActif: boolean;

  /** Validité proposée pour un nouveau devis, en mois. */
  @IsInt()
  @Min(1)
  @Max(24)
  DevisValiditeMois: number;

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

  /** Onglet Documents aussi sur les fiches des membres (toujours sur celles des prospects). Absent : inchangé. */
  @IsOptional()
  @IsBoolean()
  DocumentsMembres?: boolean;
}

/** Textes libres, retours à la ligne gardés ; vides : rien n'est ajouté. */
export class ModifierLettresTypesDto {
  /** Message qui accompagne une facture envoyée par e-mail. */
  @IsString()
  @MaxLength(10_000)
  MailFacture: string;

  /** Message qui accompagne un devis envoyé par e-mail. */
  @IsString()
  @MaxLength(10_000)
  MailDevis: string;

  /** Message qui accompagne un reçu fiscal envoyé par e-mail. */
  @IsString()
  @MaxLength(10_000)
  MailRecu: string;

  /** Ajoutées au pied des devis. */
  @IsString()
  @MaxLength(10_000)
  ConditionsSpecifiques: string;

  /** Texte proposé pour un e-mail aux membres (publipostage). Absent : inchangé. */
  @IsOptional()
  @IsString()
  @MaxLength(10_000)
  MailInformation?: string;
}

/** Option de Contrôle des sceaux (30/12/2026) : corrections de la caisse réservées à ceux qui en ont le droit. */
export class ModifierCorrectionsDto {
  @IsBoolean()
  Restreindre: boolean;
}

export class ModifierInactiviteDto {
  /** 0 : pas de déconnexion. */
  @IsInt()
  @Min(0)
  @Max(1440)
  Minutes: number;
}
