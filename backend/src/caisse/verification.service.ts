import { CleSceauxService } from '../sceaux/cle-sceaux.service';
import { exigerSansDonCotisation } from '../factures/cotisation-verrou';
import { cleDuSceau, estSceauWeb } from '../sceaux/empreinte';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { estFige } from '../factures/caisse-facture';
import { enCentimes } from '../factures/factures.regles';
import { ReglementsService } from '../factures/reglements.service';
import { Prisma } from '../generated/prisma/client';
import { aujourdhui, ecrireDate, lireDate } from '../membres/membres.regles';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import { VerifierMouvementsDto } from './dto/caisse.dto';
import { scellerMouvement } from './sceau-caisse';
import { exigerExerciceOuvert } from '../cloture/verrou';

/** Fiches XData des vérifications ; `XEntier` = dernier rang attribué, `XTexte` = dernier sceau. */
const TRACE = { XNom: 'Vérification caisse', XType: 'Caisse' };

/** Mouvements lus ensemble par le contrôle : la mémoire ne grossit pas avec leur nombre. */
const LOT = 500;

type Ligne = Prisma.CaisseGetPayload<object>;

export interface ControleCaisse {
  /** Mouvements vérifiés dans Simply Web. */
  Controles: number;
  /** Repris de 4D : leur sceau ne peut être recalculé que dans 4D. */
  NonVerifiables: number;
  Anomalies: { PK_UUID: string; Mouvement: string; Problemes: string[] }[];
}

