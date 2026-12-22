import { Injectable, NotFoundException } from '@nestjs/common';
import { FichiersService } from '../fichiers/fichiers.service';
import { PrismaService } from '../prisma/prisma.service';
import { CleSceauxService } from '../sceaux/cle-sceaux.service';
import { cleDuSceau, estSceauWeb } from '../sceaux/empreinte';
import { TABLE_FACTURES } from './emission.service';
import { STATUT_EMISE } from './factures.regles';
import { CHAMPS_SCELLES, sceller } from './sceau';

/** Factures lues ensemble : la mémoire ne grossit pas avec leur nombre. */
const LOT = 50;

export interface AnomalieSceau {
  IDFacture: string;
  Problemes: string[];
}

export interface ControleSceaux {
  /** Factures et avoirs émis par Simply Web. */
  Controlees: number;
  /** Reprises de 4D : leur sceau ne peut être recalculé que dans 4D. */
  NonVerifiables: number;
  Anomalies: AnomalieSceau[];
}

/**
 * Contrôle des sceaux (cf_ctrlFactureChecksum) : chaque facture émise est recalculée avec son PDF
 * et le sceau de la précédente. Rien n'est modifié.
 */
@Injectable()
export class SceauxService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fichiers: FichiersService,
    private readonly cles: CleSceauxService,
  ) {}

  async controler(): Promise<ControleSceaux> {
    // Liste figée au départ : une facture émise pendant le contrôle attend le suivant
    const liste = await this.prisma.$queryRaw<
      { PK_UUID: string; IDFacture: string; Checksum: string; Statut: number }[]
    >`SELECT "PK_UUID", "IDFacture", "Checksum", "Statut" FROM "Factures"
      WHERE "IDFacture" COLLATE "C" ~ '^[0-9]{4}-[0-9]{5}$'
      ORDER BY "IDFacture" COLLATE "C", "PK_UUID"`;
    const Anomalies: AnomalieSceau[] = [];
    const signaler = (IDFacture: string, probleme: string) => {
      const connue = Anomalies.find((a) => a.IDFacture === IDFacture);
      if (connue) connue.Problemes.push(probleme);
      else Anomalies.push({ IDFacture, Problemes: [probleme] });
    };
    const { cle, probleme, depuis } = await this.cles.lire();

    if (probleme) {
      signaler('Clé des sceaux', probleme);
    }

    let Controlees = 0;
    let NonVerifiables = 0;
    /** Une facture scellée avec la clé a été vue : les suivantes doivent l'être aussi. */
    let avecCle = false;
    /** Sceau de la dernière facture de Simply Web déjà vue. */
    let dernierSceau = '';

    for (let debut = 0; debut < liste.length; debut += LOT) {
      const lot = liste.slice(debut, debut + LOT);
      const ids = lot.map((f) => f.PK_UUID);
      const [factures, documents] = await Promise.all([
        this.prisma.factures.findMany({
          where: { PK_UUID: { in: ids } },
          select: CHAMPS_SCELLES,
        }),
        this.prisma.documents.findMany({
          where: { RefUUID: { in: ids }, RefTable: TABLE_FACTURES },
          select: { RefUUID: true, Nom: true, Doc: true },
          orderBy: { PK_UUID: 'asc' },
        }),
      ]);

      for (const [
        i,
        { PK_UUID, IDFacture, Checksum, Statut },
      ] of lot.entries()) {
        const precedente = liste[debut + i - 1];
        const manquant = numerosManquants(precedente?.IDFacture, IDFacture);

        if (manquant) {
          signaler(IDFacture, manquant);
        }

        if (Statut < STATUT_EMISE) {
          signaler(
            IDFacture,
            'Facture numérotée, mais remise en brouillon hors du logiciel',
          );
        }

        if (Checksum !== '' && !estSceauWeb(Checksum)) {
          NonVerifiables++;
          continue;
        }

        Controlees++;
        const facture = factures.find((f) => f.PK_UUID === PK_UUID);
        const chemin = documents.find(
          (d) => d.RefUUID === PK_UUID && !/_imp$/i.test(d.Nom),
        )?.Doc;
        const pdf = chemin && (await this.lirePdf(chemin));

        if (!pdf) {
          signaler(IDFacture, 'PDF enregistré introuvable');
        } else if (!Checksum) {
          signaler(IDFacture, 'Sceau absent');
        } else if (Checksum.startsWith('v2:') && !cle) {
          signaler(
            IDFacture,
            'Sceau avec clé non contrôlable : clé des sceaux absente ou illisible',
          );
        } else if (
          Checksum.startsWith('v1:') &&
          (avecCle || (depuis && IDFacture > depuis.Factures))
        ) {
          signaler(
            IDFacture,
            'Scellée sans la clé alors que la clé était déjà en service : scellée de nouveau hors du logiciel',
          );
        } else if (
          !facture ||
          // Facture de 4D reprise après coup : la chaîne passe par-dessus
          ![precedente?.Checksum ?? '', dernierSceau].some(
            (sceau) =>
              sceller(facture, pdf, sceau, cleDuSceau(Checksum, cle)) ===
              Checksum,
          )
        ) {
          signaler(
            IDFacture,
            'Le sceau ne correspond plus : la facture, ses lignes ou son PDF ont été modifiés, ou la facture précédente a été retirée ou scellée de nouveau',
          );
        }

        dernierSceau = Checksum;
        avecCle ||= Checksum.startsWith('v2:');
      }
    }

    for (const nom of await this.facturesSupprimees()) {
      signaler(nom, 'Facture supprimée de la base ; son PDF y est encore noté');
    }

    return { Controlees, NonVerifiables, Anomalies };
  }

  /** PDF dont la facture n'existe plus : seule trace si la dernière facture a été retirée. */
  private async facturesSupprimees(): Promise<string[]> {
    const lignes = await this.prisma.$queryRaw<{ Nom: string }[]>`
      SELECT d."Nom" FROM "Documents" d
      LEFT JOIN "Factures" f ON f."PK_UUID" = d."RefUUID"
      WHERE d."RefTable" = ${TABLE_FACTURES} AND f."PK_UUID" IS NULL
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

/** Trou ou doublon entre deux numéros qui se suivent dans la liste, ou null. */
export function numerosManquants(
  precedent: string | undefined,
  numero: string,
): string | null {
  const annee = numero.slice(0, 4);
  const n = Number(numero.slice(5));

  if (precedent === numero) {
    return 'Numéro attribué deux fois';
  }

  const dernier =
    precedent?.slice(0, 4) === annee ? Number(precedent.slice(5)) : 0;

  if (n === dernier + 1) {
    return null;
  }

  const ecrire = (k: number) => `${annee}-${String(k).padStart(5, '0')}`;
  return n === dernier + 2
    ? `Le numéro ${ecrire(n - 1)} manque`
    : `Les numéros ${ecrire(dernier + 1)} à ${ecrire(n - 1)} manquent`;
}
