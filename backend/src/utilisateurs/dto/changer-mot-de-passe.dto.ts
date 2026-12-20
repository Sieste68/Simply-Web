import { IsNotEmpty, IsString } from 'class-validator';

export class ChangerMotDePasseDto {
  @IsString()
  @IsNotEmpty({ message: 'Le mot de passe est obligatoire' })
  MotDePasse: string;

  @IsString()
  Confirmation: string;
}
