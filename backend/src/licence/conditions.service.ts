import { Injectable } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client';
import { aujourdhui, lireDate } from '../membres/membres.regles';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import { VERSION_CONDITIONS } from './conditions';

/** Fiche XData de l'acceptation : `XDate` = jour, `XAlpha` = initiales, `XObjet` = version, date et nom. */
const FICHE = { XNom: "Conditions d'utilisation", XType: 'Sécurité' };

export interface AcceptationConditions {
  /** Version acceptée (VERSION_CONDITIONS d'alors). */
  Version: string;
  /** Date et heure (ISO). */
  Le: string;
  /** Prénom et nom de qui a accepté. */
  Par: string;
}

/** Acceptation des conditions d'utilisation par le premier utilisateur (décision H). */
@Injectable()
export class ConditionsService {
  constructor(private readonly prisma: PrismaService) {}

  /** À appeler dans la transaction qui crée le premier utilisateur. */
  async accepter(
    tx: Prisma.TransactionClient,
    par: { Initiales: string; Prenom: string; Nom: string },
  ): Promise<void> {
    const acceptation: AcceptationConditions = {
      Version: VERSION_CONDITIONS,
      Le: new Date().toISOString(),
      Par: `${par.Prenom} ${par.Nom}`.trim(),
    };
    await tx.xData.create({
      data: {
        PK_UUID: nouvelUuid(),
        ...FICHE,
        XDate: lireDate(aujourdhui()),
        XAlpha: par.Initiales,
        XObjet: { ...acceptation },
      },
    });
  }

  /** Dernière acceptation enregistrée, ou null (installation d'avant cette version). */
  async acceptation(): Promise<AcceptationConditions | null> {
    const fiche = await this.prisma.xData.findFirst({
      where: FICHE,
      orderBy: { XDate: 'desc' },
      select: { XObjet: true },
    });
    return (fiche?.XObjet as AcceptationConditions | null) ?? null;
  }
}
