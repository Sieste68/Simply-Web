import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { exigerSansDonCotisation } from './cotisation-verrou';
import { Prisma } from '../generated/prisma/client';
import { aujourdhui, ecrireDate, lireDate } from '../membres/membres.regles';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import {
  actualiserCaisse,
  estFige,
  exigerSansJustificatif,
} from './caisse-facture';
import {
  CorrigerReglementDto,
  RetirerReglementDto,
  SaisirReglementDto,
} from './dto/reglements.dto';
import { enCentimes, STATUT_EMISE, TYPE_AVOIR } from './factures.regles';
import { annulerRecu } from './recu.service';
import {
  CHAMPS_DEDUITE,
  resteCentimes,
  sansAnnulations,
  STATUT_ANNULEE,
  STATUT_PAYEE,
  statutSelonReglements,
} from './reglements.regles';
import { exigerExerciceOuvert } from '../cloture/verrou';

/** Fiches XData des corrections ; `XAlpha` = facture. */
export const TRACE_REGLEMENT = {
  XNom: 'Correction règlement',
  XType: 'Facture',
};

const CHAMPS_FACTURE = {
  PK_UUID: true,
  Statut: true,
  Type: true,
  TotalHT: true,
  TotalTVA: true,
  RemiseCalculee: true,
  Acompte: true,
  allReglements: true,
  allAcomptesDeduits: { select: CHAMPS_DEDUITE },
  oneOrigine: { select: { Acompte: true, allReglements: true } },
} satisfies Prisma.FacturesSelect;

type FactureVerrouillee = Prisma.FacturesGetPayload<{
  select: typeof CHAMPS_FACTURE;
}>;

export interface Reglement {
  PK_UUID: string;
  /** Versé avant l'émission, et imprimé sur la facture. */
  Acompte: boolean;
  /** Format AAAA-MM-JJ. */
  DateEmission: string | null;
  TypePaiement: string;
  NumeroCheque: string;
  Banque: string;
  CodeImputation: string;
  CotisationSociale: boolean;
  /** En euros. */
  Montant: number;
  /** Annulé par un mouvement inverse, ou inverse lui-même : les deux se compensent. */
  Annule: boolean;
  /** Vérifié en caisse, ou acompte d'une facture émise : ne se corrige plus. */
  Fige: boolean;
}

/** Valeurs gardées dans la trace d'une correction. */
export type Valeurs = Omit<Reglement, 'Fige' | 'Acompte' | 'Annule'>;

export interface Correction {
  PK_UUID: string;
  /** Jour de la correction, format AAAA-MM-JJ. */
  Date: string | null;
  /** Initiales de l'utilisateur. */
  Par: string;
  Motif: string;
  Avant: Valeurs;
  /** Null si le règlement a été retiré. */
  Apres: Valeurs | null;
}

export interface Encaissements {
  Reglements: Reglement[];
  Corrections: Correction[];
}

/**
 * Règlements d'une facture émise, acomptes d'un brouillon et remboursements d'un avoir. Chacun a son mouvement de caisse :
 * `Caisse.ReglementUUID` désigne le règlement ou, pour un acompte, la facture (comme dans 4D).
 */
@Injectable()
export class ReglementsService {
  constructor(private readonly prisma: PrismaService) {}

