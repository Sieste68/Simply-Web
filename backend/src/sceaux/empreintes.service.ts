import { Injectable } from '@nestjs/common';
import { ecrireDate } from '../membres/membres.regles';
import { PrismaService } from '../prisma/prisma.service';

/** Suite de pièces scellées dont l'empreinte s'imprime. */
export type Suite = 'factures' | 'recus' | 'caisse';

/**
 * Empreinte d'une suite (demandée le 22/12/2026) : le dernier sceau, imprimé au bas de la liste des factures,
 * du registre des reçus ou du journal de caisse et gardé sur papier, hors de portée de qui modifierait la base.
 * Chaque sceau contient le précédent : ce code résume toutes les pièces jusqu'à la dernière.
 */
export interface Empreinte {
  Suite: Suite;
  /** 12 premiers chiffres du sceau, `XXXX-XXXX-XXXX` : assez pour révéler une suite refaite. */
  Code: string;
  /** Sceau complet, pour une comparaison exacte. */
  Sceau: string;
  /** Rang de la pièce dans la suite ; 0 pour une facture (le numéro en tient lieu). */
  Rang: number;
  /** Facture ou reçu : son numéro ; mouvement : sa description. */
  Piece: string;
  /** Facture : vrai pour un avoir. */
  Avoir: boolean;
  /** Facture : date d'émission ; reçu : date de délivrance ; mouvement : date de vérification (AAAA-MM-JJ). */
  Date: string | null;
  /** Mouvement : sa date (AAAA-MM-JJ) ; reçu : null. */
  DatePiece: string | null;
}

/** Code court tiré d'un sceau (`v1:` ou `v2:` suivi de 64 chiffres hexadécimaux). */
export const codeDuSceau = (sceau: string) =>
  (sceau.split(':')[1] ?? '')
    .slice(0, 12)
    .toUpperCase()
    .replace(/(.{4})(?=.)/g, '$1-');

@Injectable()
export class EmpreintesService {
  constructor(private readonly prisma: PrismaService) {}

  /** Empreinte de chaque suite à cet instant ; null si rien n'est encore scellé. */
  async lire(): Promise<{
    Factures: Empreinte | null;
    Recus: Empreinte | null;
    Caisse: Empreinte | null;
  }> {
    const [facture, recu, mouvement] = await Promise.all([
      // Ordre de la chaîne : numéro ; sceaux de 4D exclus (contrôlables dans 4D seulement)
      this.prisma.$queryRaw<{ PK_UUID: string }[]>`
        SELECT "PK_UUID" FROM "Factures"
        WHERE "IDFacture" COLLATE "C" ~ '^[0-9]{4}-[0-9]{5}$'
          AND "Checksum" COLLATE "C" ~ '^v[12]:'
        ORDER BY "IDFacture" COLLATE "C" DESC, "PK_UUID" DESC
        LIMIT 1`.then(([f]) =>
        f
          ? this.prisma.factures.findUniqueOrThrow({
              where: { PK_UUID: f.PK_UUID },
              select: CHAMPS_FACTURE,
            })
          : null,
      ),
      this.prisma.recusFiscaux.findFirst({
        orderBy: { Rang: 'desc' },
        select: CHAMPS_RECU,
      }),
      this.prisma.caisse.findFirst({
        where: { RangVerification: { not: null } },
        orderBy: { RangVerification: 'desc' },
        select: CHAMPS_MOUVEMENT,
      }),
    ]);
    return {
      Factures: facture && empreinteFacture(facture),
      Recus: recu && empreinteRecu(recu),
      Caisse: mouvement && empreinteMouvement(mouvement),
    };
  }

