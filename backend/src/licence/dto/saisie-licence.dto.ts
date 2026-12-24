import { IsString, MaxLength, MinLength } from 'class-validator';

export class SaisieLicenceDto {
  /** Clé reçue de l'éditeur (SAW1.…), retours à la ligne permis. */
  @IsString()
  @MinLength(1, { message: 'Collez la clé de licence reçue' })
  @MaxLength(4000)
  Cle!: string;
}
