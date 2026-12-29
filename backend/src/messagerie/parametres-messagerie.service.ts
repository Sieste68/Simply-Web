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

/** Contenu de XObjet : MotDePasse y est chiffré ; Signature et CopieAssociation absentes des fiches d'avant le 29/12/2026. */
type Reglages = Required<
  Omit<ModifierMessagerieDto, 'Signature' | 'CopieAssociation'>
> & {
  Signature?: string;
  CopieAssociation?: boolean;
};

/** Réglages renvoyés par l'API : jamais le mot de passe, même chiffré. */
export type MessageriePublique = Omit<
  Reglages,
  'MotDePasse' | 'Signature' | 'CopieAssociation'
> & {
  MotDePasseDefini: boolean;
  /** Vide : « Cordialement, » et le nom de l'association. */
  Signature: string;
  /** Copie cachée à l'association proposée par défaut. */
  CopieAssociation: boolean;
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

    return this.publique(reglages);
  }

  /** Signature réglée (vide si aucune) ; la messagerie peut ne pas être réglée. */
  async lireSignature(): Promise<string> {
    return (await this.lireFiche())?.Signature ?? '';
  }

  /** Copie cachée à l'association proposée par défaut (faux si la messagerie n'est pas réglée). */
  async lireCopieParDefaut(): Promise<boolean> {
    return (await this.lireFiche())?.CopieAssociation ?? false;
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
      Signature: dto.Signature ?? ancien?.Signature ?? '',
      CopieAssociation:
        dto.CopieAssociation ?? ancien?.CopieAssociation ?? false,
    };

    await this.fiches.ecrireObjet(FICHE, reglages);

    return this.publique(reglages);
  }

  private publique(reglages: Reglages): MessageriePublique {
    const { MotDePasse, Signature, CopieAssociation, ...reste } = reglages;
    return {
      ...reste,
      MotDePasseDefini: MotDePasse !== '',
      Signature: Signature ?? '',
      CopieAssociation: CopieAssociation ?? false,
    };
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
