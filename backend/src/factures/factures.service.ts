import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import {
  aujourdhui,
  ecrireDate,
  lireDate,
  nomComplet,
} from '../membres/membres.regles';
import { ParametresService } from '../parametres/parametres.service';
import type { MotifTVA } from '../parametres/tva.regles';
import { tvaApplicable, tvaIncomplete } from '../parametres/tva.regles';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import {
  CalculerFactureDto,
  CreerFactureDto,
  LigneFactureDto,
  ListerFacturesDto,
  ModifierFactureDto,
} from './dto/factures.dto';
import {
  calculer,
  enCentimes,
  MONTANT_MAX,
  pourcentage,
  STATUT_EMISE,
  totalLignes,
  Totaux,
  TYPE_ACOMPTE,
  TYPE_AVOIR,
  TYPES_FACTURE,
} from './factures.regles';
import {
  CHAMPS_DEDUITE,
  deduitCentimes,
  resteCentimes,
  STATUT_ANNULEE,
  STATUT_PARTIEL,
  ttcCentimes,
} from './reglements.regles';
import type { Encaissements } from './reglements.service';
import { ReglementsService } from './reglements.service';

export const CHAMPS_CLIENT = {
  PK_UUID: true,
  Nom: true,
  Prenom: true,
  Entreprise: true,
} satisfies Prisma.MembresSelect;

/** Client d'une facture ou d'un devis, avec ce qui lui manque pour l'émission. */
export const CHAMPS_FICHE_CLIENT = {
  ...CHAMPS_CLIENT,
  SIREN: true,
  allAdresses: {
    where: { DefautFacturation: true },
    select: {
      Adresse1: true,
      Adresse2: true,
      CP: true,
      Ville: true,
      Pays: true,
    },
    take: 1,
  },
  allContacts: {
    where: { Nature: { startsWith: 'Mail' } },
    select: { Coordonnee: true },
    orderBy: [{ Principal: 'desc' }, { PK_UUID: 'asc' }],
    take: 1,
  },
} satisfies Prisma.MembresSelect;

type ClientLu = Prisma.MembresGetPayload<{
  select: typeof CHAMPS_FICHE_CLIENT;
}>;

const CHAMPS_LISTE = {
  PK_UUID: true,
  MembreUUID: true,
  IDFacture: true,
  DateEmission: true,
  Statut: true,
  Type: true,
  TotalHT: true,
  TotalTVA: true,
  RemiseCalculee: true,
  Acompte: true,
  allReglements: { select: { Montant: true } },
  allAcomptesDeduits: { select: CHAMPS_DEDUITE },
  oneOrigine: {
    select: {
      PK_UUID: true,
      IDFacture: true,
      Acompte: true,
      allReglements: { select: { Montant: true } },
    },
  },
  oneRegroupement: { select: CHAMPS_CLIENT },
} satisfies Prisma.FacturesSelect;

export const CHAMPS_LIGNE = {
  PK_UUID: true,
  CodeActivite: true,
  Description: true,
  Quantite: true,
  MontantHT: true,
  TauxTVA: true,
  MotifTVA: true,
} satisfies Prisma.LignesFactureSelect & Prisma.LignesDevisSelect;

type LigneListe = Prisma.FacturesGetPayload<{ select: typeof CHAMPS_LISTE }>;

/** Montants en euros. */
export interface FactureListe {
  PK_UUID: string;
  MembreUUID: string | null;
  IDFacture: string;
  /** Vide si le client a été supprimé : seul le PDF porte alors son nom. */
  NomClient: string;
  /** Jour de création du brouillon ; jour de l'émission ensuite. Format AAAA-MM-JJ. */
  DateEmission: string | null;
  Statut: number;
  Type: number;
  /** Après remise. */
  HT: number;
  TVA: number;
  TTC: number;
  /** Reste à payer, acompte et règlements déduits ; avoir : reste à rembourser. */
  Reste: number;
}

