import { randomBytes } from 'node:crypto';
import {
  ConflictException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ChiffrementService } from '../chiffrement/chiffrement.service';
import { aujourdhui, ecrireDate, lireDate } from '../membres/membres.regles';
import type { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

type Lecteur = PrismaService | Prisma.TransactionClient;
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';

/**
 * Fiche XData de la clé : `XTexte` = clé chiffrée avec CLE_CHIFFREMENT, `XDate` et `XAlpha` = activation,
 * `XObjet` = dernière pièce de chaque suite scellée avant la clé (`Depuis`).
 */
const FICHE = { XNom: 'Clé des sceaux', XType: 'Sécurité' };

/** Dernière pièce scellée sans clé : toute pièce après elle doit l'être avec la clé. */
export interface Depuis {
  /** Plus grand numéro de facture ou d'avoir (`AAAA-NNNNN`) ; '' si aucun. */
  Factures: string;
  /** Plus grand rang de vérification de la caisse ; 0 si aucun. */
  Caisse: number;
  /** Plus grand rang des reçus fiscaux ; 0 si aucun. */
  Recus: number;
}

export interface EtatCleSceaux {
  Active: boolean;
  /** AAAA-MM-JJ ; null si la clé n'a jamais été créée. */
  Date: string | null;
  Par: string;
  /** Clé illisible ou disparue alors que des sceaux l'utilisent ; vide si tout va bien. */
  Probleme: string;
}

/**
 * Clé secrète des sceaux (demandée le 22/12/2026) : tirée au hasard une seule fois, gardée chiffrée dans la base,
 * jamais affichée ni remplacée. Absente : elle n'a jamais été créée, sauf si des sceaux « v2 » existent (alors effacée).
 */
@Injectable()
export class CleSceauxService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly chiffrement: ChiffrementService,
  ) {}

  async etat(): Promise<EtatCleSceaux> {
    const fiche = await this.fiche();
    const { probleme } = await this.lire();
    return {
      Active: !!fiche,
      Date: fiche?.XDate ? ecrireDate(fiche.XDate) : null,
      Par: fiche?.XAlpha ?? '',
      Probleme: probleme,
    };
  }

  /**
   * Clé pour sceller : null si elle n'a jamais été créée (sceau « v1 »).
   * Refuse de sceller si elle est illisible ou a disparu : un sceau sans clé affaiblirait la chaîne.
   * À appeler dans la transaction, **après** le verrou de la suite (activation prise entre deux impossible).
   */
  async pourSceller(tx: Prisma.TransactionClient): Promise<Buffer | null> {
    const { cle, probleme } = await this.lire(tx);

    if (probleme) {
      throw new ServiceUnavailableException(
        `${probleme}. Rien n'est scellé tant que ce n'est pas réglé.`,
      );
    }

    return cle;
  }

  /** Clé pour contrôler, et ce qui empêche de contrôler les sceaux « v2 » ; ne lève pas d'erreur. */
  async lire(db: Lecteur = this.prisma): Promise<{
    cle: Buffer | null;
    probleme: string;
    /** null : clé jamais créée. */
    depuis: Depuis | null;
  }> {
    const fiche = await this.fiche(db);

    if (!fiche) {
      return {
        cle: null,
        depuis: null,
        probleme: (await sceauxAvecCle(db))
          ? 'Clé des sceaux introuvable, alors que des documents ont été scellés avec elle : effacée hors du logiciel ?'
          : '',
      };
    }

    try {
      const cle = Buffer.from(
        this.chiffrement.dechiffrer(fiche.XTexte ?? ''),
        'base64',
      );

      if (cle.length !== 32) {
        throw new Error('Longueur');
      }

      return { cle, probleme: '', depuis: lireDepuis(fiche.XObjet) };
    } catch {
      return {
        cle: null,
        depuis: lireDepuis(fiche.XObjet),
        probleme:
          'Clé des sceaux illisible : CLE_CHIFFREMENT a changé, ou la clé a été modifiée hors du logiciel',
      };
    }
  }

  /** Une seule fois : refusé si elle existe, ou si des sceaux « v2 » montrent qu'elle a existé. */
  async activer(par: string): Promise<EtatCleSceaux> {
    // Lève une erreur si CLE_CHIFFREMENT manque : rien n'est créé
    const chiffree = this.chiffrement.chiffrer(
      randomBytes(32).toString('base64'),
    );
    await this.prisma.$transaction(async (tx) => {
      // Verrous des trois suites, toujours dans cet ordre : aucune pièce scellée pendant l'activation
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('Sceaux/cle'))`;
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('Factures/numero'))`;
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('Caisse/verification'))`;
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('Recus/numero'))`;

      if (
        await tx.xData.findFirst({ where: FICHE, select: { PK_UUID: true } })
      ) {
        throw new ConflictException(
          'La clé des sceaux existe déjà : elle ne se remplace pas',
        );
      }

      if (await sceauxAvecCle(tx)) {
        throw new ConflictException(
          'Des documents ont été scellés avec une clé qui a disparu : une nouvelle clé les rendrait incontrôlables',
        );
      }

      const [{ facture, caisse, recu }] = await tx.$queryRaw<
        { facture: string | null; caisse: number | null; recu: number | null }[]
      >`
        SELECT
          (SELECT MAX("IDFacture" COLLATE "C") FROM "Factures"
            WHERE "Checksum" <> '' AND "IDFacture" COLLATE "C" ~ '^[0-9]{4}-[0-9]{5}$') AS facture,
          (SELECT MAX("RangVerification") FROM "Caisse") AS caisse,
          (SELECT MAX("Rang") FROM "RecusFiscaux") AS recu`;
      const depuis: Depuis = {
        Factures: facture ?? '',
        Caisse: Number(caisse ?? 0),
        Recus: Number(recu ?? 0),
      };
      await tx.xData.create({
        data: {
          PK_UUID: nouvelUuid(),
          ...FICHE,
          XObjet: { ...depuis },
          XTexte: chiffree,
          XDate: lireDate(aujourdhui()),
          XAlpha: par,
        },
      });
    });
    return this.etat();
  }

  private fiche(db: Lecteur = this.prisma) {
    return db.xData.findFirst({
      where: FICHE,
      select: { XTexte: true, XDate: true, XAlpha: true, XObjet: true },
    });
  }
}

/** Fiche abîmée : tout est réputé scellé avec la clé (le contrôle le dira). */
function lireDepuis(objet: unknown): Depuis {
  const o = (objet ?? {}) as Partial<Record<keyof Depuis, unknown>>;
  return {
    Factures: typeof o.Factures === 'string' ? o.Factures : '',
    Caisse: typeof o.Caisse === 'number' ? o.Caisse : 0,
    Recus: typeof o.Recus === 'number' ? o.Recus : 0,
  };
}

/** Un sceau « v2 » existe : la clé a été créée un jour. */
async function sceauxAvecCle(db: Lecteur): Promise<boolean> {
  const [{ existe }] = await db.$queryRaw<{ existe: boolean }[]>`
    SELECT EXISTS (SELECT 1 FROM "Factures" WHERE "Checksum" COLLATE "C" LIKE 'v2:%')
      OR EXISTS (SELECT 1 FROM "Caisse" WHERE "Checksum" COLLATE "C" LIKE 'v2:%')
      OR EXISTS (SELECT 1 FROM "RecusFiscaux" WHERE "Checksum" COLLATE "C" LIKE 'v2:%')
      AS existe`;
  return existe;
}
