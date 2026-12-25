import { IsString, Matches, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';
import { nettoyer } from '../../utilisateurs/utilisateurs.regles';

const Texte = () =>
  Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? nettoyer(value) : value,
  );

export class CloturerDto {
  /** Fin de l'exercice affiché : refus s'il a changé entre-temps. */
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Date au format AAAA-MM-JJ' })
  Au: string;
}

export class RouvrirDto {
  @Texte()
  @IsString()
  @Matches(/\S/, { message: 'Le motif est obligatoire' })
  @MaxLength(255)
  Motif: string;
}
