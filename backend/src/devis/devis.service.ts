import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  Champs,
  ClientFiche,
  FicheFacture,
  LigneFiche,
  TotauxEuros,
} from '../factures/factures.service';
import {
  CHAMPS_CLIENT,
  CHAMPS_FICHE_CLIENT,
  CHAMPS_LIGNE,
  enEuros,
  FacturesService,
  pourCalcul,
  publierClient,
  publierLigne,
  verrouillerPayeur,
} from '../factures/factures.service';
import { calculer, enCentimes } from '../factures/factures.regles';
import { Prisma } from '../generated/prisma/client';
import {
  aujourdhui,
  ecrireDate,
  lireDate,
  nomComplet,
} from '../membres/membres.regles';
import { ParametresService } from '../parametres/parametres.service';
import type { MotifTVA } from '../parametres/tva.regles';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import {
  STATUT_ACCEPTE,
  STATUT_EMIS,
  STATUT_REFUSE,
  validiteParDefaut,
} from './devis.regles';
import {
  CreerDevisDto,
  ListerDevisDto,
  ModifierDevisDto,
} from './dto/devis.dto';

const CHAMPS_LISTE = {
  PK_UUID: true,
  MembreUUID: true,
  IDDevis: true,
  DateEmission: true,
  ValidTo: true,
  Statut: true,
  TotalHT: true,
  TotalTVA: true,
  RemiseCalculee: true,
  oneRegroupement: { select: CHAMPS_CLIENT },
} satisfies Prisma.DevisSelect;

type DevisLu = Prisma.DevisGetPayload<{ select: typeof CHAMPS_LISTE }>;

/** Montants en euros, dates au format AAAA-MM-JJ. */
export interface DevisListe {
  PK_UUID: string;
  MembreUUID: string | null;
  /** Vide tant que le devis n'est pas émis. */
  IDDevis: string;
  /** Vide si le client a été supprimé : seul le PDF porte alors son nom. */
  NomClient: string;
  /** Jour de création du brouillon ; jour de l'émission ensuite. */
  DateEmission: string | null;
  ValidTo: string | null;
  /** Émis, sans réponse, et fin de validité dépassée. */
  Expire: boolean;
  Statut: number;
  /** Après remise. */
  HT: number;
  TVA: number;
  TTC: number;
}

export interface FicheDevis extends DevisListe {
  Remise: number;
  RemiseCalculee: number;
  Remarque: string;
  CodeService: string;
  NumeroEngagement: string;
  Client: ClientFiche;
  Lignes: LigneFiche[];
  Totaux: TotauxEuros;
  /** Devis accepté : la facture qui en vient, si elle n'a pas été supprimée. */
  Facture: { PK_UUID: string; IDFacture: string; Statut: number } | null;
}

/** Devis accepté, et brouillon de la facture créée. */
export interface DevisAccepte {
  Devis: FicheDevis;
  Facture: FicheFacture;
}

const STATUTS_FILTRES = {
  brouillons: { lt: STATUT_EMIS },
  attente: STATUT_EMIS,
  acceptes: STATUT_ACCEPTE,
  refuses: STATUT_REFUSE,
};

