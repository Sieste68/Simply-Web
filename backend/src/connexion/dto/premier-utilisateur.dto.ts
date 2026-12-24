import { Equals } from 'class-validator';
import { CreerUtilisateurDto } from '../../utilisateurs/dto/creer-utilisateur.dto';

/** Premier utilisateur : les conditions d'utilisation doivent être acceptées (décision H). */
export class PremierUtilisateurDto extends CreerUtilisateurDto {
  @Equals(true, {
    message: "Acceptez les conditions d'utilisation pour continuer",
  })
  ConditionsAcceptees!: boolean;
}