/** Vérification des mouvements, sans retour ; seule correction ensuite : un mouvement inverse. */
@Injectable()
export class VerificationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reglements: ReglementsService,
    private readonly cles: CleSceauxService,
  ) {}

  async verifier(
    { Mouvements, Total }: VerifierMouvementsDto,
    par: string,
  ): Promise<void> {
    const ids = [...new Set(Mouvements)];

    await this.prisma.$transaction(
      async (tx) => {
        await verrouillerFactures(tx, ids);
        await tx.$queryRaw`
          SELECT 1 FROM "Caisse" WHERE "PK_UUID" IN (${Prisma.join(ids)})
          ORDER BY "PK_UUID" FOR UPDATE`;
        const lignes = await tx.caisse.findMany({
          where: { PK_UUID: { in: ids } },
          orderBy: [{ DateEmission: 'asc' }, { PK_UUID: 'asc' }],
        });

        if (lignes.length < ids.length) {
          throw new NotFoundException(
            "Un des mouvements n'existe plus : relire la liste",
          );
        }

        if (lignes.some(estFige)) {
          throw new ConflictException(
            'Un des mouvements est déjà vérifié : relire la liste',
          );
        }

        const sansDate = lignes.find((l) => !l.DateEmission);

        if (sansDate) {
          throw new ConflictException(
            `Mouvement sans date, à corriger avant de le vérifier : ${sansDate.Description}`,
          );
        }

        const total = lignes.reduce(
          (s, l) =>
            s + (l.Recette ? 1 : -1) * enCentimes(l.MontantTTC.toNumber()),
          0,
        );

        // La vérification est sans retour : elle porte sur ce que l'utilisateur a vu
        if (total !== Math.round(Total * 100)) {
          throw new ConflictException(
            'Un des montants a changé depuis son affichage : relire la liste',
          );
        }

        await this.sceller(tx, lignes, par);
      },
      { maxWait: 10_000, timeout: 60_000 },
    );
  }

  /**
   * Annule un mouvement vérifié par un mouvement inverse du même jour de saisie, vérifié aussitôt.
   * L'original ne change pas. Si le mouvement vient d'une facture, la somme y redevient due.
   */
  async annuler(id: string, motif: string, par: string): Promise<void> {
    await this.prisma.$transaction(
      async (tx) => {
        // Mouvement inverse daté du jour : jamais dans un exercice clos
        await exigerExerciceOuvert(tx, [aujourdhui()], 'un mouvement inverse');
        const facture = await verrouillerFactures(tx, [id]);

        if (facture) {
          await exigerSansDonCotisation(tx, facture);
        }
        // Don d'où vient le mouvement : verrouillé avant la caisse, comme dans DonsService
        await tx.$queryRaw`
          SELECT 1 FROM "Donateurs" WHERE "PK_UUID" =
            (SELECT "ReglementUUID" FROM "Caisse" WHERE "PK_UUID" = ${id}) FOR UPDATE`;
        await tx.$queryRaw`SELECT 1 FROM "Caisse" WHERE "PK_UUID" = ${id} FOR UPDATE`;
        const ligne = await tx.caisse.findUnique({ where: { PK_UUID: id } });

        if (!ligne) {
          throw new NotFoundException('Mouvement introuvable');
        }

        if (!estFige(ligne)) {
          throw new ConflictException(
            "Ce mouvement n'est pas vérifié : il peut être corrigé ou retiré directement",
          );
        }

        if (ligne.AnnuleUUID) {
          throw new ConflictException(
            'Ce mouvement en annule déjà un autre : saisir un nouveau mouvement',
          );
        }

        if (
          ligne.ReglementUUID &&
          (await tx.donateurs.count({
            where: { PK_UUID: ligne.ReglementUUID, RecuUUID: { not: null } },
          }))
        ) {
          throw new ConflictException(
            "Ce don a un reçu fiscal : annuler d'abord le reçu, depuis la liste des dons",
          );
        }

        if (await tx.caisse.findUnique({ where: { AnnuleUUID: id } })) {
          throw new ConflictException('Ce mouvement est déjà annulé');
        }

        const creer = async (ReglementUUID: string | null) => {
          const inverse = await tx.caisse.create({
            data: {
              PK_UUID: nouvelUuid(),
              ReglementUUID,
              AnnuleUUID: id,
              Recette: ligne.Recette,
              DateEmission: lireDate(aujourdhui()),
              Description: decrireAnnulation(ligne, motif),
              MontantHT: ligne.MontantHT.negated(),
              MontantTVA: ligne.MontantTVA.negated(),
              MontantTTC: ligne.MontantTTC.negated(),
              TypePaiement: ligne.TypePaiement,
              NumeroCheque: ligne.NumeroCheque,
              CodeImputation: ligne.CodeImputation,
              PieceNumero: ligne.PieceNumero,
              CotisationSociale: ligne.CotisationSociale,
            },
          });
          // Scellé tout de suite : la mise à jour de la facture ne le modifie plus
          await this.sceller(tx, [inverse], par);
        };

        await (facture
          ? this.reglements.annulerPaiement(tx, facture, ligne, creer)
          : creer(ligne.ReglementUUID)); // Don : relié aussi, le don est alors annulé
      },
      { maxWait: 10_000, timeout: 30_000 },
    );
  }

  /** Recalcule tous les sceaux dans l'ordre des vérifications. Rien n'est modifié. */
  async controler(): Promise<ControleCaisse> {
    const Anomalies: ControleCaisse['Anomalies'] = [];
    const signaler = (l: Ligne, probleme: string) => {
      const connue = Anomalies.find((a) => a.PK_UUID === l.PK_UUID);
      if (connue) connue.Problemes.push(probleme);
      else
        Anomalies.push({
          PK_UUID: l.PK_UUID,
          Mouvement: nommer(l),
          Problemes: [probleme],
        });
    };
    // Lue en premier : une vérification faite pendant le contrôle n'est pas prise pour une anomalie
    const derniere = await this.prisma.xData.findFirst({
      where: TRACE,
      orderBy: { XEntier: 'desc' },
      select: { XEntier: true, XTexte: true },
    });
    const { cle, probleme, depuis } = await this.cles.lire();

    if (probleme) {
      Anomalies.push({
        PK_UUID: '',
        Mouvement: 'Clé des sceaux',
        Problemes: [probleme],
      });
    }

    let Controles = 0;
    let rang = 0;
    let sceau = '';
    /** Un mouvement scellé avec la clé a été vu : les suivants doivent l'être aussi. */
    let avecCle = false;

    for (;;) {
      const lot = await this.prisma.caisse.findMany({
        where: { RangVerification: { gt: rang } },
        orderBy: { RangVerification: 'asc' },
        take: LOT,
      });

      for (const l of lot) {
        const attendu = rang + 1;
        rang = l.RangVerification!;
        Controles++;

        if (rang !== attendu) {
          signaler(
            l,
            `Vérifiés juste avant celui-ci, puis supprimés de la base : ${rang - attendu} mouvement(s)`,
          );
        } else if (l.Checksum.startsWith('v2:') && !cle) {
          signaler(
            l,
            'Sceau avec clé non contrôlable : clé des sceaux absente ou illisible',
          );
        } else if (
          !l.Checksum.startsWith('v2:') &&
          (avecCle || (depuis && l.RangVerification! > depuis.Caisse))
        ) {
          signaler(
            l,
            'Scellé sans la clé alors que la clé était déjà en service : scellé de nouveau hors du logiciel',
          );
        } else if (
          scellerMouvement(l, sceau, cleDuSceau(l.Checksum, cle)) !== l.Checksum
        ) {
          signaler(
            l,
            'Le sceau ne correspond plus : ce mouvement, ou le sceau du précédent, a été modifié hors du logiciel',
          );
        }

        if (!l.Verifie) {
          signaler(l, 'Vérification retirée hors du logiciel');
        }

        sceau = l.Checksum;
        avecCle ||= l.Checksum.startsWith('v2:');
      }

      if (lot.length < LOT) {
        break;
      }
    }

    if (derniere && derniere.XEntier > rang) {
      Anomalies.push({
        PK_UUID: '',
        Mouvement: 'Fin de la liste',
        Problemes: [
          `Vérifiés en dernier, puis supprimés de la base : ${derniere.XEntier - rang} mouvement(s)`,
        ],
      });
    }

    const sansRang = await this.prisma.caisse.findMany({
      where: {
        RangVerification: null,
        OR: [
          { Verifie: true },
          { DateCloture: { not: null } },
          { Checksum: { not: '' } },
        ],
      },
      orderBy: { PK_UUID: 'asc' },
    });
    let NonVerifiables = 0;

    for (const l of sansRang) {
      if (l.Checksum === '' || estSceauWeb(l.Checksum)) {
        signaler(l, 'Vérifié ou modifié hors du logiciel');
      } else {
        NonVerifiables++;
      }
    }

    return { Controles, NonVerifiables, Anomalies };
  }

  /** Une seule vérification à la fois : rangs sans trou, sceaux enchaînés. */
  private async sceller(
    tx: Prisma.TransactionClient,
    lignes: Ligne[],
    par: string,
  ): Promise<void> {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('Caisse/verification'))`;
    const cle = await this.cles.pourSceller(tx);
    const derniere = await tx.caisse.findFirst({
      where: { RangVerification: { not: null } },
      orderBy: { RangVerification: 'desc' },
      select: { RangVerification: true, Checksum: true },
    });
    const premier = (derniere?.RangVerification ?? 0) + 1;
    const DateCloture = lireDate(aujourdhui());
    let rang = premier;
    let sceau = derniere?.Checksum ?? '';

    for (const ligne of lignes) {
      const fige = { Verifie: true, DateCloture, RangVerification: rang++ };
      sceau = scellerMouvement({ ...ligne, ...fige }, sceau, cle);
      await tx.caisse.update({
        where: { PK_UUID: ligne.PK_UUID },
        data: { ...fige, Checksum: sceau },
      });
    }

    const d = new Date();
    await tx.xData.create({
      data: {
        PK_UUID: nouvelUuid(),
        ...TRACE,
        XDate: DateCloture,
        XHeure: d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds(),
        XEntier: rang - 1,
        XTexte: sceau,
        XObjet: { Par: par, Premier: premier, Dernier: rang - 1 },
      },
    });
  }
}

/**
 * Verrouille les factures des mouvements, et l'avoir d'une facture annulée, avant la caisse : même ordre
 * que les règlements. Renvoie la facture du premier mouvement, s'il en a une.
 */
async function verrouillerFactures(
  tx: Prisma.TransactionClient,
  mouvements: string[],
): Promise<string | undefined> {
  const factures = (
    await tx.$queryRaw<{ id: string }[]>`
      SELECT DISTINCT f."PK_UUID" AS id
      FROM "Caisse" c
      LEFT JOIN "Reglements" r ON r."PK_UUID" = c."ReglementUUID"
      JOIN "Factures" f ON f."PK_UUID" = COALESCE(r."FactureUUID", c."ReglementUUID")
      WHERE c."PK_UUID" IN (${Prisma.join(mouvements)})`
  ).map((f) => f.id);

  if (factures.length > 0) {
    const liste = Prisma.join(factures);
    await tx.$queryRaw`
      SELECT 1 FROM "Factures"
      WHERE "PK_UUID" IN (${liste}) OR "FactureOrigineUUID" IN (${liste})
      ORDER BY "PK_UUID" FOR UPDATE`;
  }

  return factures[0];
}

/** Le motif est toujours entier ; c'est la description d'origine qui est coupée. */
function decrireAnnulation(l: Ligne, motif: string): string {
  const debut = `Annulation (${motif}) - `;
  return `${debut}${l.Description}`.slice(0, 255);
}

const nommer = (l: Ligne) =>
  [
    l.DateEmission && ecrireDate(l.DateEmission).split('-').reverse().join('/'),
    l.Recette ? 'Recette' : 'Dépense',
    l.Description,
    `${l.MontantTTC.toFixed(2).replace('.', ',')} €`,
  ]
    .filter(Boolean)
    .join(', ');
