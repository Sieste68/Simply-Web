import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ecrireDate } from './membres.regles';
import { MembresService } from './membres.service';

/** E-mail reçu par une fiche, lu dans les traces des envois (`Messages`, `Destinataires`). */
export interface EmailMembre {
  PK_UUID: string;
  Date: string | null;
  /** Secondes depuis minuit. */
  Heure: number | null;
  Objet: string;
  Texte: string;
  PiecesJointes: number;
  /** Adresse utilisée ; vide pour les messages de 4D. */
  Adresse: string;
  /** D'où vient l'envoi : e-mail aux membres, convocation, facture, devis, reçu fiscal, interaction. */
  Origine: string;
  Envoye: boolean;
  Echec: boolean;
}

/**
 * E-mails envoyés à un membre, du plus récent au plus ancien (demande du 02/01/2027 : visibles dans le Suivi contact).
 * Message destiné à la fiche (`Messages.MembreUUID` : facture, devis, reçu, interaction) ou dont elle est destinataire
 * (`Destinataires.MembreUUID` : e-mail aux membres, convocation).
 */
@Injectable()
export class EmailsMembreService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly membres: MembresService,
  ) {}

  async lister(id: string): Promise<EmailMembre[]> {
    await this.membres.exiger(id);
    const messages = await this.prisma.messages.findMany({
      where: {
        OR: [
          { MembreUUID: id },
          { allDestinataires: { some: { MembreUUID: id } } },
        ],
      },
      select: {
        PK_UUID: true,
        MembreUUID: true,
        RefUUID: true,
        ObjetMessage: true,
        Texte: true,
        DateEnvoi: true,
        HeureEnvoi: true,
        EnvoiRealise: true,
        NbPJ: true,
        allDestinataires: {
          where: { MembreUUID: id },
          select: { Adresse: true, onError: true },
        },
      },
    });

    const origines = await this.origines(
      messages.map((m) => m.RefUUID).filter((r): r is string => !!r),
    );
    return messages
      .map((m) => {
        const dest = m.allDestinataires[0];
        return {
          PK_UUID: m.PK_UUID,
          Date: m.DateEnvoi ? ecrireDate(m.DateEnvoi) : null,
          Heure: m.HeureEnvoi,
          Objet: m.ObjetMessage,
          Texte: m.Texte ?? '',
          PiecesJointes: m.NbPJ,
          Adresse: dest?.Adresse ?? '',
          Origine:
            (m.RefUUID && origines.get(m.RefUUID)) ||
            (m.MembreUUID ? 'E-mail' : 'E-mail aux membres'),
          Envoye: m.EnvoiRealise,
          Echec: dest?.onError ?? false,
        };
      })
      .sort(
        (a, b) =>
          (b.Date ?? '').localeCompare(a.Date ?? '') ||
          (b.Heure ?? 0) - (a.Heure ?? 0),
      );
  }

  /** Nature de la pièce envoyée, d'après `Messages.RefUUID`. */
  private async origines(refs: string[]): Promise<Map<string, string>> {
    const carte = new Map<string, string>();
    if (refs.length === 0) return carte;
    const dans = { PK_UUID: { in: refs } };
    const [factures, devis, recus, interactions, mandats] = await Promise.all([
      this.prisma.factures.findMany({
        where: dans,
        select: { PK_UUID: true, IDFacture: true, Type: true },
      }),
      this.prisma.devis.findMany({
        where: dans,
        select: { PK_UUID: true, IDDevis: true },
      }),
      this.prisma.recusFiscaux.findMany({
        where: dans,
        select: { PK_UUID: true, Numero: true },
      }),
      this.prisma.interactions.findMany({
        where: dans,
        select: { PK_UUID: true },
      }),
      this.prisma.cA.findMany({ where: dans, select: { PK_UUID: true } }),
    ]);
    for (const f of factures)
      carte.set(
        f.PK_UUID,
        `${f.Type === 381 ? 'Avoir' : 'Facture'} ${f.IDFacture}`,
      );
    for (const d of devis) carte.set(d.PK_UUID, `Devis ${d.IDDevis}`);
    for (const r of recus) carte.set(r.PK_UUID, `Reçu fiscal ${r.Numero}`);
    for (const i of interactions) carte.set(i.PK_UUID, 'Interaction');
    for (const m of mandats) carte.set(m.PK_UUID, 'Convocation');
    return carte;
  }
}
