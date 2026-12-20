import { Transform } from 'class-transformer';
import { IsString, Length, Matches, MaxLength } from 'class-validator';
import { BIC_REGEX, sansEspaces } from '../../parametres/parametres.regles';
import { capitaliserMots } from '../../utilisateurs/utilisateurs.regles';

const Transformer = (fonction: (valeur: string) => string) =>
  Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? fonction(value) : value,
  );

const compacter = (valeur: string) => sansEspaces(valeur).toUpperCase();

export class RibDto {
  @Transformer(capitaliserMots)
  @IsString()
  @MaxLength(255)
  Banque: string;

  @Transformer(compacter)
  @IsString()
  @Length(1, 34, { message: "L'IBAN est obligatoire (34 caractères au plus)" })
  IBAN: string;

  /** Peut être vide. */
  @Transformer(compacter)
  @IsString()
  @Matches(BIC_REGEX, { message: 'Le BIC est incorrect (8 ou 11 caractères)' })
  BIC: string;
}
