import {
  ForbiddenException,
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  estFige,
  exigerSansJustificatif,
  TABLE_CAISSE,
} from '../factures/caisse-facture';
import {
  enCentimes,
  STATUT_EMISE,
  TYPE_AVOIR,
} from '../factures/factures.regles';
import type {
  Correction,
  Valeurs as ValeursReglement,
} from '../factures/reglements.service';
import { TRACE_REGLEMENT } from '../factures/reglements.service';
import { Prisma } from '../generated/prisma/client';
import { aujourdhui, ecrireDate, lireDate } from '../membres/membres.regles';
import { ParametresService } from '../parametres/parametres.service';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import {
  ClasserMouvementDto,
  ListerCaisseDto,
  MouvementDto,
  PeriodeDto,
} from './dto/caisse.dto';
import { exigerExerciceOuvert } from '../cloture/verrou';

/** Fiches XData des corrections ; `XAlpha` = mouvement. */
const TRACE = { XNom: 'Correction caisse', XType: 'Caisse' };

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

export interface SoldeCaisse {
  /** Jour du solde de départ (AAAA-MM-JJ) : les mouvements de ce jour-là sont comptés. */
  DateDepart: string;
  SoldeDepart: number;
  Recettes: number;
  Depenses: number;
  Solde: number;
  /** Jour du calcul. */
  Au: string;
}

export interface FactureLiee {
  PK_UUID: string;
  /** Vide pour un brouillon (acompte). */
  IDFacture: string;
}

export interface DonLie {
  PK_UUID: string;
  ID_Don: string;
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
  Don: DonLie | null;
}

export interface MouvementListe extends Mouvement {
  NbJustificatifs: number;
}

/** Valeurs d'une correction ; HT et TVA ne sont pas gardés dans la trace d'un règlement. */
export interface ValeursCorrigees extends Omit<
  Valeurs,
  'MontantHT' | 'MontantTVA'
> {
  MontantHT: number | null;
  MontantTVA: number | null;
  /** Règlement d'une facture seulement. */
  Banque: string;
}

export interface CorrectionCaisse {
  PK_UUID: string;
  /** Jour de la correction, format AAAA-MM-JJ. */
  Date: string | null;
  /** Initiales de l'utilisateur. */
  Par: string;
  /** Raison d'un retrait ou d'une correction de règlement, ou justificatif supprimé. */
  Motif: string;
  Avant: ValeursCorrigees;
  /** Null si le mouvement ou le règlement a été retiré. */
  Apres: ValeursCorrigees | null;
}

/** Contenu d'une trace de caisse. */
interface Trace {
  Par: string;
  Motif: string;
  Avant: Valeurs;
  Apres: Valeurs | null;
}