/** Objet simple, de même contenu que le DTO. */
export type Champs<T> = { [K in keyof T]: T[K] };

/** Totaux en euros. */
export type TotauxEuros = Totaux;

export interface TVAARevoir {
  /** Codes des activités. */
  Activites: string[];
  /** Nombre de brouillons de factures. */
  Brouillons: number;
  /** Nombre de brouillons de devis. */
  Devis: number;
}

export interface ClientFiche {
  /** Adresse de facturation ; null si elle manque. */
  Adresse: ClientLu['allAdresses'][number] | null;
  Email: string | null;
  SIREN: string;
}

export interface LigneFiche {
  PK_UUID: string;
  CodeActivite: string;
  Description: string;
  Quantite: number;
  MontantHT: number;
  TauxTVA: number;
  MotifTVA: string;
}

/** Facture d'acompte (386) déduite, ou déductible, dans une facture finale ; montants en euros. */
export interface AcompteDeduit {
  PK_UUID: string;
  IDFacture: string;
  /** Format AAAA-MM-JJ. */
  DateEmission: string | null;
  TTC: number;
  TVA: number;
  /** Reste à payer sur la facture d'acompte elle-même : la déduire ne l'efface pas. */
  Reste: number;
  /** Déjà déduite dans ce brouillon. */
  Choisie: boolean;
}

export interface FicheFacture extends FactureListe, Encaissements {
  Acompte: number;
  /** Facture finale : factures d'acompte déduites (leur TTC s'ajoute au « déjà payé »). */
  AcomptesDeduits: AcompteDeduit[];
  /** Total TTC déduit, en euros. */
  Deduit: number;
  /** Facture d'acompte : facture finale qui la déduit (brouillon : IDFacture « Brouillon… »). */
  DeduiteDans: { PK_UUID: string; IDFacture: string; Statut: number } | null;
  /** Reçu en cours ; 0 s'il n'y en a pas. */
  QuittanceNumero: number;
  /** Avoir : facture qu'il annule. */
  Origine: { PK_UUID: string; IDFacture: string } | null;
  /** Facture annulée : son avoir. */
  Avoir: { PK_UUID: string; IDFacture: string } | null;
  Remise: number;
  RemiseCalculee: number;
  Remarque: string;
  CodeService: string;
  NumeroEngagement: string;
  Client: ClientFiche;
  Lignes: LigneFiche[];
  Totaux: TotauxEuros;
}

