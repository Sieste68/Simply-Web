import { IsString, MaxLength } from 'class-validator';

export class CreerCleDto {
  @IsString()
  @MaxLength(500)
  Phrase!: string;

  @IsString()
  @MaxLength(500)
  Confirmation!: string;
}

export class VerifierPhraseDto {
  @IsString()
  @MaxLength(500)
  Phrase!: string;
}
