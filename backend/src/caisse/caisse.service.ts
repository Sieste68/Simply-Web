import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { estFige } from '../factures/caisse-facture';
import { enCentimes, STATUT_EMISE } from '../factures/factures.regles';
import { Prisma } from '../generated/prisma/client';
import { aujourdhui, ecrireDate, lireDate } from '../membres/membres.regles';
import { ParametresService } from '../parametres/parametres.service';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import {
  ClasserMouvementDto,
  ListerCaisseDto,
  MouvementDto,
} from './dto/caisse.dto';

/** Fiches XData des corrections ; `XAlpha` = mouvement. */
const TRACE = { XNom: 'Correction caisse', XType: 'Caisse' };

/** Corrections affichées ; les plus anciennes restent en base. */
const NB_CORRECTIONS = 500;

type Ligne = Prisma.CaisseGetPayload<object>;

/** Contenu d'un mouvement, gardé aussi dans les traces. */
export interface Valeurs {
  /** Faux : dépense. */
  Recette: boolean;
  /** Format AAAA-MM-JJ. */
  DateEmission: string | null;
  Description: string;
  /** En euros. Négatif seulement pour un remboursement (avoir) ou une reprise de 4D. */
  MontantHT: number;
  MontantTVA: number;
  MontantTTC: number;
  TypePaiement: string;
  NumeroCheque: string;
  CodeImputation: string;
  PieceNumero: string;
  CotisationSociale: boolean;
}

export interface FactureLiee {
  PK_UUID: string;
  /** Vide pour un brouillon (acompte). */
  IDFacture: string;
}

export interface Mouvement extends Valeurs {
  PK_UUID: string;
  /** Vérifié : plus rien ne se modifie. */
  Verifie: boolean;
  /** Format AAAA-MM-JJ. */
  DateVerification: string | null;
  /** `annule` : compensé par un autre mouvement ; `inverse` : celui qui compense. */
  Annulation: 'annule' | 'inverse' | null;
  /** Vient d'une facture ou d'un don : montant, date et description s'y corrigent. */
  Lie: boolean;
  Facture: FactureLiee | null;
}

export interface CorrectionCaisse {
  PK_UUID: string;
  /** Jour de la correction, format AAAA-MM-JJ. */
  Date: string | null;
  /** Initiales de l'utilisateur. */
  Par: string;
  /** Vide pour une modification : seul un retrait l'exige. */
  Motif: string;
  Avant: Valeurs;
  /** Null si le mouvement a été retiré. */
  Apres: Valeurs | null;
}

