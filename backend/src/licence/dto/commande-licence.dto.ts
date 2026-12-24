import { IsBoolean, IsString, MaxLength } from 'class-validator';

export class CommandeLicenceDto {
  /** Évolutions souhaitées (facultatif). */
  @IsString()
  @MaxLength(4000)
  Evolutions!: string;

  /** Être tenu informé des évolutions par courriel. */
  @IsBoolean()
  Informee!: boolean;
}