/** Lecture des factures et saisie des brouillons ; l'émission est dans EmissionService. */
@Injectable()
export class FacturesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
    private readonly reglements: ReglementsService,
  ) {}

  async lister(dto: ListerFacturesDto): Promise<FactureListe[]> {
    const conditions: Prisma.FacturesWhereInput[] = [];

    if (dto.filtre === 'brouillons') {
      conditions.push({ Statut: { lt: STATUT_EMISE } });
    } else if (dto.filtre === 'impayees') {
      conditions.push({
        Statut: { in: [STATUT_EMISE, STATUT_PARTIEL] },
        Type: { not: TYPE_AVOIR },
      });
    } else if (dto.filtre === 'avoirs') {
      conditions.push({ Type: TYPE_AVOIR });
    }

    if (dto.membre) {
      const membre = await this.prisma.membres.findFirst({
        where: { PK_UUID: dto.membre, DateSuppression: null },
        select: { Regroupement: true },
      });

      if (!membre) {
        throw new NotFoundException('Membre introuvable');
      }

      conditions.push({ MembreUUID: membre.Regroupement ?? dto.membre });
    }

    if (dto.recherche) {
      const contient = { contains: dto.recherche };
      conditions.push({
        OR: [
          { IDFacture: contient },
          {
            oneRegroupement: {
              OR: [
                { Nom: contient },
                { Prenom: contient },
                { Entreprise: contient },
              ],
            },
          },
        ],
      });
    }

    const lignes = await this.prisma.factures.findMany({
      where: { AND: conditions },
      select: CHAMPS_LISTE,
      orderBy: [
        { DateEmission: { sort: 'desc', nulls: 'first' } },
        { IDFacture: 'desc' },
        { PK_UUID: 'asc' },
      ],
    });
    return lignes.map(publierListe);
  }

  async lire(id: string): Promise<FicheFacture> {
    const facture = await this.prisma.factures.findUnique({
      where: { PK_UUID: id },
      select: {
        ...CHAMPS_LISTE,
        Remise: true,
        Remarque: true,
        CodeService: true,
        NumeroEngagement: true,
        QuittanceNumero: true,
        oneAvoir: { select: { PK_UUID: true, IDFacture: true } },
        oneRegroupement: { select: CHAMPS_FICHE_CLIENT },
        allLignesFactures: {
          select: CHAMPS_LIGNE,
          orderBy: [{ Ordre: 'asc' }, { PK_UUID: 'asc' }],
        },
        allAcomptesDeduits: {
          select: CHAMPS_ACOMPTE,
          orderBy: [{ DateEmission: 'asc' }, { IDFacture: 'asc' }],
        },
        oneFinale: {
          select: { PK_UUID: true, IDFacture: true, Statut: true },
        },
      },
    });

    if (!facture) {
      throw new NotFoundException('Facture introuvable');
    }

    const Lignes = facture.allLignesFactures.map(publierLigne);
    const RemiseCalculee = facture.RemiseCalculee.toNumber();

    return {
      ...publierListe(facture),
      Remise: facture.Remise.toNumber(),
      RemiseCalculee,
      Remarque: facture.Remarque ?? '',
      CodeService: facture.CodeService,
      NumeroEngagement: facture.NumeroEngagement,
      Acompte: facture.Acompte.toNumber(),
      AcomptesDeduits: facture.allAcomptesDeduits.map((a) =>
        publierAcompte(a, true),
      ),
      Deduit: deduitCentimes(facture.allAcomptesDeduits).TTC / 100,
      DeduiteDans: facture.oneFinale,
      QuittanceNumero: facture.QuittanceNumero,
      Origine: facture.oneOrigine && {
        PK_UUID: facture.oneOrigine.PK_UUID,
        IDFacture: facture.oneOrigine.IDFacture,
      },
      Avoir: facture.oneAvoir,
      ...(await this.reglements.lister(id)),
      Client: publierClient(facture.oneRegroupement),
      Lignes,
      Totaux: enEuros(
        calculer(Lignes.map(pourCalcul), enCentimes(RemiseCalculee)),
      ),
    };
  }

  /** Activités et brouillons à 0 % sans motif, après un changement de régime : à revoir un par un. */
  async tvaARevoir(): Promise<TVAARevoir> {
    const reglages = await this.parametres.lireFacturation();
    const zero = { TauxTVA: 0 };
    const incomplete = ({ MotifTVA }: { MotifTVA: string }) =>
      tvaIncomplete(tvaApplicable(reglages, { TauxTVA: 0, MotifTVA }));
    const [activites, lignes, lignesDevis] = await Promise.all([
      this.prisma.activites.findMany({
        where: zero,
        select: { Code: true, MotifTVA: true },
        orderBy: { Code: 'asc' },
      }),
      this.prisma.lignesFacture.findMany({
        where: { ...zero, oneFacture: { Statut: { lt: STATUT_EMISE } } },
        select: { FactureUUID: true, MotifTVA: true },
      }),
      this.prisma.lignesDevis.findMany({
        where: { ...zero, oneDevis: { Statut: { lt: STATUT_EMISE } } },
        select: { DevisUUID: true, MotifTVA: true },
      }),
    ]);
    return {
      Activites: activites.filter(incomplete).map((a) => a.Code),
      Brouillons: new Set(lignes.filter(incomplete).map((l) => l.FactureUUID))
        .size,
      Devis: new Set(lignesDevis.filter(incomplete).map((l) => l.DevisUUID))
        .size,
    };
  }

  /** Totaux d'une saisie en cours, sans rien enregistrer. */
  async totaux(dto: CalculerFactureDto): Promise<TotauxEuros> {
    return enEuros((await this.preparer(dto)).totaux);
  }

  /** Brouillon au nom du « Facturation à » du membre choisi, comme dans 4D. */
  async creer(dto: CreerFactureDto): Promise<FicheFacture> {
    const prepare = await this.preparer(dto);
    return this.lire(
      await this.prisma.$transaction((tx) => this.inserer(tx, dto, prepare)),
    );
  }

  /** Enregistre un brouillon préparé par `preparer` ; renvoie son identifiant. */
  async inserer(
    tx: Prisma.TransactionClient,
    dto: Champs<CreerFactureDto>,
    prepare: Awaited<ReturnType<FacturesService['preparer']>>,
    DevisUUID?: string,
  ): Promise<string> {
    const PK_UUID = nouvelUuid();
    const client = await verrouillerPayeur(tx, dto.MembreUUID);
    await tx.factures.create({
      data: {
        PK_UUID,
        MembreUUID: client.PK_UUID,
        DevisUUID,
        IDFacture: `Brouillon - ${nomComplet(client)}`.slice(0, 255),
        Statut: 0,
        Type: dto.Type,
        DateEmission: lireDate(aujourdhui()),
        Remarque: dto.Remarque,
        CodeService: dto.CodeService ?? '',
        NumeroEngagement: dto.NumeroEngagement ?? '',
        ...prepare.champs,
      },
    });
    await this.ecrireLignes(tx, PK_UUID, prepare.lignes);
    return PK_UUID;
  }

  /** Brouillon reprenant une facture annulée, pour la refaire corrigée (Facture_creationSuiteAnnulation). */
  async refaire(id: string): Promise<FicheFacture> {
    const f = await this.lire(id);

    if (f.Statut !== STATUT_ANNULEE) {
      throw new ConflictException(
        'Seule une facture annulée peut être refaite',
      );
    }

    if (!f.MembreUUID) {
      throw new ConflictException("Cette facture n'a pas de client");
    }

    const fiche = await this.creer({
      MembreUUID: f.MembreUUID,
      Type: f.Type as (typeof TYPES_FACTURE)[number],
      Lignes: f.Lignes.map((l) => ({
        CodeActivite: l.CodeActivite,
        Description: l.Description,
        Quantite: l.Quantite,
        MontantHT: l.MontantHT,
        TauxTVA: l.TauxTVA,
        MotifTVA: l.MotifTVA as MotifTVA,
      })),
      Remise: f.Remise,
      RemiseCalculee: f.RemiseCalculee,
      Remarque: f.Remarque,
      CodeService: f.CodeService,
      NumeroEngagement: f.NumeroEngagement,
    });

    if (!f.AcomptesDeduits.length) {
      return fiche;
    }

    // Les factures d'acompte de la facture annulée passent au nouveau brouillon, sauf celles annulées depuis
    // ou déjà reprises ailleurs (seules celles encore reliées à la facture annulée sont retrouvées)
    const reprises = await this.prisma.factures.findMany({
      where: { DeduiteDansUUID: id, Statut: { not: STATUT_ANNULEE } },
      select: { PK_UUID: true },
    });
    return this.deduire(
      fiche.PK_UUID,
      reprises.map((r) => r.PK_UUID),
    );
  }

  /**
   * Factures d'acompte déductibles dans un brouillon de facture : émises, non annulées, du même client,
   * et pas déjà déduites dans une autre facture qui vaut (une facture annulée libère les siennes).
   */
  async deductibles(id: string): Promise<AcompteDeduit[]> {
    const brouillon = await this.prisma.factures.findUnique({
      where: { PK_UUID: id },
      select: { Statut: true, MembreUUID: true },
    });

    if (!brouillon) {
      throw new NotFoundException('Facture introuvable');
    }

    if (brouillon.Statut >= STATUT_EMISE || !brouillon.MembreUUID) {
      return [];
    }

    const lignes = await this.prisma.factures.findMany({
      where: conditionDeductible(id, brouillon.MembreUUID),
      select: { ...CHAMPS_ACOMPTE, DeduiteDansUUID: true },
      orderBy: [{ DateEmission: 'asc' }, { IDFacture: 'asc' }],
    });
    return lignes.map((a) => publierAcompte(a, a.DeduiteDansUUID === id));
  }

  /** Remplace les factures d'acompte déduites dans un brouillon (liste vide : aucune). */
  async deduire(id: string, factures: string[]): Promise<FicheFacture> {
    const choisies = [...new Set(factures)].sort();

    await this.prisma.$transaction(async (tx) => {
      await this.exigerBrouillon(tx, id);
      const { Type, MembreUUID } = await tx.factures.findUniqueOrThrow({
        where: { PK_UUID: id },
        select: { Type: true, MembreUUID: true },
      });

      if (choisies.length && Type === TYPE_ACOMPTE) {
        throw new ConflictException(
          "Une facture d'acompte ne peut pas en déduire d'autres",
        );
      }

      if (choisies.length) {
        // Verrou avant la lecture : une annulation simultanée attend, puis la facture est relue
        await tx.$queryRaw`
          SELECT 1 FROM "Factures" WHERE "PK_UUID" IN (${Prisma.join(choisies)})
          ORDER BY "PK_UUID" FOR UPDATE`;
        const possibles = await tx.factures.count({
          where: {
            PK_UUID: { in: choisies },
            ...conditionDeductible(id, MembreUUID ?? ''),
          },
        });

        if (possibles !== choisies.length) {
          throw new ConflictException(
            "Une des factures d'acompte choisies n'est plus déductible (annulée, déduite ailleurs ou d'un autre client) : rouvrir la liste",
          );
        }
      }

      await tx.factures.updateMany({
        where: { DeduiteDansUUID: id, PK_UUID: { notIn: choisies } },
        data: { DeduiteDansUUID: null },
      });
      await tx.factures.updateMany({
        where: { PK_UUID: { in: choisies } },
        data: { DeduiteDansUUID: id },
      });
    });
    return this.lire(id);
  }

  /** Remplace le type, les lignes, la remise et la remarque d'un brouillon. */
  async modifier(id: string, dto: ModifierFactureDto): Promise<FicheFacture> {
    const prepare = await this.preparer(dto);

    await this.prisma.$transaction(async (tx) => {
      await this.exigerBrouillon(tx, id);

      if (
        dto.Type === TYPE_ACOMPTE &&
        (await tx.factures.count({ where: { DeduiteDansUUID: id } }))
      ) {
        throw new ConflictException(
          "Cette facture déduit des factures d'acompte : les retirer avant d'en faire une facture d'acompte",
        );
      }

      await tx.factures.update({
        where: { PK_UUID: id },
        data: {
          Type: dto.Type,
          Remarque: dto.Remarque,
          CodeService: dto.CodeService,
          NumeroEngagement: dto.NumeroEngagement,
          ...prepare.champs,
        },
      });
      await tx.lignesFacture.deleteMany({ where: { FactureUUID: id } });
      await this.ecrireLignes(tx, id, prepare.lignes);
    });
    return this.lire(id);
  }

  /** Seul un brouillon sans argent encaissé se supprime ; une facture émise s'annule par un avoir. */
  async supprimer(id: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const { Acompte } = await this.exigerBrouillon(tx, id);
      const reglements = await tx.reglements.count({
        where: { FactureUUID: id },
      });
      // Un acompte est un mouvement de caisse relié à la facture elle-même
      const mouvements = await tx.caisse.count({
        where: { ReglementUUID: id },
      });

      if (reglements > 0 || mouvements > 0 || !Acompte.isZero()) {
        throw new ConflictException(
          'Suppression impossible : un acompte ou un règlement est enregistré pour cette facture',
        );
      }

      // Les factures d'acompte déduites redeviennent libres
      await tx.factures.updateMany({
        where: { DeduiteDansUUID: id },
        data: { DeduiteDansUUID: null },
      });
      await tx.lignesFacture.deleteMany({ where: { FactureUUID: id } });
      await tx.factures.delete({ where: { PK_UUID: id } });
    });
  }

  /** Verrouille la facture : une émission simultanée attend, et inversement. */
  private async exigerBrouillon(tx: Prisma.TransactionClient, id: string) {
    await tx.$queryRaw`SELECT 1 FROM "Factures" WHERE "PK_UUID" = ${id} FOR UPDATE`;
    const facture = await tx.factures.findUnique({
      where: { PK_UUID: id },
      select: { Statut: true, Acompte: true },
    });

    if (!facture) {
      throw new NotFoundException('Facture introuvable');
    }

    if (facture.Statut >= STATUT_EMISE) {
      throw new ConflictException(
        'Cette facture est émise : elle ne peut plus être modifiée ni supprimée',
      );
    }

    return facture;
  }

  private async ecrireLignes(
    tx: Prisma.TransactionClient,
    FactureUUID: string,
    lignes: Champs<LigneFactureDto>[],
  ): Promise<void> {
    await tx.lignesFacture.createMany({
      data: lignes.map((l, i) => ({
        PK_UUID: nouvelUuid(),
        FactureUUID,
        ...l,
        Ordre: i + 1,
      })),
    });
  }

  /** Lignes et totaux à enregistrer. TVA selon le régime actuel de l'association (WIndependantSetTVA). */
  async preparer(dto: Champs<CalculerFactureDto>) {
    const reglages = await this.parametres.lireFacturation();
    const lignes = dto.Lignes.map((l) => ({
      CodeActivite: l.CodeActivite,
      Description: l.Description,
      Quantite: l.Quantite,
      MontantHT: l.MontantHT,
      ...tvaApplicable(reglages, {
        TauxTVA: l.TauxTVA,
        MotifTVA: l.MotifTVA ?? '',
      }),
    }));
    const calcul = lignes.map(pourCalcul);
    const total = totalLignes(calcul);
    const remise =
      dto.Remise > 0
        ? pourcentage(total, dto.Remise)
        : enCentimes(dto.RemiseCalculee);

    if (remise > total) {
      throw new BadRequestException('La remise dépasse le total HT des lignes');
    }

    const totaux = calculer(calcul, remise);

    if (Math.max(totaux.Lignes, totaux.TTC) > MONTANT_MAX) {
      throw new BadRequestException('Le total est trop grand');
    }

    return {
      lignes,
      totaux,
      champs: {
        Remise: dto.Remise,
        RemiseCalculee: remise / 100,
        TotalHT: totaux.Lignes / 100,
        TotalTVA: totaux.TVA / 100,
      },
    };
  }
}

