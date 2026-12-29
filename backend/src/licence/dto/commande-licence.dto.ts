import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class CommandeLicenceDto {
  /** Évolutions souhaitées (facultatif). */
  @IsString()
  @MaxLength(4000)
  Evolutions!: string;

  /** Être tenu informé des évolutions par courriel. */
  @IsBoolean()
  Informee!: boolean;

  /** Copie cachée à l'association ; absente : réglage par défaut de Paramètres, Messagerie. */
  @IsOptional()
  @IsBoolean()
  CopieAssociation?: boolean;
}
