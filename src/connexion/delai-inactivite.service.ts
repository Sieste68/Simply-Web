import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/** Délai appliqué si la fiche XData est absente. */
export const DELAI_PAR_DEFAUT_MINUTES = 15;

@Injectable()
export class DelaiInactiviteService {
  constructor(private readonly prisma: PrismaService) {}

  /** Délai en minutes (fiche XData « Temps max identification ») ; 0 = pas de déconnexion. */
  async lire(): Promise<number> {
    const fiche = await this.prisma.xData.findFirst({
      where: { XNom: 'Temps max identification', XType: 'Temps' },
      select: { XEntier: true },
    });

    return fiche && fiche.XEntier >= 0
      ? fiche.XEntier
      : DELAI_PAR_DEFAUT_MINUTES;
  }
}
