import { CleSceauxService } from '../sceaux/cle-sceaux.service';
import { cleDuSceau } from '../sceaux/empreinte';
import { Injectable, NotFoundException } from '@nestjs/common';
import { enCentimes } from '../factures/factures.regles';
import { numerosManquants } from '../factures/sceaux.service';
import { FichiersService } from '../fichiers/fichiers.service';
import { ecrireDate } from '../membres/membres.regles';
import { PrismaService } from '../prisma/prisma.service';
import type { DonRecu } from './recu-fiscal-pdf';
import { TABLE_RECUS_FISCAUX } from './recus.service';
import { scellerRecu } from './sceau-recu';

/** Reçus lus ensemble : la mémoire ne grossit pas avec leur nombre. */
const LOT = 50;

export interface ControleRecus {
  Controles: number;
  /** Toujours 0 : 4D n'a pas de reçus scellés (gardé pour l'écran commun). */
  NonVerifiables: number;
  Anomalies: { Numero: string; Problemes: string[] }[];
}

/**
 * Contrôle des sceaux des reçus fiscaux, en lecture seule : chaque reçu est recalculé avec son PDF et le sceau du
 * reçu de rang précédent ; la suite des rangs et des numéros, et le lien avec les dons, sont vérifiés.
 */
@Injectable()
export class SceauxRecusService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fichiers: FichiersService,
    private readonly cles: CleSceauxService,
  ) {}

  async controler(): Promise<ControleRecus> {
    // Liste figée au départ : un reçu délivré pendant le contrôle attend le suivant
    const liste = await this.prisma.recusFiscaux.findMany({
      select: { PK_UUID: true, Numero: true, Rang: true },
      orderBy: { Rang: 'asc' },
    });
    const Anomalies: ControleRecus['Anomalies'] = [];
    const signaler = (Numero: string, probleme: string) => {
      const connue = Anomalies.find((a) => a.Numero === Numero);
      if (connue) connue.Problemes.push(probleme);
      else Anomalies.push({ Numero, Problemes: [probleme] });
    };
    const { cle, probleme, depuis } = await this.cles.lire();

    if (probleme) {
      signaler('Clé des sceaux', probleme);
    }

    let sceauPrecedent = '';
    /** Un reçu scellé avec la clé a été vu : les suivants doivent l'être aussi. */
    let avecCle = false;

    for (let debut = 0; debut < liste.length; debut += LOT) {
      const ids = liste.slice(debut, debut + LOT).map((r) => r.PK_UUID);
      const [recus, documents, dons] = await Promise.all([
        this.prisma.recusFiscaux.findMany({
          where: { PK_UUID: { in: ids } },
          orderBy: { Rang: 'asc' },
        }),
        this.prisma.documents.findMany({
          where: { RefTable: TABLE_RECUS_FISCAUX, RefUUID: { in: ids } },
          select: { RefUUID: true, Doc: true },
          orderBy: { PK_UUID: 'asc' },
        }),
        this.prisma.donateurs.findMany({
          where: { RecuUUID: { in: ids } },
          select: { PK_UUID: true, RecuUUID: true, Montant: true },
        }),
      ]);

      for (const r of recus) {
        const i = liste.findIndex((l) => l.PK_UUID === r.PK_UUID);
        const precedent = liste[i - 1];
        const rangAttendu = (precedent?.Rang ?? 0) + 1;

        if (r.Rang !== rangAttendu) {
          signaler(
            r.Numero,
            `Reçu(s) de rang ${rangAttendu} à ${r.Rang - 1} absent(s) : retiré(s) de la base`,
          );
        }

        const trou = numerosManquants(precedent?.Numero, r.Numero);

        if (trou) {
          signaler(r.Numero, trou);
        }

        const chemin = documents.find((d) => d.RefUUID === r.PK_UUID)?.Doc;
        const pdf = chemin && (await this.lirePdf(chemin));

        if (!pdf) {
          signaler(r.Numero, 'PDF enregistré introuvable');
        } else if (r.Checksum.startsWith('v2:') && !cle) {
          signaler(
            r.Numero,
            'Sceau avec clé non contrôlable : clé des sceaux absente ou illisible',
          );
        } else if (
          !r.Checksum.startsWith('v2:') &&
          (avecCle || (depuis && r.Rang > depuis.Recus))
        ) {
          signaler(
            r.Numero,
            'Scellé sans la clé alors que la clé était déjà en service : scellé de nouveau hors du logiciel',
          );
        } else if (
          scellerRecu(
            {
              PK_UUID: r.PK_UUID,
              Numero: r.Numero,
              Rang: r.Rang,
              Entreprise: r.Entreprise,
              DateEmission: ecrireDate(r.DateEmission),
              Montant: enCentimes(r.Montant.toNumber()),
              Contenu: r.Contenu,
            },
            pdf,
            sceauPrecedent,
            cleDuSceau(r.Checksum, cle),
          ) !== r.Checksum
        ) {
          signaler(
            r.Numero,
            'Le sceau ne correspond plus : le reçu ou son PDF ont été modifiés, ou le reçu précédent a été retiré ou scellé de nouveau',
          );
        }

        sceauPrecedent = r.Checksum;
        avecCle ||= r.Checksum.startsWith('v2:');

        // Reçu en vigueur : ses dons doivent toujours y être rattachés, au même montant
        if (!r.DateAnnulation) {
          const attendus = (r.Contenu as { Dons?: DonRecu[] }).Dons ?? [];
          const rattaches = dons.filter((d) => d.RecuUUID === r.PK_UUID);

          for (const d of attendus) {
            const don = rattaches.find((x) => x.PK_UUID === d.PK_UUID);

            if (!don) {
              signaler(
                r.Numero,
                `Le don n° ${d.ID_Don} n'est plus rattaché à ce reçu : retiré ou modifié hors du logiciel`,
              );
            } else if (enCentimes(don.Montant.toNumber()) !== d.Montant) {
              signaler(
                r.Numero,
                `Le montant du don n° ${d.ID_Don} a été modifié hors du logiciel`,
              );
            }
          }

          if (
            rattaches.some(
              (x) => !attendus.some((d) => d.PK_UUID === x.PK_UUID),
            )
          ) {
            signaler(
              r.Numero,
              'Un don a été rattaché à ce reçu hors du logiciel',
            );
          }
        }
      }
    }

    for (const nom of await this.recusSupprimes()) {
      signaler(nom, 'Reçu supprimé de la base ; son PDF y est encore noté');
    }

    const orphelins = await this.prisma.$queryRaw<{ ID_Don: string }[]>`
      SELECT d."ID_Don" FROM "Donateurs" d
      LEFT JOIN "RecusFiscaux" r ON r."PK_UUID" = d."RecuUUID"
      WHERE d."RecuUUID" IS NOT NULL AND (r."PK_UUID" IS NULL OR r."DateAnnulation" IS NOT NULL)
      ORDER BY d."ID_Don" COLLATE "C"`;

    for (const { ID_Don } of orphelins) {
      signaler(
        `Don n° ${ID_Don}`,
        'Rattaché à un reçu supprimé ou annulé : modifié hors du logiciel',
      );
    }

    return { Controles: liste.length, NonVerifiables: 0, Anomalies };
  }

  /** PDF dont le reçu n'existe plus : seule trace si le dernier reçu a été retiré. */
  private async recusSupprimes(): Promise<string[]> {
    const lignes = await this.prisma.$queryRaw<{ Nom: string }[]>`
      SELECT d."Nom" FROM "Documents" d
      LEFT JOIN "RecusFiscaux" r ON r."PK_UUID" = d."RefUUID"
      WHERE d."RefTable" = ${TABLE_RECUS_FISCAUX} AND r."PK_UUID" IS NULL
      ORDER BY d."Nom" COLLATE "C"`;
    return lignes.map((l) => l.Nom);
  }

  private async lirePdf(chemin: string): Promise<Buffer | null> {
    try {
      return await this.fichiers.lire(chemin);
    } catch (erreur) {
      if (erreur instanceof NotFoundException) {
        return null;
      }

      throw erreur;
    }
  }
}
