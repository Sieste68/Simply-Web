import {
  IsBoolean,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { Transformer } from '../../factures/dto/factures.dto';
import { EMAIL_REGEX, nettoyer } from '../../utilisateurs/utilisateurs.regles';

export class EnvoyerDocumentDto {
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

  /** Copie cachée à l'association ; absente : réglage par défaut de Paramètres, Messagerie. */
  @IsOptional()
  @IsBoolean()
  CopieAssociation?: boolean;
}