  async lister(id: string): Promise<Encaissements> {
    const facture = await this.prisma.factures.findUnique({
      where: { PK_UUID: id },
      select: { Statut: true, allReglements: true },
    });

    if (!facture) {
      throw new NotFoundException('Facture introuvable');
    }

    const [mouvements, traces] = await Promise.all([
      this.prisma.caisse.findMany({
        where: {
          ReglementUUID: {
            in: [id, ...facture.allReglements.map((r) => r.PK_UUID)],
          },
        },
      }),
      this.prisma.xData.findMany({
        where: { ...TRACE_REGLEMENT, XAlpha: id },
        orderBy: [{ XDate: 'desc' }, { XHeure: 'desc' }, { PK_UUID: 'asc' }],
      }),
    ]);
    const annules = new Set(
      [...mouvements, ...facture.allReglements].map((l) => l.AnnuleUUID),
    );
    const annule = (l: { PK_UUID: string; AnnuleUUID: string | null }) =>
      l.AnnuleUUID !== null || annules.has(l.PK_UUID);
    const Reglements = [
      ...mouvements
        .filter((m) => m.ReglementUUID === id)
        .map((m) => ({
          ...valeursAcompte(m),
          Acompte: true,
          Annule: annule(m),
          Fige: facture.Statut >= STATUT_EMISE || estFige(m),
        })),
      ...facture.allReglements.map((r) => ({
        ...valeursReglement(r),
        Acompte: false,
        Annule: annule(r),
        Fige:
          facture.Statut === STATUT_ANNULEE ||
          r.DateCloture !== null ||
          mouvements.some((m) => m.ReglementUUID === r.PK_UUID && estFige(m)),
      })),
    ].sort(
      (a, b) =>
        (a.DateEmission ?? '').localeCompare(b.DateEmission ?? '') ||
        a.PK_UUID.localeCompare(b.PK_UUID),
    );
    return {
      Reglements,
      Corrections: traces.map((t) => ({
        PK_UUID: t.PK_UUID,
        Date: t.XDate && ecrireDate(t.XDate),
        ...(t.XObjet as unknown as Pick<
          Correction,
          'Par' | 'Motif' | 'Avant' | 'Apres'
        >),
      })),
    };
  }

  /** Codes d'imputation déjà utilisés, proposés à la saisie. */
  async imputations(): Promise<string[]> {
    const lignes = await this.prisma.$queryRaw<{ Code: string }[]>`
      SELECT "CodeImputation" AS "Code" FROM "Caisse" WHERE "CodeImputation" <> ''
      UNION SELECT "CodeImputation" FROM "Reglements" WHERE "CodeImputation" <> ''
      ORDER BY 1`;
    return lignes.map((l) => l.Code);
  }

  async ajouter(id: string, dto: SaisirReglementDto): Promise<void> {
    const saisie = preparer(dto);

    await this.prisma.$transaction(async (tx) => {
      const facture = await this.verrouiller(tx, id);
      const acompte = facture.Statut < STATUT_EMISE;

      if (facture.Statut === STATUT_PAYEE) {
        throw new ConflictException(
          facture.Type === TYPE_AVOIR
            ? "Il n'y a plus rien à rembourser pour cet avoir"
            : 'Cette facture est déjà entièrement payée',
        );
      }

      exigerReste(facture, saisie.Montant, 0);
      await exigerExerciceOuvert(tx, [saisie.DateEmission], 'un paiement');
      const { Montant, Banque, ...communs } = saisie;
      const PK_UUID = nouvelUuid();

      if (!acompte) {
        await tx.reglements.create({
          data: { PK_UUID, FactureUUID: id, Montant, Banque, ...communs },
        });
      }

      await tx.caisse.create({
        data: {
          PK_UUID: acompte ? PK_UUID : nouvelUuid(),
          ReglementUUID: acompte ? id : PK_UUID,
          MontantTTC: enCaisse(facture, Montant),
          Recette: true,
          ...communs,
        },
      });
      await this.mettreAJour(tx, id);
    });
  }

