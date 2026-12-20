import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ChiffrementService } from '../chiffrement/chiffrement.service';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import { ModifierMessagerieDto } from './dto/modifier-messagerie.dto';

/** Fiche XData séparée de la fiche Configuration de 4D. */
const FICHE = { XNom: 'Messagerie', XType: 'Configuration' };

/** Contenu de XObjet : MotDePasse y est chiffré. */
type Reglages = Required<ModifierMessagerieDto>;

/** Réglages renvoyés par l'API : jamais le mot de passe, même chiffré. */
export type MessageriePublique = Omit<Reglages, 'MotDePasse'> & {
  MotDePasseDefini: boolean;
};

@Injectable()
export class ParametresMessagerieService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly chiffrement: ChiffrementService,
  ) {}

  /** null tant que la messagerie n'est pas réglée. */
  async lirePublic(): Promise<MessageriePublique | null> {
    const reglages = (await this.lireFiche())?.reglages;

    if (!reglages) {
      return null;
    }

    const { MotDePasse, ...reste } = reglages;
    return { ...reste, MotDePasseDefini: MotDePasse !== '' };
  }

  /** Réglages complets, mot de passe déchiffré : pour l'envoi uniquement. */
  async lirePourEnvoi(): Promise<Reglages> {
    const reglages = (await this.lireFiche())?.reglages;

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
    const fiche = await this.lireFiche();
    const reglages: Reglages = {
      Hote: dto.Hote,
      Port: dto.Port,
      Utilisateur: dto.Utilisateur,
      MotDePasse: this.motDePasseAStocker(dto, fiche?.reglages),
      Expediteur: dto.Expediteur,
      NomExpediteur: dto.NomExpediteur,
    };

    if (fiche) {
      await this.prisma.xData.update({
        where: { PK_UUID: fiche.id },
        data: { XObjet: reglages },
      });
    } else {
      await this.prisma.xData.create({
        data: { PK_UUID: nouvelUuid(), ...FICHE, XObjet: reglages },
      });
    }

    const { MotDePasse, ...reste } = reglages;
    return { ...reste, MotDePasseDefini: MotDePasse !== '' };
  }

  private motDePasseAStocker(
    dto: ModifierMessagerieDto,
    ancien: Reglages | undefined,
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

  private async lireFiche(): Promise<{ id: string; reglages: Reglages } | null> {
    const fiche = await this.prisma.xData.findFirst({
      where: FICHE,
      select: { PK_UUID: true, XObjet: true },
    });
    return fiche?.XObjet
      ? { id: fiche.PK_UUID, reglages: fiche.XObjet as unknown as Reglages }
      : null;
  }
}
