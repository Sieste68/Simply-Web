import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ChiffrementService } from '../chiffrement/chiffrement.service';
import { FichesXDataService } from '../parametres/fiches-xdata.service';
import { ModifierMessagerieDto } from './dto/modifier-messagerie.dto';

/** Fiche XData séparée de la fiche Configuration de 4D. */
export const FICHE_MESSAGERIE = { XNom: 'Messagerie', XType: 'Configuration' };
const FICHE = FICHE_MESSAGERIE;

/** Contenu de XObjet : MotDePasse y est chiffré. */
type Reglages = Required<ModifierMessagerieDto>;

/** Réglages renvoyés par l'API : jamais le mot de passe, même chiffré. */
export type MessageriePublique = Omit<Reglages, 'MotDePasse'> & {
  MotDePasseDefini: boolean;
};

@Injectable()
export class ParametresMessagerieService {
  constructor(
    private readonly fiches: FichesXDataService,
    private readonly chiffrement: ChiffrementService,
  ) {}

  /** null tant que la messagerie n'est pas réglée. */
  async lirePublic(): Promise<MessageriePublique | null> {
    const reglages = await this.lireFiche();

    if (!reglages) {
      return null;
    }

    const { MotDePasse, ...reste } = reglages;
    return { ...reste, MotDePasseDefini: MotDePasse !== '' };
  }

  /** Réglages complets, mot de passe déchiffré : pour l'envoi uniquement. */
  async lirePourEnvoi(): Promise<Reglages> {
    const reglages = await this.lireFiche();

    if (!reglages) {
      throw new ServiceUnavailableException("La messagerie n'est pas réglée");
    }

    return {
      ...reglages,
      MotDePasse: reglages.MotDePasse
        ? this.chiffrement.dechiffrer(reglages.MotDePasse)
        : '',
    };
  }

  async modifier(dto: ModifierMessagerieDto): Promise<MessageriePublique> {
    const ancien = await this.lireFiche();
    const reglages: Reglages = {
      Hote: dto.Hote,
      Port: dto.Port,
      Utilisateur: dto.Utilisateur,
      MotDePasse: this.motDePasseAStocker(dto, ancien),
      Expediteur: dto.Expediteur,
      NomExpediteur: dto.NomExpediteur,
    };

    await this.fiches.ecrireObjet(FICHE, reglages);

    const { MotDePasse, ...reste } = reglages;
    return { ...reste, MotDePasseDefini: MotDePasse !== '' };
  }

  private motDePasseAStocker(
    dto: ModifierMessagerieDto,
    ancien: Reglages | null,
  ): string {
    if (dto.Utilisateur === '') {
      return '';
    }

    if (dto.MotDePasse !== undefined) {
      return this.chiffrement.chiffrer(dto.MotDePasse);
    }

    // Sinon, changer de serveur suffirait pour se faire envoyer le mot de passe enregistré
    if (
      !ancien?.MotDePasse ||
      ancien.Hote !== dto.Hote ||
      ancien.Port !== dto.Port ||
      ancien.Utilisateur !== dto.Utilisateur
    ) {
      throw new BadRequestException(
        'Le mot de passe de messagerie doit être saisi à nouveau',
      );
    }

    return ancien.MotDePasse;
  }

  private async lireFiche(): Promise<Reglages | null> {
    return (await this.fiches.lireObjet<Reglages>(FICHE)) as Reglages | null;
  }
}