  /** Une facture payée n'est jamais rouverte : seul le règlement est corrigé, avec une trace. */
  async corriger(
    id: string,
    idReglement: string,
    { Motif, ...dto }: CorrigerReglementDto,
    par: string,
  ): Promise<void> {
    const saisie = preparer(dto);

    await this.prisma.$transaction(async (tx) => {
      const facture = await this.verrouiller(tx, id);
      const { avant, mouvement, acompte } = await this.trouver(
        tx,
        facture,
        idReglement,
      );
      const { Montant, Banque, ...communs } = saisie;
      exigerReste(facture, Montant, avant.Montant);
      await exigerExerciceOuvert(
        tx,
        [avant.DateEmission, saisie.DateEmission],
        'un paiement',
      );
      let apres: Valeurs;

      if (acompte) {
        apres = valeursAcompte(
          await tx.caisse.update({
            where: { PK_UUID: idReglement },
            data: { MontantTTC: Montant, ...communs },
          }),
        );
      } else {
        apres = valeursReglement(
          await tx.reglements.update({
            where: { PK_UUID: idReglement },
            data: { Montant, Banque, ...communs },
          }),
        );
        const donnees = {
          MontantTTC: enCaisse(facture, Montant),
          Recette: true,
          ...communs,
        };

        if (mouvement) {
          await tx.caisse.update({
            where: { PK_UUID: mouvement },
            data: donnees,
          });
        } else {
          // Règlement repris de 4D sans mouvement : recréé, comme le fait 4D
          await tx.caisse.create({
            data: {
              PK_UUID: nouvelUuid(),
              ReglementUUID: idReglement,
              ...donnees,
            },
          });
        }
      }

      if (JSON.stringify(avant) === JSON.stringify(apres)) {
        throw new BadRequestException("Rien n'a été modifié");
      }

      await this.tracer(tx, id, {
        Par: par,
        Motif,
        Avant: avant,
        Apres: apres,
      });
      await this.mettreAJour(tx, id, true);
    });
  }

