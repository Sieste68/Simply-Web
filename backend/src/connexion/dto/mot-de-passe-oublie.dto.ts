import { Transform } from 'class-transformer';
import { IsString, Length, Matches } from 'class-validator';
import { ChangerMotDePasseDto } from '../../utilisateurs/dto/changer-mot-de-passe.dto';
import { nettoyer } from '../../utilisateurs/utilisateurs.regles';

const nettoyerTexte = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? nettoyer(value) : value;

export class DemanderCodeDto {
  @Transform(nettoyerTexte)
  @IsString()
  @Length(1, 5, { message: 'Les initiales doivent faire de 1 à 5 caractères' })
  Initiales: string;
}

export class ReinitialiserMotDePasseDto extends ChangerMotDePasseDto {
  @Transform(nettoyerTexte)
  @IsString()
  @Length(1, 5, { message: 'Les initiales doivent faire de 1 à 5 caractères' })
  Initiales: string;

  @Transform(nettoyerTexte)
  @IsString()
  @Matches(/^\d{6}$/, { message: 'Le code doit contenir 6 chiffres' })
  Code: string;
}
