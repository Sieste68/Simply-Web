import { IsIn, Matches } from 'class-validator';
import {
  TABLES_VERROUILLABLES,
  type TableVerrouillable,
} from '../verrous.regles';

/** Fiche visée par un verrou. */
export class VerrouDto {
  @IsIn(TABLES_VERROUILLABLES, { message: 'Table non verrouillable' })
  Table: TableVerrouillable;

  @Matches(/^[0-9A-F]{32}$/, { message: "Id n'est pas un identifiant" })
  Id: string;
}
