import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, Length } from 'class-validator';
import { nettoyer } from '../../utilisateurs/utilisateurs.regles';

export class ConnexionDto {
  @Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? nettoyer(value) : value,
  )
  @IsString()
  @Length(1, 5, { message: 'Les initiales doivent faire de 1 à 5 caractères' })
  Initiales: string;

  @IsString()
  @IsNotEmpty({ message: 'Le mot de passe est obligatoire' })
  MotDePasse: string;
}
