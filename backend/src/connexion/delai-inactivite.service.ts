import { Injectable } from '@nestjs/common';
import { FichesXDataService } from '../parametres/fiches-xdata.service';
import { PrismaService } from '../prisma/prisma.service';

/** Délai appliqué si la fiche XData est absente. */
export const DELAI_PAR_DEFAUT_MINUTES = 15;

export const FICHE_INACTIVITE = {
  XNom: 'Temps max identification',
  XType: 'Temps',
};
const FICHE = FICHE_INACTIVITE;

@Injectable()
export class DelaiInactiviteService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fiches: FichesXDataService,
  ) {}

  /** Délai en minutes (fiche XData « Temps max identification ») ; 0 = pas de déconnexion. */
  async lire(): Promise<number> {
    const fiche = await this.prisma.xData.findFirst({
      where: FICHE,
      select: { XEntier: true },
    });

    return fiche && fiche.XEntier >= 0
      ? fiche.XEntier
      : DELAI_PAR_DEFAUT_MINUTES;
  }

  async modifier(minutes: number): Promise<void> {
    await this.fiches.ecrire(FICHE, { XEntier: minutes });
  }
}
