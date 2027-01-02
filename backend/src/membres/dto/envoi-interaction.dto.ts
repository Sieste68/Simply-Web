import {
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { Transformer } from '../../factures/dto/factures.dto';
import { EMAIL_REGEX, nettoyer } from '../../utilisateurs/utilisateurs.regles';

/** `POST /membres/:id/interactions/:idInteraction/envoi` (multipart : ces champs, et les fichiers « pieces »). */
export class EnvoiInteractionDto {
  @Transformer(nettoyer)
  @IsString()
  @MaxLength(254)
  @Matches(EMAIL_REGEX, { message: "L'adresse e-mail n'est pas valide" })
  Destinataire: string;

  @Transformer(nettoyer)
  @IsString()
  @Matches(/\S/, { message: "L'objet est obligatoire" })
  @MaxLength(200, { message: "L'objet fait 200 caractères au plus" })
  Objet: string;

  @IsString()
  @Matches(/\S/, { message: 'Le message est obligatoire' })
  @MaxLength(10_000)
  Texte: string;

  /** Liste JSON des pièces jointes de l'interaction à joindre ; absente : aucune. */
  @IsOptional()
  @IsString()
  @MaxLength(10_000)
  Documents?: string;

  /** « oui » ou « non » (multipart) ; absente : réglage par défaut de Paramètres, Messagerie. */
  @IsOptional()
  @IsIn(['oui', 'non'])
  CopieAssociation?: 'oui' | 'non';
}
