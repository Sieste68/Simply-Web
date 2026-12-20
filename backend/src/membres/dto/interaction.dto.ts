import { Transform } from 'class-transformer';
import { IsString, Matches, MaxLength } from 'class-validator';
import { nettoyer } from '../../utilisateurs/utilisateurs.regles';

const Nettoyer = () =>
  Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? nettoyer(value) : value,
  );

export class InteractionDto {
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: '$property doit être au format AAAA-MM-JJ',
  })
  Quand: string;

  /** Saisie libre, comme dans 4D ; NATURES_INTERACTION ne fait que proposer. */
  @Nettoyer()
  @IsString()
  @MaxLength(255)
  Nature: string;

  @Nettoyer()
  @IsString()
  @MaxLength(255)
  Sujet: string;

  @IsString()
  @MaxLength(50000)
  Commentaire: string;
}