/**
 * « Facturation à » du membre choisi. Sa ligne reste verrouillée jusqu'à la fin de la transaction :
 * il ne peut pas être supprimé pendant la création de sa facture ou de son devis.
 */
export async function verrouillerPayeur(
  tx: Prisma.TransactionClient,
  id: string,
) {
  const choisi = await tx.membres.findFirst({
    where: { PK_UUID: id, DateSuppression: null },
    select: { Regroupement: true },
  });
  const [client] = await tx.$queryRaw<
    { PK_UUID: string; Nom: string; Prenom: string; Entreprise: string }[]
  >`SELECT "PK_UUID", "Nom", "Prenom", "Entreprise" FROM "Membres"
    WHERE "PK_UUID" = ${choisi?.Regroupement ?? id} AND "DateSuppression" IS NULL FOR SHARE`;

  if (!choisi || !client) {
    throw new BadRequestException('Membre introuvable');
  }

  return client;
}

export function publierClient(client: ClientLu | null): ClientFiche {
  return {
    Adresse: client?.allAdresses[0] ?? null,
    Email: client?.allContacts[0]?.Coordonnee ?? null,
    SIREN: client?.SIREN ?? '',
  };
}

export function publierLigne(
  l: Prisma.LignesFactureGetPayload<{ select: typeof CHAMPS_LIGNE }>,
): LigneFiche {
  return {
    ...l,
    MontantHT: l.MontantHT.toNumber(),
    TauxTVA: l.TauxTVA.toNumber(),
  };
}