@Injectable()
export class CaisseService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
  ) {}

  /**
   * Modifier, retirer ou inverser un mouvement (« corrections ») : réservé, quand l'option de Contrôle des sceaux
   * est activée, aux administrateurs et aux utilisateurs qui ont le droit « Corrections de la caisse ».
   */
  async exigerDroitCorrection(utilisateur: {
    Administrateur: boolean;
    Corrections: boolean;
  }): Promise<void> {
    if (utilisateur.Administrateur || utilisateur.Corrections) {
      return;
    }

    if ((await this.parametres.lireCorrections()).Restreindre) {
      throw new ForbiddenException(
        'Corrections de la caisse réservées aux utilisateurs qui en ont le droit : demandez-le à un administrateur (rubrique Utilisateurs)',
      );
    }
  }

  async lister(dto: ListerCaisseDto): Promise<MouvementListe[]> {
    const { du, au } = lirePeriode(dto);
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

    const [lignes, factures, dons, inverses, joints] = await Promise.all([
      this.prisma.caisse.findMany({
        where: { AND: conditions },
        orderBy: [
          { DateEmission: { sort: 'desc', nulls: 'last' } },
          { PK_UUID: 'asc' },
        ],
      }),
      facturesLiees(this.prisma),
      donsLies(this.prisma),
      this.prisma.caisse.findMany({
        where: { AnnuleUUID: { not: null } },
        select: { AnnuleUUID: true },
      }),
      this.prisma.documents.groupBy({
        by: ['RefUUID'],
        where: { RefTable: TABLE_CAISSE },
        _count: true,
      }),
    ]);
    const nombres = new Map(joints.map((j) => [j.RefUUID, j._count]));
    const annules = new Set(inverses.map((l) => l.AnnuleUUID));
    return lignes.map((l) => ({
      ...publier(l, factures.get(l.PK_UUID), dons.get(l.PK_UUID)),
      ...(annules.has(l.PK_UUID) && { Annulation: 'annule' as const }),
      NbJustificatifs: nombres.get(l.PK_UUID) ?? 0,
    }));
  }

  /**
   * Argent disponible aujourd'hui : solde de départ (Paramètres, Facturation) + recettes − dépenses datées
   * de ce jour-là à aujourd'hui, filtres de la liste ignorés. Null sans solde de départ.
   * Les mouvements inverses (montants négatifs) compensent ceux qu'ils annulent.
   */
  async solde(): Promise<SoldeCaisse | null> {
    const { SoldeDepart = 0, DateSoldeDepart } =
      await this.parametres.lireFacturation();
    const depuis = DateSoldeDepart ? lireDate(DateSoldeDepart) : null;

    if (!depuis) {
      return null;
    }

    const Au = aujourdhui();
    const sommes = await this.prisma.caisse.groupBy({
      by: ['Recette'],
      where: { DateEmission: { gte: depuis, lte: lireDate(Au)! } },
      _sum: { MontantTTC: true },
    });
    const total = (recette: boolean) =>
      sommes.find((g) => g.Recette === recette)?._sum.MontantTTC ??
      new Prisma.Decimal(0);
    const Recettes = total(true);
    const Depenses = total(false);
    return {
      DateDepart: DateSoldeDepart!,
      SoldeDepart,
      Recettes: Recettes.toNumber(),
      Depenses: Depenses.toNumber(),
      Solde: new Prisma.Decimal(SoldeDepart)
        .plus(Recettes)
        .minus(Depenses)
        .toNumber(),
      Au,
    };
  }

  /**
   * Mouvements corrigés en caisse et règlements corrigés dans leur facture.
   * Période : jours des corrections, et non des mouvements.
   */
  async corrections(dto: PeriodeDto): Promise<CorrectionCaisse[]> {
    const { du, au } = lirePeriode(dto);
    const traces = await this.prisma.xData.findMany({
      where: {
        OR: [TRACE, TRACE_REGLEMENT],
        ...((du || au) && { XDate: { gte: du, lte: au } }),
      },
      orderBy: [{ XDate: 'desc' }, { XHeure: 'desc' }, { PK_UUID: 'asc' }],
    });
    // `XAlpha` d'un règlement = facture ; jointure en base, sans limite de nombre
    const factures = new Map(
      (
        await this.prisma.$queryRaw<FactureCorrigee[]>`
          SELECT "PK_UUID", "IDFacture", "Statut", "Type" FROM "Factures"
          WHERE "PK_UUID" IN (
            SELECT "XAlpha" FROM "XData" WHERE "XNom" = ${TRACE_REGLEMENT.XNom})`
      ).map((f) => [f.PK_UUID, f]),
    );
    return traces.map((t) => {
      const commun = {
        PK_UUID: t.PK_UUID,
        Date: t.XDate && ecrireDate(t.XDate),
      };

      if (t.XNom === TRACE_REGLEMENT.XNom) {
        const { Par, Motif, Avant, Apres } = t.XObjet as unknown as Pick<
          Correction,
          'Par' | 'Motif' | 'Avant' | 'Apres'
        >;
        const facture = factures.get(t.XAlpha);
        return {
          ...commun,
          Par,
          Motif,
          Avant: depuisReglement(Avant, facture),
          Apres: Apres && depuisReglement(Apres, facture),
        };
      }

      const { Par, Motif, Avant, Apres } = t.XObjet as unknown as Trace;
      return {
        ...commun,
        Par,
        Motif,
        Avant: { ...Avant, Banque: '' },
        Apres: Apres && { ...Apres, Banque: '' },
      };
    });
  }

  async creer(dto: MouvementDto): Promise<Mouvement> {
    const data = preparer(dto);
    await this.exigerTVAPermise(dto);
    return publier(
      await this.prisma.$transaction(async (tx) => {
        await exigerExerciceOuvert(tx, [data.DateEmission], 'un mouvement');
        return tx.caisse.create({ data: { PK_UUID: nouvelUuid(), ...data } });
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
      await exigerExerciceOuvert(
        tx,
        [ligne.DateEmission, data.DateEmission],
        'un mouvement',
      );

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
      await exigerExerciceOuvert(tx, [ligne.DateEmission], 'un mouvement');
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

      return publier(apres, facture, (await donsLies(tx, id)).get(id));
    });
  }

  async retirer(id: string, motif: string, par: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const ligne = await verrouiller(tx, id);
      exigerSaisieManuelle(ligne);
      await exigerExerciceOuvert(tx, [ligne.DateEmission], 'un mouvement');
      await exigerSansJustificatif(tx, id);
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

/** Don de chaque mouvement qui en vient. */
async function donsLies(
  tx: Prisma.TransactionClient,
  id: string | null = null,
): Promise<Map<string, DonLie>> {
  const liens = await tx.$queryRaw<({ Mouvement: string } & DonLie)[]>`
    SELECT c."PK_UUID" AS "Mouvement", d."PK_UUID", d."ID_Don"
    FROM "Caisse" c JOIN "Donateurs" d ON d."PK_UUID" = c."ReglementUUID"
    WHERE ${id}::text IS NULL OR c."PK_UUID" = ${id}`;
  return new Map(liens.map(({ Mouvement, ...don }) => [Mouvement, don]));
}

/** Verrouille le mouvement : ni vérification ni autre correction en même temps. */
export async function verrouiller(
  tx: Prisma.TransactionClient,
  id: string,
  refus = 'Ce mouvement est vérifié : il ne se modifie plus, mais il peut être inversé',
): Promise<Ligne> {
  await tx.$queryRaw`SELECT 1 FROM "Caisse" WHERE "PK_UUID" = ${id} FOR UPDATE`;
  const ligne = await tx.caisse.findUnique({ where: { PK_UUID: id } });

  if (!ligne) {
    throw new NotFoundException('Mouvement introuvable');
  }

  if (estFige(ligne)) {
    throw new ConflictException(refus);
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
export async function enregistrer(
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

export async function tracer(
  tx: Prisma.TransactionClient,
  id: string,
  XObjet: Trace,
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

type FactureCorrigee = Pick<
  Prisma.FacturesGetPayload<object>,
  'PK_UUID' | 'IDFacture' | 'Statut' | 'Type'
>;

/** Règlement présenté comme son mouvement : un remboursement est une recette négative. */
function depuisReglement(
  { DateEmission, Montant, ...reste }: ValeursReglement,
  facture?: FactureCorrigee,
): ValeursCorrigees {
  const avoir = facture?.Type === TYPE_AVOIR;
  const origine = !facture
    ? 'facture supprimée'
    : facture.Statut < STATUT_EMISE
      ? 'facture non émise'
      : `${avoir ? 'avoir' : 'facture'} ${facture.IDFacture}`;
  return {
    Recette: true,
    DateEmission,
    Description: `${avoir ? 'Remboursement' : 'Règlement'}, ${origine}`,
    MontantHT: null,
    MontantTVA: null,
    MontantTTC: avoir ? -Montant : Montant,
    TypePaiement: reste.TypePaiement,
    NumeroCheque: reste.NumeroCheque,
    Banque: reste.Banque,
    CodeImputation: reste.CodeImputation,
    PieceNumero: '',
    CotisationSociale: reste.CotisationSociale,
  };
}

function lirePeriode(dto: PeriodeDto): { du?: Date; au?: Date } {
  const du = convertir(dto.du);
  const au = convertir(dto.au);

  if (du && au && au < du) {
    throw new BadRequestException('La fin de la période doit suivre son début');
  }

  return { du, au };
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

export const valeurs = (l: Ligne): Valeurs => ({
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

const publier = (l: Ligne, facture?: FactureLiee, don?: DonLie): Mouvement => ({
  PK_UUID: l.PK_UUID,
  ...valeurs(l),
  Verifie: estFige(l),
  DateVerification: l.DateCloture && ecrireDate(l.DateCloture),
  Annulation: l.AnnuleUUID ? 'inverse' : null,
  Lie: l.ReglementUUID !== null,
  Facture: facture ?? null,
  Don: don ?? null,
});