/** Saisie des devis, réponse du client et facture qui en découle ; l'émission est dans EmissionDevisService. */
@Injectable()
export class DevisService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly factures: FacturesService,
    private readonly parametres: ParametresService,
  ) {}

  async lister(dto: ListerDevisDto): Promise<DevisListe[]> {
    const conditions: Prisma.DevisWhereInput[] = [];

    if (dto.filtre && dto.filtre !== 'tous') {
      conditions.push({ Statut: STATUTS_FILTRES[dto.filtre] });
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
          { IDDevis: contient },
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

    const lus = await this.prisma.devis.findMany({
      where: { AND: conditions },
      select: CHAMPS_LISTE,
      orderBy: [
        { DateEmission: { sort: 'desc', nulls: 'first' } },
        { IDDevis: 'desc' },
        { PK_UUID: 'asc' },
      ],
    });
    return lus.map(publierListe);
  }

  async lire(id: string): Promise<FicheDevis> {
    const devis = await this.prisma.devis.findUnique({
      where: { PK_UUID: id },
      select: {
        ...CHAMPS_LISTE,
        Remise: true,
        Remarque: true,
        CodeService: true,
        NumeroEngagement: true,
        oneRegroupement: { select: CHAMPS_FICHE_CLIENT },
        allLignesDevis: {
          select: CHAMPS_LIGNE,
          orderBy: [{ Ordre: 'asc' }, { PK_UUID: 'asc' }],
        },
        allFactures: {
          select: { PK_UUID: true, IDFacture: true, Statut: true },
          take: 1,
        },
      },
    });

    if (!devis) {
      throw new NotFoundException('Devis introuvable');
    }

    const Lignes = devis.allLignesDevis.map(publierLigne);
    const RemiseCalculee = devis.RemiseCalculee.toNumber();
    return {
      ...publierListe(devis),
      Remise: devis.Remise.toNumber(),
      RemiseCalculee,
      Remarque: devis.Remarque ?? '',
      CodeService: devis.CodeService,
      NumeroEngagement: devis.NumeroEngagement,
      Client: publierClient(devis.oneRegroupement),
      Lignes,
      Totaux: enEuros(
        calculer(Lignes.map(pourCalcul), enCentimes(RemiseCalculee)),
      ),
      Facture: devis.allFactures[0] ?? null,
    };
  }

  /** Brouillon au nom du « Facturation à » du membre choisi, comme pour une facture. */
  async creer(dto: Champs<CreerDevisDto>): Promise<FicheDevis> {
    const ValidTo = exigerDate(dto.ValidTo);
    const prepare = await this.factures.preparer(dto);
    const PK_UUID = nouvelUuid();

    await this.prisma.$transaction(async (tx) => {
      const client = await verrouillerPayeur(tx, dto.MembreUUID);
      await tx.devis.create({
        data: {
          PK_UUID,
          MembreUUID: client.PK_UUID,
          Statut: 0,
          DateEmission: lireDate(aujourdhui()),
          ValidTo,
          Remarque: dto.Remarque,
          CodeService: dto.CodeService ?? '',
          NumeroEngagement: dto.NumeroEngagement ?? '',
          ...prepare.champs,
        },
      });
      await ecrireLignes(tx, PK_UUID, prepare.lignes);
    });
    return this.lire(PK_UUID);
  }

  /** Nouveau brouillon de même contenu, avec une nouvelle durée de validité (Devis_duplique). */
  async dupliquer(id: string): Promise<FicheDevis> {
    const d = await this.lire(id);

    if (!d.MembreUUID) {
      throw new ConflictException("Ce devis n'a pas de client");
    }

    const { DevisValiditeMois } = await this.parametres.lireOptions();

    return this.creer({
      MembreUUID: d.MembreUUID,
      ValidTo: validiteParDefaut(aujourdhui(), DevisValiditeMois),
      Remarque: d.Remarque,
      ...pourCopie(d),
    });
  }

  /** Remplace les lignes, la remise, la validité et la remarque d'un brouillon. */
  async modifier(id: string, dto: ModifierDevisDto): Promise<FicheDevis> {
    const ValidTo = exigerDate(dto.ValidTo);
    const prepare = await this.factures.preparer(dto);

    await this.prisma.$transaction(async (tx) => {
      await exigerBrouillon(tx, id);
      await tx.devis.update({
        where: { PK_UUID: id },
        data: {
          ValidTo,
          Remarque: dto.Remarque,
          CodeService: dto.CodeService,
          NumeroEngagement: dto.NumeroEngagement,
          ...prepare.champs,
        },
      });
      await tx.lignesDevis.deleteMany({ where: { DevisUUID: id } });
      await ecrireLignes(tx, id, prepare.lignes);
    });
    return this.lire(id);
  }

  /** Seul un brouillon se supprime. */
  async supprimer(id: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await exigerBrouillon(tx, id);
      await tx.lignesDevis.deleteMany({ where: { DevisUUID: id } });
      await tx.devis.delete({ where: { PK_UUID: id } });
    });
  }

  /**
   * Devis accepté par le client : brouillon de facture de même contenu (Facture_creationSelonDevis).
   * Permis de nouveau sur un devis accepté si ce brouillon a été supprimé.
   */
  async accepter(id: string): Promise<DevisAccepte> {
    const devis = await this.lire(id);
    const { MembreUUID } = devis;

    if (!MembreUUID || !devis.NomClient) {
      throw new ConflictException(
        'Le client a été supprimé : aucune facture ne peut être créée à partir de ce devis',
      );
    }

    const saisie = {
      // Facture au nom de son « Facturation à » actuel, comme dans 4D
      MembreUUID,
      Type: 380 as const,
      Remarque: `Conforme au devis ${devis.IDDevis}`,
      ...pourCopie(devis),
    };
    // Un devis émis ne change plus : lu avant la transaction, il reste exact
    const prepare = await this.factures.preparer(saisie);
    const idFacture = await this.prisma.$transaction(async (tx) => {
      const { Statut } = await verrouiller(tx, id);

      if (Statut !== STATUT_EMIS && Statut !== STATUT_ACCEPTE) {
        throw new ConflictException(
          Statut < STATUT_EMIS
            ? "Ce devis n'est pas encore émis"
            : 'Ce devis a été refusé',
        );
      }

      if ((await tx.factures.count({ where: { DevisUUID: id } })) > 0) {
        throw new ConflictException(
          'Une facture existe déjà pour ce devis : le rouvrir pour la voir',
        );
      }

      await tx.devis.update({
        where: { PK_UUID: id },
        data: { Statut: STATUT_ACCEPTE },
      });
      return this.factures.inserer(tx, saisie, prepare, id);
    });
    return {
      Devis: await this.lire(id),
      Facture: await this.factures.lire(idFacture),
    };
  }

  /** Sans retour en arrière, comme dans 4D : un devis refusé se duplique. */
  async refuser(id: string): Promise<FicheDevis> {
    await this.prisma.$transaction(async (tx) => {
      const { Statut } = await verrouiller(tx, id);

      if (Statut !== STATUT_EMIS) {
        throw new ConflictException(
          Statut < STATUT_EMIS
            ? "Ce devis n'est pas encore émis"
            : 'Le client a déjà répondu à ce devis',
        );
      }

      await tx.devis.update({
        where: { PK_UUID: id },
        data: { Statut: STATUT_REFUSE },
      });
    });
    return this.lire(id);
  }
}

