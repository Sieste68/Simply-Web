import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { nettoyer } from '../../utilisateurs/utilisateurs.regles';

const Identifiant = (each = false) =>
  Matches(/^[0-9A-F]{32}$/, {
    each,
    message: "$property n'est pas un identifiant",
  });

const DateJour = () =>
  Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: '$property doit être au format AAAA-MM-JJ',
  });

const Liste = () => (cible: object, nom: string) => {
  IsArray()(cible, nom);
  ArrayMinSize(1, { message: 'Aucune fiche choisie' })(cible, nom);
  ArrayMaxSize(5000)(cible, nom);
};

export class CandidatsDto {
  /** Cherché dans le nom, le prénom et l'entreprise. */
  @IsOptional()
  @Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? nettoyer(value) : value,
  )
  @IsString()
  @MaxLength(100)
  recherche?: string;

  /** « true » : sans les fiches d'entreprise (case cochée par défaut dans 4D). */
  @IsOptional()
  @IsIn(['true', 'false'])
  sansEntreprises?: string;
}

export class InscrireMembresDto {
  @Liste()
  @Identifiant(true)
  Membres: string[];
}

export class RetirerParticipationsDto {
  @Liste()
  @Identifiant(true)
  Participations: string[];
}

export class PresenceDto extends RetirerParticipationsDto {
  @IsBoolean()
  Present: boolean;
}

/** Participation saisie depuis la fiche du membre. */
export class ModifierParticipationDto {
  /** Date de la prestation ; à la création, absente : date de début de l'activité (4D). */
  @IsOptional()
  @DateJour()
  DatePresta?: string | null;

  /** Remplace la description de l'activité dans la fiche du membre. */
  @IsOptional()
  @Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? nettoyer(value) : value,
  )
  @IsString()
  @MaxLength(255)
  Detail?: string;

  @IsOptional()
  @IsBoolean()
  Present?: boolean;
}

export class AjouterParticipationDto extends ModifierParticipationDto {
  @Identifiant()
  ActiviteUUID: string;
}
