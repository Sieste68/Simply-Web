import {
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { Transformer } from '../factures/dto/factures.dto';
import { nettoyer } from '../utilisateurs/utilisateurs.regles';
import { ListerMembresDto } from './dto/membres.dto';

/** `POST /publipostage` (multipart : ces champs, et les fichiers « pieces ») ; filtre, recherche et groupe de la liste. */
export class PublipostageDto extends ListerMembresDto {
  @Transformer(nettoyer)
  @IsString()
  @Matches(/\S/, { message: "L'objet est obligatoire" })
  @MaxLength(200, { message: "L'objet fait 200 caractères au plus" })
  Objet: string;

  @IsString()
  @Matches(/\S/, { message: 'Le message est obligatoire' })
  @MaxLength(10_000)
  Texte: string;

  /** Liste JSON des identifiants retenus (parmi ceux de la liste) ; absente : tous ceux qui ont une adresse. */
  @IsOptional()
  @IsString()
  @MaxLength(200_000)
  Membres?: string;

  /** `oui` : copie cachée à l'association ; absente : réglage par défaut de Paramètres, Messagerie. */
  @IsOptional()
  @IsIn(['oui', 'non'])
  CopieAssociation?: 'oui' | 'non';
}