/** Verrouille le client puis le devis, dans le même ordre que la suppression d'un membre. */
export async function verrouiller(tx: Prisma.TransactionClient, id: string) {
  const champs = {
    where: { PK_UUID: id },
    select: { MembreUUID: true, Statut: true },
  };
  const lu = await tx.devis.findUnique(champs);
  await tx.$queryRaw`SELECT 1 FROM "Membres" WHERE "PK_UUID" = ${lu?.MembreUUID} FOR SHARE`;
  await tx.$queryRaw`SELECT 1 FROM "Devis" WHERE "PK_UUID" = ${id} FOR UPDATE`;
  const devis = await tx.devis.findUnique(champs);

  if (!devis) {
    throw new NotFoundException('Devis introuvable');
  }

  return devis;
}

async function exigerBrouillon(tx: Prisma.TransactionClient, id: string) {
  if ((await verrouiller(tx, id)).Statut >= STATUT_EMIS) {
    throw new ConflictException(
      'Ce devis est émis : il ne peut plus être modifié ni supprimé',
    );
  }
}

function exigerDate(texte: string): Date {
  const date = lireDate(texte);

  if (!date) {
    throw new BadRequestException("La date de fin de validité n'existe pas");
  }

  return date;
}

async function ecrireLignes(
  tx: Prisma.TransactionClient,
  DevisUUID: string,
  lignes: Omit<LigneFiche, 'PK_UUID'>[],
): Promise<void> {
  await tx.lignesDevis.createMany({
    data: lignes.map((l, i) => ({
      PK_UUID: nouvelUuid(),
      DevisUUID,
      ...l,
      Ordre: i + 1,
    })),
  });
}

/** Lignes et remise, à reprendre dans un autre devis ou une facture. */
/** Contenu repris par une copie du devis et par la facture d'un devis accepté. */
function pourCopie({
  Lignes,
  Remise,
  RemiseCalculee,
  CodeService,
  NumeroEngagement,
}: FicheDevis) {
  return {
    CodeService,
    NumeroEngagement,
    Lignes: Lignes.map((l) => ({
      CodeActivite: l.CodeActivite,
      Description: l.Description,
      Quantite: l.Quantite,
      MontantHT: l.MontantHT,
      TauxTVA: l.TauxTVA,
      MotifTVA: l.MotifTVA as MotifTVA,
    })),
    Remise,
    RemiseCalculee,
  };
}

/** Montants enregistrés, jamais recalculés : ceux d'un devis émis sont figés. */
function publierListe(d: DevisLu): DevisListe {
  const ht = d.TotalHT.minus(d.RemiseCalculee);
  const ValidTo = d.ValidTo && ecrireDate(d.ValidTo);
  return {
    PK_UUID: d.PK_UUID,
    MembreUUID: d.MembreUUID,
    IDDevis: d.IDDevis,
    NomClient: d.oneRegroupement ? nomComplet(d.oneRegroupement) : '',
    DateEmission: d.DateEmission && ecrireDate(d.DateEmission),
    ValidTo,
    Expire:
      d.Statut === STATUT_EMIS && ValidTo !== null && ValidTo < aujourdhui(),
    Statut: d.Statut,
    HT: ht.toNumber(),
    TVA: d.TotalTVA.toNumber(),
    TTC: ht.plus(d.TotalTVA).toNumber(),
  };
}