export function pourCalcul(l: {
  Quantite: number;
  MontantHT: number;
  TauxTVA: number;
}) {
  return {
    Quantite: l.Quantite,
    PrixUnitaire: enCentimes(l.MontantHT),
    TauxTVA: l.TauxTVA,
  };
}

export function enEuros(t: Totaux): TotauxEuros {
  return {
    Lignes: t.Lignes / 100,
    Remise: t.Remise / 100,
    HT: t.HT / 100,
    TVA: t.TVA / 100,
    TTC: t.TTC / 100,
    Groupes: t.Groupes.map((g) => ({
      TauxTVA: g.TauxTVA,
      Brut: g.Brut / 100,
      Remise: g.Remise / 100,
      Base: g.Base / 100,
      TVA: g.TVA / 100,
    })),
  };
}

/** Montants enregistrés, jamais recalculés : ceux d'une facture émise sont figés. */
/** Champs d'une facture d'acompte déduite ou déductible. */
const CHAMPS_ACOMPTE = {
  PK_UUID: true,
  IDFacture: true,
  DateEmission: true,
  Statut: true,
  Type: true,
  Acompte: true,
  allReglements: { select: { Montant: true } },
  allAcomptesDeduits: { select: CHAMPS_DEDUITE },
  ...CHAMPS_DEDUITE,
} satisfies Prisma.FacturesSelect;

