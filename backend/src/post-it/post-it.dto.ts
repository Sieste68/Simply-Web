import { Transform } from 'class-transformer';
import { IsBoolean, IsString, Length } from 'class-validator';
import { TEXTE_MAX } from './post-it.regles';

export class TextePostItDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @Length(1, TEXTE_MAX, {
    message: `Le texte doit faire de 1 à ${TEXTE_MAX} caractères`,
  })
  Texte: string;
}

export class CaducDto {
  @IsBoolean()
  Caduc: boolean;
}