  /**
   * Pièces dont le sceau commence par le code imprimé. Aucune : la suite a été scellée de nouveau
   * depuis l'impression (pièce ancienne modifiée), ou le code est mal saisi.
   */
  async rechercher(code: string): Promise<Empreinte[]> {
    const debut = code.replace(/-/g, '').toLowerCase();
    // Sceaux faits par Simply Web seulement : « v1: » ou « v2: »
    const motifs = [`v1:${debut}`, `v2:${debut}`];
    const [factures, recus, mouvements] = await Promise.all([
      this.prisma.$queryRaw<{ PK_UUID: string }[]>`
        SELECT "PK_UUID" FROM "Factures"
        WHERE "IDFacture" COLLATE "C" ~ '^[0-9]{4}-[0-9]{5}$'
          AND LEFT("Checksum" COLLATE "C", 15) = ANY(${motifs})`,
      this.prisma.$queryRaw<{ PK_UUID: string }[]>`
        SELECT "PK_UUID" FROM "RecusFiscaux"
        WHERE LEFT("Checksum" COLLATE "C", 15) = ANY(${motifs})`,
      this.prisma.$queryRaw<{ PK_UUID: string }[]>`
        SELECT "PK_UUID" FROM "Caisse"
        WHERE "RangVerification" IS NOT NULL
          AND LEFT("Checksum" COLLATE "C", 15) = ANY(${motifs})`,
    ]);
    const [f, r, m] = await Promise.all([
      this.prisma.factures.findMany({
        where: { PK_UUID: { in: factures.map((l) => l.PK_UUID) } },
        orderBy: { IDFacture: 'asc' },
        select: CHAMPS_FACTURE,
      }),
      this.prisma.recusFiscaux.findMany({
        where: { PK_UUID: { in: recus.map((l) => l.PK_UUID) } },
        orderBy: { Rang: 'asc' },
        select: CHAMPS_RECU,
      }),
      this.prisma.caisse.findMany({
        where: { PK_UUID: { in: mouvements.map((l) => l.PK_UUID) } },
        orderBy: { RangVerification: 'asc' },
        select: CHAMPS_MOUVEMENT,
      }),
    ]);
    return [
      ...f.map(empreinteFacture),
      ...r.map(empreinteRecu),
      ...m.map(empreinteMouvement),
    ];
  }
}

/** Type BT-3 d'un avoir. */
const TYPE_AVOIR = 381;

const CHAMPS_FACTURE = {
  IDFacture: true,
  Type: true,
  DateEmission: true,
  Checksum: true,
} as const;

function empreinteFacture(f: {
  IDFacture: string;
  Type: number | null;
  DateEmission: Date | null;
  Checksum: string;
}): Empreinte {
  return {
    Suite: 'factures',
    Code: codeDuSceau(f.Checksum),
    Sceau: f.Checksum,
    Rang: 0,
    Piece: f.IDFacture,
    Avoir: f.Type === TYPE_AVOIR,
    Date: f.DateEmission && ecrireDate(f.DateEmission),
    DatePiece: null,
  };
}

const CHAMPS_RECU = {
  Numero: true,
  Rang: true,
  DateEmission: true,
  Checksum: true,
} as const;

const CHAMPS_MOUVEMENT = {
  Description: true,
  RangVerification: true,
  DateEmission: true,
  DateCloture: true,
  Checksum: true,
} as const;

function empreinteRecu(r: {
  Numero: string;
  Rang: number;
  DateEmission: Date;
  Checksum: string;
}): Empreinte {
  return {
    Suite: 'recus',
    Code: codeDuSceau(r.Checksum),
    Sceau: r.Checksum,
    Rang: r.Rang,
    Piece: r.Numero,
    Avoir: false,
    Date: ecrireDate(r.DateEmission),
    DatePiece: null,
  };
}

function empreinteMouvement(m: {
  Description: string;
  RangVerification: number | null;
  DateEmission: Date | null;
  DateCloture: Date | null;
  Checksum: string;
}): Empreinte {
  return {
    Suite: 'caisse',
    Code: codeDuSceau(m.Checksum),
    Sceau: m.Checksum,
    Rang: m.RangVerification ?? 0,
    Piece: m.Description,
    Avoir: false,
    Date: m.DateCloture && ecrireDate(m.DateCloture),
    DatePiece: m.DateEmission && ecrireDate(m.DateEmission),
  };
}
