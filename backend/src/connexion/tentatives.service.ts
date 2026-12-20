import {
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export const ESSAIS_MAX = 3;
export const BLOCAGE_MINUTES = 10;

/** Limite les essais de mot de passe, par initiales. */
@Injectable()
export class TentativesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Compte l'essai AVANT le contrôle du mot de passe, en une seule requête :
   * des essais simultanés ne peuvent pas dépasser la limite.
   * Renvoie le nombre d'essais restants ; erreur 429 si les initiales sont bloquées.
   */
  async reserver(initiales: string): Promise<number> {
    const maintenant = new Date();
    const limite = new Date(maintenant.getTime() - BLOCAGE_MINUTES * 60_000);

    await this.prisma.xTentatives.deleteMany({
      where: { Derniere: { lte: limite } },
    });

    // Aucune ligne renvoyée = déjà bloqué ; le blocage n'est alors pas prolongé
    const lignes = await this.prisma.$queryRaw<{ Nombre: number }[]>`
      INSERT INTO "XTentatives" AS t ("Initiales", "Nombre", "Derniere")
      VALUES (${initiales}, 1, ${maintenant})
      ON CONFLICT ("Initiales") DO UPDATE
        SET "Nombre" = t."Nombre" + 1, "Derniere" = EXCLUDED."Derniere"
        WHERE t."Nombre" < ${ESSAIS_MAX}
      RETURNING t."Nombre"`;

    if (lignes.length === 0) {
      const ligne = await this.prisma.xTentatives.findUnique({
        where: { Initiales: initiales },
      });
      const fin =
        (ligne?.Derniere ?? maintenant).getTime() + BLOCAGE_MINUTES * 60_000;
      throw this.blocage(Math.ceil((fin - Date.now()) / 1000));
    }

    return ESSAIS_MAX - lignes[0].Nombre;
  }

  async effacer(initiales: string): Promise<void> {
    await this.prisma.xTentatives.deleteMany({
      where: { Initiales: initiales },
    });
  }

  /** Erreur à renvoyer après un mot de passe faux. */
  echec(essaisRestants: number): HttpException {
    return essaisRestants > 0
      ? new UnauthorizedException({
          statusCode: HttpStatus.UNAUTHORIZED,
          message: 'Initiales ou mot de passe incorrects',
          essaisRestants,
        })
      : this.blocage(BLOCAGE_MINUTES * 60);
  }

  private blocage(secondes: number): HttpException {
    return new HttpException(
      {
        statusCode: HttpStatus.TOO_MANY_REQUESTS,
        message: `Trop d'essais : connexion bloquée pendant ${BLOCAGE_MINUTES} minutes`,
        secondesRestantes: Math.max(1, secondes),
      },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
}