  async retirer(
    id: string,
    idReglement: string,
    { Motif }: RetirerReglementDto,
    par: string,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const facture = await this.verrouiller(tx, id);
      const { avant, mouvement } = await this.trouver(tx, facture, idReglement);
      await exigerExerciceOuvert(tx, [avant.DateEmission], 'un paiement');

      if (mouvement) {
        await exigerSansJustificatif(tx, mouvement);
        await tx.caisse.delete({ where: { PK_UUID: mouvement } });
      }

      await tx.reglements.deleteMany({ where: { PK_UUID: idReglement } });
      await this.tracer(tx, id, { Par: par, Motif, Avant: avant, Apres: null });
      await this.mettreAJour(tx, id, true);
    });
  }

  /**
   * Annule le paiement d'un mouvement de caisse vérifié : chèque refusé, erreur. Le règlement reste,
   * compensé par un règlement négatif, et la somme redevient due. `creer` enregistre le mouvement inverse,
   * relié à l'origine reçue. À appeler avec la facture et son avoir déjà verrouillés.
   */
  async annulerPaiement(
    tx: Prisma.TransactionClient,
    id: string,
    mouvement: Prisma.CaisseGetPayload<object>,
    creer: (ReglementUUID: string) => Promise<void>,
  ): Promise<void> {
    const facture = await tx.factures.findUniqueOrThrow({
      where: { PK_UUID: id },
      select: {
        Statut: true,
        allReglements: true,
        oneAvoir: { select: { PK_UUID: true } },
      },
    });

    if (facture.Statut < STATUT_EMISE) {
      // Acompte d'un brouillon : la somme des mouvements suffit
      await creer(id);
      return this.mettreAJour(tx, id, true);
    }

    const reglement = facture.allReglements.find(
      (r) => r.PK_UUID === mouvement.ReglementUUID,
    );
    const PK_UUID = nouvelUuid();
    // Acompte d'une facture émise : son montant y est imprimé, seul un règlement négatif peut le compenser
    await tx.reglements.create({
      data: {
        PK_UUID,
        FactureUUID: id,
        AnnuleUUID: reglement?.PK_UUID ?? mouvement.PK_UUID,
        Montant: (reglement?.Montant ?? mouvement.MontantTTC).negated(),
        DateEmission: lireDate(aujourdhui()),
        TypePaiement: mouvement.TypePaiement,
        NumeroCheque: mouvement.NumeroCheque,
        Banque: reglement?.Banque ?? '',
        CodeImputation: mouvement.CodeImputation,
        CotisationSociale: mouvement.CotisationSociale,
      },
    });
    await creer(PK_UUID);

    if (facture.Statut !== STATUT_ANNULEE) {
      return this.mettreAJour(tx, id, true);
    }

    await annulerRecu(tx, id);

    // Facture déjà annulée : c'est la somme à rembourser sur l'avoir qui baisse
    if (facture.oneAvoir) {
      const avoir = await tx.factures.findUniqueOrThrow({
        where: { PK_UUID: facture.oneAvoir.PK_UUID },
        select: CHAMPS_FACTURE,
      });

      if (resteCentimes(avoir) < 0) {
        throw new ConflictException(
          "Ce paiement a déjà été remboursé au client sur l'avoir de la facture : inverser d'abord ce remboursement",
        );
      }

      await this.mettreAJour(tx, facture.oneAvoir.PK_UUID);
    }
  }

  /** Verrouille la facture : deux règlements simultanés ne peuvent pas dépasser le reste à payer. */
  private async verrouiller(
    tx: Prisma.TransactionClient,
    id: string,
  ): Promise<FactureVerrouillee> {
    await tx.$queryRaw`SELECT 1 FROM "Factures" WHERE "PK_UUID" = ${id} FOR UPDATE`;
    const facture = await tx.factures.findUnique({
      where: { PK_UUID: id },
      select: CHAMPS_FACTURE,
    });

    if (!facture) {
      throw new NotFoundException('Facture introuvable');
    }

    if (facture.Statut === STATUT_ANNULEE) {
      throw new ConflictException(
        "Cette facture est annulée : ses règlements ne changent plus. Un remboursement s'ajoute à son avoir",
      );
    }

    await exigerSansDonCotisation(tx, id);
    return facture;
  }

  /** Règlement ou acompte à corriger, avec l'identifiant de son mouvement de caisse. */
  private async trouver(
    tx: Prisma.TransactionClient,
    facture: FactureVerrouillee,
    idReglement: string,
  ): Promise<{ avant: Valeurs; mouvement?: string; acompte: boolean }> {
    const reglement = facture.allReglements.find(
      (r) => r.PK_UUID === idReglement,
    );
    const mouvement = await tx.caisse.findFirst({
      where: reglement
        ? { ReglementUUID: idReglement }
        : { PK_UUID: idReglement, ReglementUUID: facture.PK_UUID },
    });

    if (!reglement && !mouvement) {
      throw new NotFoundException('Règlement introuvable');
    }

    if (!reglement && facture.Statut >= STATUT_EMISE) {
      throw new ConflictException(
        'Cet acompte est imprimé sur la facture émise : il ne peut plus être corrigé. Paiement refusé : vérifier son mouvement en caisse, puis l’inverser',
      );
    }

    if (reglement?.DateCloture || (mouvement && estFige(mouvement))) {
      throw new ConflictException(
        'Le mouvement de caisse de ce règlement est vérifié : il ne peut plus être corrigé, mais il peut être inversé en caisse',
      );
    }

    // Verrou : la vérification en caisse et la correction ne se croisent pas
    if (mouvement) {
      const [libre] = await tx.$queryRaw<{ ok: boolean }[]>`
        SELECT NOT "Verifie" AND "DateCloture" IS NULL AS ok FROM "Caisse"
        WHERE "PK_UUID" = ${mouvement.PK_UUID} FOR UPDATE`;

      if (!libre?.ok) {
        throw new ConflictException(
          'Le mouvement de caisse vient de changer : rouvrir la facture',
        );
      }
    }

    return {
      avant: reglement
        ? valeursReglement(reglement)
        : valeursAcompte(mouvement!),
      mouvement: mouvement?.PK_UUID,
      acompte: !reglement,
    };
  }

  /** Acompte, statut et caisse de la facture, après tout changement. */
  private async mettreAJour(
    tx: Prisma.TransactionClient,
    id: string,
    correction = false,
  ): Promise<void> {
    const facture = await tx.factures.findUniqueOrThrow({
      where: { PK_UUID: id },
      select: CHAMPS_FACTURE,
    });

    if (facture.Statut < STATUT_EMISE) {
      const { _sum } = await tx.caisse.aggregate({
        where: { ReglementUUID: id },
        _sum: { MontantTTC: true },
      });
      await tx.factures.update({
        where: { PK_UUID: id },
        data: { Acompte: _sum.MontantTTC ?? 0 },
      });
    } else {
      await tx.factures.update({
        where: { PK_UUID: id },
        data: {
          Statut: statutSelonReglements(
            resteCentimes(facture),
            sansAnnulations(facture.allReglements).length,
          ),
        },
      });
    }

    await actualiserCaisse(tx, id);

    if (correction) {
      await annulerRecu(tx, id);
    }
  }

  private async tracer(
    tx: Prisma.TransactionClient,
    id: string,
    XObjet: Omit<Correction, 'PK_UUID' | 'Date'>,
  ): Promise<void> {
    const d = new Date();
    await tx.xData.create({
      data: {
        PK_UUID: nouvelUuid(),
        ...TRACE_REGLEMENT,
        XAlpha: id,
        XDate: lireDate(aujourdhui()),
        XHeure: d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds(),
        XObjet: XObjet as unknown as Prisma.InputJsonObject,
      },
    });
  }
}

