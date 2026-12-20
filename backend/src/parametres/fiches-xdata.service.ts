import { Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';

/** Une fiche de réglages est désignée par XNom et XType, comme dans 4D. */
export interface CleFiche {
  XNom: string;
  XType: string;
}

/** Lecture et écriture des fiches de réglages de la table XData. */
@Injectable()
export class FichesXDataService {
  constructor(private readonly prisma: PrismaService) {}

  /** Contenu de XObjet, ou null si la fiche n'existe pas. */
  async lireObjet<T>(cle: CleFiche): Promise<Partial<T> | null> {
    const fiche = await this.prisma.xData.findFirst({
      where: { XNom: cle.XNom, XType: cle.XType },
      select: { XObjet: true },
    });
    return (fiche?.XObjet as Partial<T> | null | undefined) ?? null;
  }

  ecrireObjet(cle: CleFiche, objet: object): Promise<void> {
    return this.ecrire(cle, { XObjet: objet as Prisma.InputJsonObject });
  }

  /** Crée ou met à jour la fiche. Le verrou évite deux créations simultanées. */
  async ecrire(
    { XNom, XType }: CleFiche,
    valeurs: Pick<Prisma.XDataUncheckedCreateInput, 'XObjet' | 'XEntier'>,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`XData/${XType}/${XNom}`}))`;
      const { count } = await tx.xData.updateMany({
        where: { XNom, XType },
        data: valeurs,
      });

      if (count === 0) {
        await tx.xData.create({
          data: { PK_UUID: nouvelUuid(), XNom, XType, ...valeurs },
        });
      }
    });
  }
}
