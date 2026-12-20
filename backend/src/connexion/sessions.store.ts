import { Injectable } from '@nestjs/common';
import { AuthenticationStorage } from '@nestjs/authentication';
import type { SessionRecord, SessionStore } from '@nestjs/authentication';
import { Prisma } from '../generated/prisma/client';
import type { XSessions } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { DelaiInactiviteService } from './delai-inactivite.service';

/** Sessions conservées dans PostgreSQL (table XSessions). */
@Injectable()
export class SessionsStore implements SessionStore {
  constructor(
    private readonly prisma: PrismaService,
    private readonly delaiInactivite: DelaiInactiviteService,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ sessions: this });
  }

  /** Renvoie la session, sauf si le délai d'inactivité est dépassé. */
  async getSession(id: string): Promise<SessionRecord | undefined> {
    const [ligne, minutes] = await Promise.all([
      this.prisma.xSessions.findUnique({ where: { Id: id } }),
      this.delaiInactivite.lire(),
    ]);

    if (!ligne) {
      return undefined;
    }

    const inactivite = Date.now() - ligne.DerniereActivite.getTime();

    if (minutes > 0 && inactivite >= minutes * 60_000) {
      // Condition sur l'activité : ne supprime pas une session ranimée entre-temps
      await this.prisma.xSessions.deleteMany({
        where: { Id: id, DerniereActivite: ligne.DerniereActivite },
      });
      return undefined;
    }

    return versSession(ligne);
  }

  async createSession(session: SessionRecord): Promise<void> {
    // Purge des sessions expirées, à l'heure de la nouvelle session
    await this.prisma.xSessions.deleteMany({
      where: { ExpireLe: { lte: session.lastActiveAt } },
    });
    await this.prisma.xSessions.create({
      data: {
        Id: session.id,
        UtilisateurUUID: session.userId,
        CreeeLe: session.createdAt,
        ExpireLe: session.expiresAt,
        DerniereActivite: session.lastActiveAt,
        Mfa: session.mfa,
        Metadonnees: session.metadata as Prisma.InputJsonObject | undefined,
      },
    });
  }

  /** updateMany et non upsert : une session fermée entre-temps ne doit pas réapparaître. */
  async touchSession(id: string, lastActiveAt: Date): Promise<void> {
    await this.prisma.xSessions.updateMany({
      where: { Id: id, DerniereActivite: { lt: lastActiveAt } },
      data: { DerniereActivite: lastActiveAt },
    });
  }

  async deleteSession(id: string): Promise<boolean> {
    const { count } = await this.prisma.xSessions.deleteMany({
      where: { Id: id },
    });
    return count > 0;
  }

  async listUserSessions(userId: string): Promise<SessionRecord[]> {
    const lignes = await this.prisma.xSessions.findMany({
      where: { UtilisateurUUID: userId },
    });
    return lignes.map(versSession);
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await this.prisma.xSessions.deleteMany({
      where: { UtilisateurUUID: userId },
    });
  }
}

/** Les champs facultatifs sont absents, jamais null (contrat de SessionStore). */
function versSession(ligne: XSessions): SessionRecord {
  return {
    id: ligne.Id,
    userId: ligne.UtilisateurUUID,
    createdAt: ligne.CreeeLe,
    expiresAt: ligne.ExpireLe,
    lastActiveAt: ligne.DerniereActivite,
    ...(ligne.Mfa !== null && { mfa: ligne.Mfa as SessionRecord['mfa'] }),
    ...(ligne.Metadonnees !== null && {
      metadata: ligne.Metadonnees as Record<string, unknown>,
    }),
  };
}
