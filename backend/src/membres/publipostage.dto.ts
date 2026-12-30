import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { Transformer } from '../factures/dto/factures.dto';
import { nettoyer } from '../utilisateurs/utilisateurs.regles';
import { ListerMembresDto } from './dto/membres.dto';

/**
 * Destinataires d'un e-mail aux membres : la liste affichée (filtre, recherche, groupe), ou les membres
 * d'un ou plusieurs groupes cochés dans la fenêtre (demandé le 30/12/2026).
 */
export class DestinatairesPublipostageDto extends ListerMembresDto {
  /** Identifiants de groupes séparés par des virgules ; présents : membres de l'un d'eux, la liste affichée est ignorée. */
  @IsOptional()
  @Matches(/^[0-9A-F]{32}(,[0-9A-F]{32}){0,99}$/, {
    message: 'Groupes : liste d’identifiants attendue',
  })
  groupes?: string;
}

/** `POST /publipostage` (multipart : ces champs, et les fichiers « pieces »). */
export class PublipostageDto extends DestinatairesPublipostageDto {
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
}