@Injectable()
export class CaisseService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
  ) {}

  async lister(dto: ListerCaisseDto): Promise<Mouvement[]> {
    const du = convertir(dto.du);
    const au = convertir(dto.au);

    if (du && au && au < du) {
      throw new BadRequestException(
        'La fin de la période doit suivre son début',
      );
    }

    const conditions: Prisma.CaisseWhereInput[] = [];

    if (dto.filtre === 'averifier') {
      conditions.push({ Verifie: false, DateCloture: null });
    } else if (dto.filtre && dto.filtre !== 'tous') {
      conditions.push({ Recette: dto.filtre === 'recettes' });
    }

    if (du) {
      conditions.push({ DateEmission: { gte: du } });
    }

    if (au) {
      conditions.push({ DateEmission: { lte: au } });
    }

    if (dto.imputation) {
      conditions.push({ CodeImputation: dto.imputation });
    }

    if (dto.recherche) {
      const contient = { contains: dto.recherche };
      conditions.push({
        OR: [
          { Description: contient },
          { CodeImputation: contient },
          { PieceNumero: contient },
          { NumeroCheque: contient },
        ],
      });
    }

    const [lignes, factures, inverses] = await Promise.all([
      this.prisma.caisse.findMany({
        where: { AND: conditions },
        orderBy: [
          { DateEmission: { sort: 'desc', nulls: 'last' } },
          { PK_UUID: 'asc' },
        ],
      }),
      facturesLiees(this.prisma),
      this.prisma.caisse.findMany({
        where: { AnnuleUUID: { not: null } },
        select: { AnnuleUUID: true },
      }),
    ]);
    const annules = new Set(inverses.map((l) => l.AnnuleUUID));
    return lignes.map((l) =>
      publier(l, factures.get(l.PK_UUID), annules.has(l.PK_UUID)),
    );
  }

  async corrections(): Promise<CorrectionCaisse[]> {
    const traces = await this.prisma.xData.findMany({
      where: TRACE,
      orderBy: [{ XDate: 'desc' }, { XHeure: 'desc' }, { PK_UUID: 'asc' }],
      take: NB_CORRECTIONS,
    });
    return traces.map((t) => ({
      PK_UUID: t.PK_UUID,
      Date: t.XDate && ecrireDate(t.XDate),
      ...(t.XObjet as unknown as Omit<CorrectionCaisse, 'PK_UUID' | 'Date'>),
    }));
  }

  async creer(dto: MouvementDto): Promise<Mouvement> {
    const data = preparer(dto);
    await this.exigerTVAPermise(dto);
    return publier(
      await this.prisma.caisse.create({
        data: { PK_UUID: nouvelUuid(), ...data },
      }),
    );
  }

  async modifier(
    id: string,
    dto: MouvementDto,
    par: string,
  ): Promise<Mouvement> {
    const data = preparer(dto);

    return this.prisma.$transaction(async (tx) => {
      const ligne = await verrouiller(tx, id);
      exigerSaisieManuelle(ligne);

      // Une TVA enregistrée avant un changement de régime reste acceptée telle quelle
      if (
        !ligne.Recette ||
        enCentimes(dto.MontantTVA) !== enCentimes(ligne.MontantTVA.toNumber())
      ) {
        await this.exigerTVAPermise(dto);
      }

      return publier(await enregistrer(tx, ligne, data, par));
    });
  }

  async classer(
    id: string,
    dto: ClasserMouvementDto,
    par: string,
  ): Promise<Mouvement> {
    return this.prisma.$transaction(async (tx) => {
      const facture = (await facturesLiees(tx, id)).get(id);

      // Même ordre que les règlements (facture, puis caisse) : pas de blocage croisé
      if (facture) {
        await tx.$queryRaw`SELECT 1 FROM "Factures" WHERE "PK_UUID" = ${facture.PK_UUID} FOR UPDATE`;
      }

      const ligne = await verrouiller(tx, id);
      const data = {
        CodeImputation: dto.CodeImputation,
        PieceNumero: dto.PieceNumero,
      };
      const apres = await enregistrer(tx, ligne, data, par);

      // Le règlement garde la même imputation (dans 4D, les deux divergent)
      if (ligne.ReglementUUID) {
        await tx.reglements.updateMany({
          where: { PK_UUID: ligne.ReglementUUID },
          data: { CodeImputation: dto.CodeImputation },
        });
      }

      return publier(apres, facture);
    });
  }

  async retirer(id: string, motif: string, par: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const ligne = await verrouiller(tx, id);
      exigerSaisieManuelle(ligne);
      await tx.caisse.delete({ where: { PK_UUID: id } });
      await tracer(tx, id, {
        Par: par,
        Motif: motif,
        Avant: valeurs(ligne),
        Apres: null,
      });
    });
  }

  /** Association exonérée : pas de TVA sur une recette. Une dépense garde celle de son justificatif. */
  private async exigerTVAPermise(dto: MouvementDto): Promise<void> {
    if (!dto.Recette || dto.MontantTVA === 0) {
      return;
    }

    const { ExonerationTVA } = await this.parametres.lireFacturation();

    if (ExonerationTVA === '293B' || ExonerationTVA === '261') {
      throw new BadRequestException(
        "L'association est exonérée de TVA : une recette ne peut pas en porter",
      );
    }
  }
}

/** Facture de chaque mouvement : par son règlement, ou directement pour un acompte. */
async function facturesLiees(
  tx: Prisma.TransactionClient,
  id: string | null = null,
): Promise<Map<string, FactureLiee>> {
  const liens = await tx.$queryRaw<
    { Mouvement: string; PK_UUID: string; IDFacture: string; Statut: number }[]
  >`
    SELECT c."PK_UUID" AS "Mouvement", f."PK_UUID", f."IDFacture", f."Statut"
    FROM "Caisse" c
    LEFT JOIN "Reglements" r ON r."PK_UUID" = c."ReglementUUID"
    JOIN "Factures" f ON f."PK_UUID" = COALESCE(r."FactureUUID", c."ReglementUUID")
    WHERE ${id}::text IS NULL OR c."PK_UUID" = ${id}`;
  return new Map(
    liens.map((l) => [
      l.Mouvement,
      {
        PK_UUID: l.PK_UUID,
        IDFacture: l.Statut >= STATUT_EMISE ? l.IDFacture : '',
      },
    ]),
  );
}

