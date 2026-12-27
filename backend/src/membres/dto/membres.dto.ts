import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import {
  capitaliserMots,
  nettoyer,
  normaliserNom,
  normaliserPrenom,
} from '../../utilisateurs/utilisateurs.regles';
import { sansEspaces } from '../../parametres/parametres.regles';

const sansEspacesMajuscules = (valeur: string) =>
  sansEspaces(valeur).toUpperCase();
import { FILTRES_MEMBRES, NATURES_CONTACT } from '../membres.regles';
import type { FiltreMembres } from '../membres.regles';

const Transformer = (fonction: (valeur: string) => string) =>
  Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? fonction(value) : value,
  );

/** Zone absente acceptée, mais null refusé (contrairement à IsOptional). */
const Facultatif = () =>
  ValidateIf((_objet: object, valeur: unknown) => valeur !== undefined);

const DateJour = () =>
  Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: '$property doit être au format AAAA-MM-JJ',
  });

const Identifiant = () =>
  Matches(/^[0-9A-F]{32}$/, { message: "$property n'est pas un identifiant" });

class ChampsMembreDto {
  @Facultatif()
  @Transformer(normaliserNom)
  @IsString()
  @MaxLength(255)
  Nom?: string;

  @Facultatif()
  @Transformer(normaliserPrenom)
  @IsString()
  @MaxLength(255)
  Prenom?: string;

  /** Vrai = Monsieur, faux = Madame. */
  @Facultatif()
  @IsBoolean()
  Civilite?: boolean;

  /** null : date effacée. */
  @IsOptional()
  @DateJour()
  DatedeNaissance?: string | null;

  @IsOptional()
  @DateJour()
  DateInscription?: string | null;

  @IsOptional()
  @DateJour()
  DateSortie?: string | null;

  @Facultatif()
  @IsBoolean()
  EstUnProspect?: boolean;

  @IsOptional()
  @Transformer(nettoyer)
  @IsString()
  @MaxLength(255)
  TypeProspect?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(50000)
  Notes?: string | null;

  @Facultatif()
  @Transformer(nettoyer)
  @IsString()
  @MaxLength(255)
  Entreprise?: string;

  /** Client entreprise : contrôlé par le service ; vide accepté. */
  @Facultatif()
  @Transformer(sansEspaces)
  @IsString()
  @MaxLength(9, { message: 'Le SIREN doit faire 9 chiffres' })
  SIREN?: string;

  /** Prospect seulement (organisme public : Chorus Pro) ; contrôlé par le service ; vide accepté. */
  @Facultatif()
  @Transformer(sansEspaces)
  @IsString()
  @MaxLength(14, { message: 'Le SIRET doit faire 14 chiffres' })
  SIRET?: string;

  /** N° de TVA intracommunautaire, prospect seulement ; contrôlé par le service ; vide accepté. */
  @Facultatif()
  @Transformer(sansEspacesMajuscules)
  @IsString()
  @MaxLength(15, {
    message: 'Le n° de TVA intracommunautaire fait 15 caractères au plus',
  })
  NumTVA?: string;

  @Facultatif()
  @Transformer(nettoyer)
  @IsString()
  @MaxLength(255)
  Licence?: string;

  @Facultatif()
  @IsBoolean()
  DroitImage?: boolean;

  @Facultatif()
  @IsBoolean()
  Assurance?: boolean;

  /** Certificat médical. */
  @Facultatif()
  @IsBoolean()
  CM?: boolean;

  /** « Facturation à » ; null : facturé à lui-même. */
  @IsOptional()
  @Identifiant()
  Regroupement?: string | null;

  /** « Associé à » ; null : sans famille. */
  @IsOptional()
  @Identifiant()
  Famille?: string | null;
}

export class CreerMembreDto extends ChampsMembreDto {
  /** Obligatoire : 4D pose la question à la création. */
  @IsBoolean({ message: 'Préciser si le membre est actif' })
  Actif: boolean;
}

export class ModifierMembreDto extends ChampsMembreDto {
  @Facultatif()
  @IsBoolean()
  Actif?: boolean;
}

export class ListerMembresDto {
  @Facultatif()
  @IsIn(FILTRES_MEMBRES, { message: 'Filtre inconnu' })
  filtre?: FiltreMembres;

  /** Cherche dans le nom, le prénom et l'entreprise. */
  @Facultatif()
  @Transformer(nettoyer)
  @IsString()
  @MaxLength(100)
  recherche?: string;

  /** Seulement les membres de ce groupe. */
  @Facultatif()
  @Identifiant()
  groupe?: string;
}

export class AdresseDto {
  @Transformer(capitaliserMots)
  @IsString()
  @MaxLength(255)
  Adresse1: string;

  @Transformer(nettoyer)
  @IsString()
  @MaxLength(255)
  Adresse2: string;

  @Transformer(nettoyer)
  @IsString()
  @MaxLength(10)
  CP: string;

  @Transformer(capitaliserMots)
  @IsString()
  @MaxLength(50)
  Ville: string;

  @Transformer(capitaliserMots)
  @IsString()
  @MaxLength(30)
  Pays: string;

  /** Une seule par membre : la choisir retire ce rôle à l'ancienne. */
  @Facultatif()
  @IsBoolean()
  DefautCourrier?: boolean;

  @Facultatif()
  @IsBoolean()
  DefautFacturation?: boolean;
}

export class ContactDto {
  @IsIn(NATURES_CONTACT, { message: 'Nature de contact inconnue' })
  Nature: string;

  @Transformer(nettoyer)
  @IsString()
  @Length(1, 255, { message: 'La coordonnée est obligatoire' })
  Coordonnee: string;

  @IsBoolean()
  Principal: boolean;
}
