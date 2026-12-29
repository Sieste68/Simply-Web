import {
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { Transformer } from '../factures/dto/factures.dto';
import { nettoyer } from '../utilisateurs/utilisateurs.regles';
import { POPULATIONS, type Population } from './convocation.regles';

const Population = () =>
  IsIn(POPULATIONS, {
    message: 'La population est « bureau » ou « assemblee »',
  });

/** `GET /bureau/:id/convocation` : personnes à convoquer. */
export class PopulationDto {
  @Population()
  population: Population;

  /** `oui` : membres inactifs compris (assemblée). */
  @IsOptional()
  @IsIn(['oui', 'non'])
  inactifs?: 'oui' | 'non';
}

/** `POST /bureau/:id/convocation` (multipart : ces champs, et les fichiers « pieces »). */
export class ConvocationDto {
  @Population()
  Population: Population;

  @IsOptional()
  @IsIn(['oui', 'non'])
  Inactifs?: 'oui' | 'non';

  @Transformer(nettoyer)
  @IsString()
  @Matches(/\S/, { message: "L'objet est obligatoire" })
  @MaxLength(200, { message: "L'objet fait 200 caractères au plus" })
  Objet: string;

  @IsString()
  @Matches(/\S/, { message: 'Le message est obligatoire' })
  @MaxLength(10_000)
  Texte: string;

  /** Liste JSON des identifiants retenus ; absente : toutes les personnes qui ont une adresse. */
  @IsOptional()
  @IsString()
  @MaxLength(200_000)
  Membres?: string;

  /** `oui` : copie cachée à l'association ; absente : réglage par défaut de Paramètres, Messagerie. */
  @IsOptional()
  @IsIn(['oui', 'non'])
  CopieAssociation?: 'oui' | 'non';
}
