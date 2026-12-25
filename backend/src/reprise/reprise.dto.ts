import { IsString, Matches, MaxLength } from 'class-validator';
import { DEPOT_VALIDE } from './depot-reprise';

/** `POST /reprise/analyse` et `POST /reprise` : dépôt complet. */
export class DepotDto {
  @Matches(DEPOT_VALIDE, { message: 'Dépôt inconnu' })
  Depot: string;
}

/** `POST /reprise/depot/:depot/fichiers` (multipart : ce champ, et les fichiers « fichiers »). */
export class PaquetDto {
  /** Liste JSON des chemins relatifs des fichiers (webkitRelativePath), dans l'ordre d'envoi. */
  @IsString()
  @MaxLength(200_000)
  chemins: string;
}