/** Facture d'acompte émise, non annulée, du client, libre (ou reliée à ce brouillon, ou à une facture annulée). */
function conditionDeductible(
  id: string,
  MembreUUID: string,
): Prisma.FacturesWhereInput {
  return {
    Type: TYPE_ACOMPTE,
    Statut: { gte: STATUT_EMISE, not: STATUT_ANNULEE },
    MembreUUID,
    OR: [
      { DeduiteDansUUID: null },
      { DeduiteDansUUID: id },
      { oneFinale: { Statut: STATUT_ANNULEE } },
    ],
  };
}

function publierAcompte(
  a: Prisma.FacturesGetPayload<{ select: typeof CHAMPS_ACOMPTE }>,
  Choisie: boolean,
): AcompteDeduit {
  return {
    PK_UUID: a.PK_UUID,
    IDFacture: a.IDFacture,
    DateEmission: a.DateEmission && ecrireDate(a.DateEmission),
    TTC: ttcCentimes(a) / 100,
    TVA: a.TotalTVA.toNumber(),
    Reste: resteCentimes({ ...a, oneOrigine: null }) / 100,
    Choisie,
  };
}

function publierListe(f: LigneListe): FactureListe {
  const ht = f.TotalHT.minus(f.RemiseCalculee);
  return {
    PK_UUID: f.PK_UUID,
    MembreUUID: f.MembreUUID,
    IDFacture: f.IDFacture,
    NomClient: f.oneRegroupement ? nomComplet(f.oneRegroupement) : '',
    DateEmission: f.DateEmission && ecrireDate(f.DateEmission),
    Statut: f.Statut,
    Type: f.Type,
    HT: ht.toNumber(),
    TVA: f.TotalTVA.toNumber(),
    TTC: ht.plus(f.TotalTVA).toNumber(),
    Reste: resteCentimes(f) / 100,
  };
}