/** Montant du mouvement de caisse : négatif pour le remboursement d'un avoir. */
const enCaisse = (facture: FactureVerrouillee, montant: number) =>
  facture.Type === TYPE_AVOIR ? -montant : montant;

/** `ancien` : montant du règlement corrigé, de nouveau disponible. En euros. */
function exigerReste(
  facture: FactureVerrouillee,
  montant: number,
  ancien: number,
): void {
  const possible = resteCentimes(facture) + enCentimes(ancien);

  // Une correction qui réduit le montant est toujours permise
  if (enCentimes(montant) > Math.max(possible, enCentimes(ancien))) {
    const reste = (Math.max(possible, 0) / 100).toFixed(2).replace('.', ',');
    throw new BadRequestException(
      facture.Statut < STATUT_EMISE
        ? `L'acompte dépasse le total de la facture : ${reste} € au plus. Enregistrer d'abord le brouillon s'il vient d'être modifié`
        : `Le montant dépasse le reste à ${facture.Type === TYPE_AVOIR ? 'rembourser' : 'payer'} (${reste} €)`,
    );
  }
}

function preparer({ DateEmission, ...dto }: SaisirReglementDto) {
  const date = lireDate(DateEmission);

  if (!date) {
    throw new BadRequestException("La date n'existe pas");
  }

  if (DateEmission > aujourdhui()) {
    throw new BadRequestException('La date ne peut pas être dans le futur');
  }

  const cheque = dto.TypePaiement === 'Chèque';
  return {
    Montant: dto.Montant,
    DateEmission: date,
    TypePaiement: dto.TypePaiement,
    NumeroCheque: cheque ? dto.NumeroCheque : '',
    Banque: cheque ? dto.Banque : '',
    CodeImputation: dto.CodeImputation,
    CotisationSociale: dto.CotisationSociale,
  };
}

interface Communs {
  PK_UUID: string;
  DateEmission: Date | null;
  TypePaiement: string;
  NumeroCheque: string;
  CodeImputation: string;
  CotisationSociale: boolean;
}

const valeurs = (l: Communs, Banque: string, montant: Prisma.Decimal) => ({
  PK_UUID: l.PK_UUID,
  DateEmission: l.DateEmission && ecrireDate(l.DateEmission),
  TypePaiement: l.TypePaiement,
  NumeroCheque: l.NumeroCheque,
  Banque,
  CodeImputation: l.CodeImputation,
  CotisationSociale: l.CotisationSociale,
  Montant: montant.toNumber(),
});
const valeursReglement = (
  r: Communs & { Banque: string; Montant: Prisma.Decimal },
): Valeurs => valeurs(r, r.Banque, r.Montant);
const valeursAcompte = (m: Communs & { MontantTTC: Prisma.Decimal }): Valeurs =>
  valeurs(m, '', m.MontantTTC);