/** Verrouille le mouvement : ni vérification ni autre correction en même temps. */
async function verrouiller(
  tx: Prisma.TransactionClient,
  id: string,
): Promise<Ligne> {
  await tx.$queryRaw`SELECT 1 FROM "Caisse" WHERE "PK_UUID" = ${id} FOR UPDATE`;
  const ligne = await tx.caisse.findUnique({ where: { PK_UUID: id } });

  if (!ligne) {
    throw new NotFoundException('Mouvement introuvable');
  }

  if (estFige(ligne)) {
    throw new ConflictException(
      'Ce mouvement est vérifié : il ne se modifie plus, mais il peut être inversé',
    );
  }

  return ligne;
}

function exigerSaisieManuelle(ligne: Ligne): void {
  if (ligne.ReglementUUID) {
    throw new ConflictException(
      "Ce mouvement vient d'une facture ou d'un don : le corriger depuis sa fiche",
    );
  }
}

/** Enregistre et garde les anciennes valeurs ; rien n'est tracé si rien ne change. */
async function enregistrer(
  tx: Prisma.TransactionClient,
  ligne: Ligne,
  data: Prisma.CaisseUpdateInput,
  par: string,
): Promise<Ligne> {
  const apres = await tx.caisse.update({
    where: { PK_UUID: ligne.PK_UUID },
    data,
  });
  const Avant = valeurs(ligne);
  const Apres = valeurs(apres);

  if (JSON.stringify(Avant) !== JSON.stringify(Apres)) {
    await tracer(tx, ligne.PK_UUID, { Par: par, Motif: '', Avant, Apres });
  }

  return apres;
}

async function tracer(
  tx: Prisma.TransactionClient,
  id: string,
  XObjet: Omit<CorrectionCaisse, 'PK_UUID' | 'Date'>,
): Promise<void> {
  const d = new Date();
  await tx.xData.create({
    data: {
      PK_UUID: nouvelUuid(),
      ...TRACE,
      XAlpha: id,
      XDate: lireDate(aujourdhui()),
      XHeure: d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds(),
      XObjet: XObjet as unknown as Prisma.InputJsonObject,
    },
  });
}

/** HT = TTC - TVA, au centime. */
function preparer(dto: MouvementDto) {
  const DateEmission = convertir(dto.DateEmission);

  if (dto.DateEmission > aujourdhui()) {
    throw new BadRequestException('La date ne peut pas être dans le futur');
  }

  const HT = enCentimes(dto.MontantTTC) - enCentimes(dto.MontantTVA);

  if (HT < 0) {
    throw new BadRequestException('La TVA dépasse le montant TTC');
  }

  return {
    Recette: dto.Recette,
    DateEmission,
    Description: dto.Description,
    MontantHT: HT / 100,
    MontantTVA: dto.MontantTVA,
    MontantTTC: dto.MontantTTC,
    TypePaiement: dto.TypePaiement,
    NumeroCheque: dto.TypePaiement === 'Chèque' ? dto.NumeroCheque : '',
    CodeImputation: dto.CodeImputation,
    PieceNumero: dto.PieceNumero,
    CotisationSociale: dto.CotisationSociale,
  };
}

function convertir(texte?: string): Date | undefined {
  if (!texte) {
    return undefined;
  }

  const date = lireDate(texte);

  if (!date) {
    throw new BadRequestException("La date n'existe pas");
  }

  return date;
}

const valeurs = (l: Ligne): Valeurs => ({
  Recette: l.Recette,
  DateEmission: l.DateEmission && ecrireDate(l.DateEmission),
  Description: l.Description,
  MontantHT: l.MontantHT.toNumber(),
  MontantTVA: l.MontantTVA.toNumber(),
  MontantTTC: l.MontantTTC.toNumber(),
  TypePaiement: l.TypePaiement,
  NumeroCheque: l.NumeroCheque,
  CodeImputation: l.CodeImputation,
  PieceNumero: l.PieceNumero,
  CotisationSociale: l.CotisationSociale,
});

const publier = (
  l: Ligne,
  facture?: FactureLiee,
  annule = false,
): Mouvement => ({
  PK_UUID: l.PK_UUID,
  ...valeurs(l),
  Verifie: estFige(l),
  DateVerification: l.DateCloture && ecrireDate(l.DateCloture),
  Annulation: l.AnnuleUUID ? 'inverse' : annule ? 'annule' : null,
  Lie: l.ReglementUUID !== null,
  Facture: facture ?? null,
});
