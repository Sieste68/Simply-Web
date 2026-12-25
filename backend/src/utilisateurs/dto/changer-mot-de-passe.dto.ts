import { IsNotEmpty, IsString } from 'class-validator';
import { MotDePasseRobuste } from './mot-de-passe-robuste';

export class ChangerMotDePasseDto {
  @IsString()
  @IsNotEmpty({ message: 'Le mot de passe est obligatoire' })
  @MotDePasseRobuste()
  MotDePasse: string;

  @IsString()
  Confirmation: string;
}
