import { CleSceauxService } from '../sceaux/cle-sceaux.service';
import { exigerSansDonCotisation } from './cotisation-verrou';
import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { FichiersService } from '../fichiers/fichiers.service';
import { Prisma } from '../generated/prisma/client';
import {
  aujourdhui,
  ecrireDate,
  lireDate,
  nomComplet,
} from '../membres/membres.regles';
import type { NomImage } from '../parametres/images-parametres.service';
import { ImagesParametresService } from '../parametres/images-parametres.service';
import type {
  Association,
  Facturation,
} from '../parametres/parametres.service';
import { ParametresService } from '../parametres/parametres.service';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import { actualiserCaisse } from './caisse-facture';
import { problemes } from './controles';
import {
  dejaPaye,
  DocumentFacture,
  echeance,
  mentions,
  nettoyerTexte,
  TITRES,
} from './document-facture';
import { AnnulerFactureDto, EmettreFactureDto } from './dto/factures.dto';
import { construirePdf, problemeImage } from './facture-pdf';
import {
  calculer,
  enCentimes,
  STATUT_EMISE,
  TYPE_ACOMPTE,
  TYPE_AVOIR,
} from './factures.regles';
import { construireXml } from './facturx-xml';
import { codePays } from './pays';
import {
  CHAMPS_DEDUITE,
  recuCentimes,
  STATUT_ANNULEE,
  statutSelonReglements,
  ttcCentimes,
} from './reglements.regles';
import { CHAMPS_SCELLES, sceller } from './sceau';

/** Numéro de la table Factures dans 4D (`Documents.RefTable`). */
export const TABLE_FACTURES = 16;

/** Dernier numéro de l'année : la forme AAAA-NNNNN ne va pas plus loin. */
const NUMERO_MAX = 99_999;

/** Client à imprimer sur une facture ou un devis. */
export const CHAMPS_CLIENT_DOCUMENT = {
  Nom: true,
  Prenom: true,
  Entreprise: true,
  SIREN: true,
  SIRET: true,
  NumTVA: true,
  EstUnProspect: true,
  DateSuppression: true,
  allAdresses: { where: { DefautFacturation: true }, take: 1 },
  allContacts: {
    where: { Nature: { startsWith: 'Mail' } },
    select: { Coordonnee: true },
    orderBy: [{ Principal: 'desc' }, { PK_UUID: 'asc' }],
    take: 1,
  },
} satisfies Prisma.MembresSelect;

export const CHAMPS_LIGNE_DOCUMENT = {
  CodeActivite: true,
  Description: true,
  Quantite: true,
  MontantHT: true,
  TauxTVA: true,
  MotifTVA: true,
} satisfies Prisma.LignesFactureSelect & Prisma.LignesDevisSelect;

const CHAMPS = {
  PK_UUID: true,
  MembreUUID: true,
  Statut: true,
  Type: true,
  IDFacture: true,
  RemiseCalculee: true,
  Acompte: true,
  Remarque: true,
  CodeService: true,
  NumeroEngagement: true,
  DateEmission: true,
  Remise: true,
  oneOrigine: {
    select: {
      IDFacture: true,
      DateEmission: true,
      Acompte: true,
      allReglements: { select: { Montant: true } },
    },
  },
  oneAvoir: { select: { IDFacture: true } },
  allReglements: { select: { Montant: true } },
  // Facture finale : factures d'acompte déduites ; facture d'acompte : facture qui la déduit
  allAcomptesDeduits: {
    select: {
      IDFacture: true,
      DateEmission: true,
      Statut: true,
      Type: true,
      MembreUUID: true,
      ...CHAMPS_DEDUITE,
    },
    orderBy: [{ DateEmission: 'asc' }, { IDFacture: 'asc' }],
  },
  oneFinale: { select: { IDFacture: true, Statut: true } },
  oneRegroupement: { select: CHAMPS_CLIENT_DOCUMENT },
  allLignesFactures: {
    select: CHAMPS_LIGNE_DOCUMENT,
    orderBy: [{ Ordre: 'asc' }, { PK_UUID: 'asc' }],
  },
} satisfies Prisma.FacturesSelect;

type FactureLue = Prisma.FacturesGetPayload<{ select: typeof CHAMPS }>;

/** Ce qui suffit à composer un document : une facture, ou un devis présenté comme elle. */
export type AComposer = Pick<
  FactureLue,
  | 'Type'
  | 'RemiseCalculee'
  | 'Acompte'
  | 'Remarque'
  | 'CodeService'
  | 'NumeroEngagement'
  | 'oneOrigine'
  | 'oneRegroupement'
  | 'allLignesFactures'
  | 'allAcomptesDeduits'
>;

export interface Reglages {
  association: Association;
  facturation: Facturation;
  Logo?: Buffer;
  ImageRib?: Buffer;
  /** Images enregistrées mais introuvables. */
  Problemes: string[];
}

export interface ControleFacture {
  /** Empêchent l'émission. */
  Problemes: string[];
  /** Le client n'a pas d'e-mail : émission possible seulement si l'utilisateur l'accepte. */
  SansEmail: boolean;
  /** À signaler, sans effet sur l'émission. */
  Avertissements: string[];
}

export type ControleAvoir = Omit<ControleFacture, 'Avertissements'> & {
  /** En euros. */
  ARembourser: number;
};

/** Émission des factures et des avoirs : contrôles, numéro, PDF Factur-X et sceau, en une seule opération. */
@Injectable()
export class EmissionService {
  private readonly journal = new Logger(EmissionService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
    private readonly images: ImagesParametresService,
    private readonly fichiers: FichiersService,
    private readonly cles: CleSceauxService,
  ) {}

  /** Ce qui empêcherait l'émission du brouillon aujourd'hui. */
  async controler(id: string): Promise<ControleFacture> {
    const facture = await this.lireBrouillon(this.prisma, id);
    const reglages = await this.lireReglages();
    const document = this.composer(facture, reglages, '', aujourdhui());
    return {
      Problemes: [
        ...reglages.Problemes,
        ...problemes(document),
        ...problemesAcomptes(facture),
      ],
      SansEmail: document.Client.Email === '',
      Avertissements: avertissements(facture, document),
    };
  }

  /** PDF enregistré d'une facture émise ; pour un brouillon, épreuve à vérifier. */
  async pdf(id: string): Promise<{ nom: string; contenu: Buffer }> {
    const facture = await this.lireFacture(this.prisma, id);

    if (facture.Statut < STATUT_EMISE) {
      const document = this.composer(
        facture,
        pourEpreuve(await this.lireReglages()),
        '',
        aujourdhui(),
      );
      return {
        nom: 'Brouillon de facture.pdf',
        contenu: await construirePdf(document),
      };
    }

    return {
      nom: `${TITRES[facture.Type] ?? 'Facture'} ${facture.IDFacture}.pdf`,
      contenu: await this.pdfEnregistre(id, TABLE_FACTURES),
    };
  }

  /**
   * Reprise de 4D : PDF d'une facture émise dans 4D sans PDF, redessiné d'après ses données (numéro et date de 4D,
   * adresse de facturation du jour, marque « Reconstitution »), dans la transaction de la reprise. Rien n'est enregistré ici.
   * Client supprimé dans 4D : nom tiré du numéro (« NOM Pr - AAAA-N »).
   */
  async reconstituer(
    tx: Prisma.TransactionClient,
    id: string,
    reglages: Reglages,
  ): Promise<Buffer> {
    const facture = await this.lireFacture(tx, id);
    const document = this.composer(
      facture,
      pourEpreuve(reglages),
      facture.IDFacture,
      facture.DateEmission ? ecrireDate(facture.DateEmission) : aujourdhui(),
    );

    if (!document.Client.Nom) {
      document.Client.Nom = nettoyerTexte(
        facture.IDFacture.replace(/\s+-\s+\d{4}-\d+$/, '').trim(),
      );
    }

    return construirePdf({ ...document, Reconstitution: true });
  }

  /** PDF définitif d'une facture ou d'un devis, tel que produit à l'émission. */
  async pdfEnregistre(id: string, table: number): Promise<Buffer> {
    const documents = await this.prisma.documents.findMany({
      where: { RefUUID: id, RefTable: table },
      select: { Nom: true, Doc: true },
      orderBy: { PK_UUID: 'asc' },
    });
    // Les anciens PDF « …_imp » de 4D ne sont pas fiables (Verifie_PDFEnregistre)
    const chemin = documents.find((d) => !/_imp$/i.test(d.Nom))?.Doc;

    if (!chemin) {
      throw new NotFoundException('Aucun PDF enregistré');
    }

    return this.fichiers.lire(chemin);
  }

  /** Sans retour en arrière. */
  async emettre(id: string, dto: EmettreFactureDto): Promise<void> {
    await this.toutOuRien(async (tx, publier) => {
      const facture = await this.verrouiller(tx, id);

      if (facture.Statut >= STATUT_EMISE) {
        throw new ConflictException('Cette facture est déjà émise');
      }

      const refus = problemesAcomptes(facture);

      if (refus.length) {
        throw new ConflictException(
          `Facture non émise. À corriger :\n${refus.join('\n')}`,
        );
      }

      await publier(facture, dto.SansEmail, dto.TTC);
    });
  }

  /** Ce que donnerait l'annulation d'une facture émise ; rien n'est enregistré. */
  async controlerAvoir(id: string): Promise<ControleAvoir> {
    const facture = await this.lireFacture(this.prisma, id);
    exigerAnnulable(facture);
    const reglages = await this.lireReglages();
    const document = this.composer(
      { ...facture, ...valeursAvoir(facture, ''), oneOrigine: facture },
      reglages,
      '',
      aujourdhui(),
    );
    return {
      Problemes: [...reglages.Problemes, ...problemes(document)],
      SansEmail: document.Client.Email === '',
      ARembourser: recuCentimes(facture) / 100,
    };
  }

  /**
   * Annule une facture émise par un avoir du même montant, émis aussitôt.
   * La facture et son PDF restent ; la somme déjà versée est à rembourser sur l'avoir.
   */
  async annuler(id: string, dto: AnnulerFactureDto): Promise<string> {
    const PK_UUID = nouvelUuid();

    await this.toutOuRien(async (tx, publier) => {
      const facture = await this.verrouiller(tx, id);
      exigerAnnulable(facture);
      await exigerSansDonCotisation(tx, id);

      if (recuCentimes(facture) !== enCentimes(dto.ARembourser)) {
        throw new ConflictException(
          "Les règlements ont changé depuis l'affichage : rouvrir la facture",
        );
      }

      await tx.factures.create({
        data: {
          PK_UUID,
          MembreUUID: facture.MembreUUID,
          FactureOrigineUUID: id,
          IDFacture: 'Brouillon - avoir',
          Remise: facture.Remise,
          RemiseCalculee: facture.RemiseCalculee,
          ...valeursAvoir(facture, dto.Motif),
        },
      });
      await tx.lignesFacture.createMany({
        data: facture.allLignesFactures.map((l, i) => ({
          ...l,
          PK_UUID: nouvelUuid(),
          FactureUUID: PK_UUID,
          Ordre: i + 1,
        })),
      });
      await publier(await this.lireFacture(tx, PK_UUID), dto.SansEmail);
      await tx.factures.update({
        where: { PK_UUID: id },
        data: { Statut: STATUT_ANNULEE },
      });
    });
    return PK_UUID;
  }

  /**
   * Tout ou rien : jamais de numéro sans PDF enregistré, ni l'inverse.
   * `publier` numérote, produit et scelle une facture, une seule fois par appel.
   */
  private async toutOuRien(
    travail: (
      tx: Prisma.TransactionClient,
      publier: (
        facture: FactureLue,
        sansEmail: boolean,
        ttcAffiche?: number,
      ) => Promise<void>,
    ) => Promise<void>,
  ): Promise<void> {
    // Lus avant la transaction, qui n'occupe ainsi qu'une connexion
    const reglages = await this.lireReglages();
    let chemin: string | undefined;

    try {
      await this.prisma.$transaction(
        (tx) =>
          travail(tx, async (facture, sansEmail, ttcAffiche) => {
            const jour = aujourdhui();
            const precedente = await this.dernierNumero(tx);
            const cle = await this.cles.pourSceller(tx);
            const numero = numeroSuivant(precedente, jour);
            const document = this.composer(facture, reglages, numero, jour);
            this.exigerCorrect(document, reglages, sansEmail, ttcAffiche);
            const contenu = await construirePdf(
              document,
              construireXml(document),
            );
            chemin = await this.fichiers.enregistrer('documents', contenu);
            await this.figer(tx, facture.PK_UUID, document, {
              contenu,
              chemin,
              sceauPrecedent: precedente?.Checksum ?? '',
              cle,
            });
          }),
        { maxWait: 10_000, timeout: 60_000 },
      );
    } catch (erreur) {
      await this.abandonner(chemin);
      throw erreur;
    }
  }

  private exigerCorrect(
    document: DocumentFacture,
    reglages: Reglages,
    sansEmail: boolean,
    ttcAffiche?: number,
  ): void {
    const liste = [...reglages.Problemes, ...problemes(document)];

    if (liste.length > 0) {
      throw new ConflictException(
        `${document.Origine ? 'Avoir non émis' : 'Facture non émise'}. À corriger :\n${liste.join('\n')}`,
      );
    }

    if (document.Client.Email === '' && !sansEmail) {
      throw new ConflictException(
        "Le client n'a pas d'adresse e-mail : confirmer l'émission sans e-mail",
      );
    }

    // Le brouillon a pu changer depuis l'affichage, sur un autre poste
    if (
      ttcAffiche !== undefined &&
      document.Totaux.TTC !== enCentimes(ttcAffiche)
    ) {
      throw new ConflictException(
        'La facture a changé depuis son affichage : la rouvrir et vérifier son total',
      );
    }
  }

  /** Enregistre le PDF, le numéro, les totaux et le sceau. */
  private async figer(
    tx: Prisma.TransactionClient,
    id: string,
    document: DocumentFacture,
    pdf: {
      contenu: Buffer;
      chemin: string;
      sceauPrecedent: string;
      cle: Buffer | null;
    },
  ): Promise<void> {
    const { Numero, Date, Totaux, ARembourser } = document;
    await tx.documents.create({
      data: {
        PK_UUID: nouvelUuid(),
        RefTable: TABLE_FACTURES,
        RefUUID: id,
        // Sans le nom du client : il doit pouvoir disparaître de la base
        Nom: Numero,
        Extension: '.pdf',
        Doc: pdf.chemin,
      },
    });
    const figee = await tx.factures.update({
      where: { PK_UUID: id },
      data: {
        IDFacture: Numero,
        DateEmission: lireDate(Date),
        // Déjà payée si l'acompte (et les factures d'acompte déduites) couvrent tout (4D attendait
        // un règlement) ; avoir soldé s'il n'y a rien à rembourser
        Statut: statutSelonReglements(
          ARembourser ?? Totaux.TTC - dejaPaye(document),
          0,
        ),
        TotalHT: Totaux.Lignes / 100,
        TotalTVA: Totaux.TVA / 100,
      },
      select: CHAMPS_SCELLES,
    });
    await tx.factures.update({
      where: { PK_UUID: id },
      data: {
        Checksum: sceller(figee, pdf.contenu, pdf.sceauPrecedent, pdf.cle),
      },
    });
    // Numéro et TVA définitifs dans les mouvements des acomptes
    await actualiserCaisse(tx, id);
  }

  /** Efface le PDF d'une émission annulée, sauf si la base l'a finalement enregistrée. */
  async abandonner(chemin?: string): Promise<void> {
    if (!chemin) {
      return;
    }

    try {
      // Connexion coupée pendant la validation : la facture est peut-être émise
      if ((await this.prisma.documents.count({ where: { Doc: chemin } })) > 0) {
        return;
      }
    } catch {
      this.journal.error(`PDF à vérifier, base injoignable : ${chemin}`);
      return;
    }

    await this.fichiers.supprimer([chemin]);
  }

  /** Verrouille le client puis la facture, dans le même ordre que la suppression d'un membre. */
  private async verrouiller(tx: Prisma.TransactionClient, id: string) {
    const { MembreUUID } = await this.lireFacture(tx, id);
    await tx.$queryRaw`SELECT 1 FROM "Membres" WHERE "PK_UUID" = ${MembreUUID} FOR SHARE`;
    await tx.$queryRaw`SELECT 1 FROM "Factures" WHERE "PK_UUID" = ${id} FOR UPDATE`;
    // Factures d'acompte déduites : ni annulées ni déplacées pendant l'émission
    await tx.$queryRaw`
      SELECT 1 FROM "Factures" WHERE "DeduiteDansUUID" = ${id} ORDER BY "PK_UUID" FOR UPDATE`;
    // Une seule émission à la fois : numéros sans trou ni doublon
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('Factures/numero'))`;
    return this.lireFacture(tx, id);
  }

  /** Dernière facture numérotée, toutes années confondues. */
  private async dernierNumero(
    tx: Prisma.TransactionClient,
  ): Promise<DerniereFacture | undefined> {
    const [derniere] = await tx.$queryRaw<DerniereFacture[]>`
      SELECT "IDFacture", "Checksum", to_char("DateEmission", 'YYYY-MM-DD') AS "Date"
      FROM "Factures"
      WHERE "IDFacture" COLLATE "C" ~ '^[0-9]{4}-[0-9]{5}$'
      ORDER BY "IDFacture" COLLATE "C" DESC LIMIT 1`;
    return derniere;
  }

  private async lireBrouillon(tx: Prisma.TransactionClient, id: string) {
    const facture = await this.lireFacture(tx, id);

    if (facture.Statut >= STATUT_EMISE) {
      throw new ConflictException('Cette facture est déjà émise');
    }

    return facture;
  }

  private async lireFacture(tx: Prisma.TransactionClient, id: string) {
    const facture = await tx.factures.findUnique({
      where: { PK_UUID: id },
      select: CHAMPS,
    });

    if (!facture) {
      throw new NotFoundException('Facture introuvable');
    }

    return facture;
  }

  async lireReglages(): Promise<Reglages> {
    const Problemes: string[] = [];
    const presentes = await this.images.presentes();
    const image = async (nom: NomImage, libelle: string) => {
      if (!presentes[nom]) {
        return undefined;
      }

      try {
        return (await this.images.lire(nom)).contenu;
      } catch {
        Problemes.push(
          `${libelle} est absent du disque : l'enregistrer de nouveau (Paramètres, Logo et RIB)`,
        );
        return undefined;
      }
    };
    const [association, facturation, Logo, ImageRib] = await Promise.all([
      this.parametres.lireAssociation(),
      this.parametres.lireFacturation(),
      image('logo', 'Le fichier du logo'),
      image('rib', "Le fichier de l'image du RIB"),
    ]);
    return { association, facturation, Logo, ImageRib, Problemes };
  }

  composer(
    facture: AComposer,
    { association, facturation, Logo, ImageRib }: Reglages,
    Numero: string,
    Date: string,
  ): DocumentFacture {
    const membre = facture.oneRegroupement;
    const client = membre?.DateSuppression ? null : membre;
    const adresse = client?.allAdresses[0];
    const n = nettoyerTexte;
    const origine = facture.Type === TYPE_AVOIR ? facture.oneOrigine : null;
    const Lignes = facture.allLignesFactures.map((l) => ({
      CodeActivite: n(l.CodeActivite),
      Description: n(l.Description),
      Quantite: l.Quantite,
      PrixUnitaire: enCentimes(l.MontantHT.toNumber()),
      TauxTVA: l.TauxTVA.toNumber(),
      MotifTVA: l.MotifTVA,
    }));
    return {
      Numero,
      Type: facture.Type,
      Date,
      Echeance: origine ? Date : echeance(Date),
      Vendeur: {
        Nom: n(association.Nom),
        SIREN: association.SIREN,
        // Art. 261 : n° de TVA non imprimé, comme dans 4D ; un avoir suit la facture annulée
        NumTVA: (
          origine
            ? Lignes.every((l) => l.MotifTVA.startsWith('261'))
            : facturation.ExonerationTVA === '261'
        )
          ? ''
          : association.NumTVA,
        Adresse1: n(association.Adresse1),
        Adresse2: n(association.Adresse2),
        CP: n(association.CP),
        Ville: n(association.Ville),
        Pays: '',
        CodePays: 'FR',
        Email: association.Email,
      },
      SIRET: association.SIRET,
      APE: n(association.APE),
      Assurance: n(
        [facturation.Assureur, facturation.PoliceAssurance]
          .filter(Boolean)
          .join(' - '),
      ),
      Client: {
        Nom: client ? n(nomComplet(client)) : '',
        SIREN: client?.SIREN ?? '',
        // Prospect seulement (organisme public) : BT-46 pour Chorus Pro
        SIRET: (client?.EstUnProspect && client.SIRET) || '',
        // Prospect seulement : n° de TVA intracommunautaire (BT-48), s'il est connu
        NumTVA: (client?.EstUnProspect && client.NumTVA) || '',
        Adresse1: n(adresse?.Adresse1 ?? ''),
        Adresse2: n(adresse?.Adresse2 ?? ''),
        CP: n(adresse?.CP ?? ''),
        Ville: n(adresse?.Ville ?? ''),
        Pays: n(adresse?.Pays ?? ''),
        CodePays: codePays(adresse?.Pays ?? ''),
        Email: client?.allContacts[0]?.Coordonnee ?? '',
      },
      Lignes,
      Totaux: calculer(Lignes, enCentimes(facture.RemiseCalculee.toNumber())),
      Acompte: enCentimes(facture.Acompte.toNumber()),
      ...(!origine &&
        facture.allAcomptesDeduits.length > 0 && {
          AcomptesDeduits: facture.allAcomptesDeduits.map((a) => ({
            Numero: a.IDFacture,
            Date: a.DateEmission ? ecrireDate(a.DateEmission) : '',
            TTC: ttcCentimes(a),
            TVA: enCentimes(a.TotalTVA.toNumber()),
          })),
        }),
      Regime: {
        ExonerationTVA: facturation.ExonerationTVA,
        MotifExoneration: facturation.MotifExoneration,
      },
      // Rien à payer sur un avoir : ni moyen de paiement, ni RIB de l'association
      MoyenPaiement: origine ? '1' : facturation.MoyenPaiement,
      Banque: origine ? '' : n(facturation.Banque),
      IBAN: origine ? '' : facturation.IBAN,
      BIC: origine ? '' : facturation.BIC,
      ...(origine && {
        Origine: {
          Numero: origine.IDFacture,
          Date: origine.DateEmission ? ecrireDate(origine.DateEmission) : '',
        },
        ARembourser: recuCentimes(origine),
      }),
      Remarque: n(facture.Remarque ?? '').trim(),
      CodeService: n(facture.CodeService).trim(),
      NumeroEngagement: n(facture.NumeroEngagement).trim(),
      Mentions: mentions(n(facturation.Penalite).trim()),
      Logo,
      ImageRib: origine ? undefined : ImageRib,
    };
  }
}

/** Une image illisible est signalée par le contrôle : l'épreuve s'en passe. */
export function pourEpreuve(reglages: Reglages): Reglages {
  const lisible = (image?: Buffer) =>
    image && problemeImage(image) ? undefined : image;
  return {
    ...reglages,
    Logo: lisible(reglages.Logo),
    ImageRib: lisible(reglages.ImageRib),
  };
}

/** Un avoir ne s'annule pas, et une facture ne s'annule qu'une fois. */
function exigerAnnulable(facture: FactureLue): void {
  if (facture.Statut < STATUT_EMISE) {
    throw new ConflictException(
      "Cette facture n'est pas émise : supprimer le brouillon",
    );
  }

  if (facture.Type === TYPE_AVOIR) {
    throw new ConflictException('Un avoir ne peut pas être annulé');
  }

  if (
    facture.Type === TYPE_ACOMPTE &&
    facture.oneFinale &&
    facture.oneFinale.Statut !== STATUT_ANNULEE
  ) {
    throw new ConflictException(
      facture.oneFinale.Statut >= STATUT_EMISE
        ? `Cette facture d'acompte est déduite dans la facture ${facture.oneFinale.IDFacture} : annuler d'abord celle-ci`
        : "Cette facture d'acompte est déduite dans un brouillon de facture : l'en retirer d'abord",
    );
  }

  if (facture.Statut >= STATUT_ANNULEE || facture.oneAvoir) {
    throw new ConflictException(
      `Cette facture est déjà annulée${facture.oneAvoir ? ` par l'avoir ${facture.oneAvoir.IDFacture}` : ''}`,
    );
  }

  if (!facture.oneRegroupement || facture.oneRegroupement.DateSuppression) {
    throw new ConflictException(
      'Avoir impossible : le client a été supprimé, son nom et son adresse ne figurent plus que dans le PDF de la facture',
    );
  }
}

/** Ce qui empêche de déduire les factures d'acompte choisies, à l'émission de la facture finale. */
export function problemesAcomptes(
  facture: Pick<FactureLue, 'MembreUUID' | 'allAcomptesDeduits'>,
): string[] {
  return facture.allAcomptesDeduits.flatMap((a) => {
    const nom = `La facture d'acompte ${a.IDFacture}`;

    if (a.Type !== TYPE_ACOMPTE || a.Statut < STATUT_EMISE) {
      return [`${nom} n'est pas une facture d'acompte émise : la retirer`];
    }

    if (a.Statut >= STATUT_ANNULEE) {
      return [`${nom} est annulée : la retirer`];
    }

    return a.MembreUUID === facture.MembreUUID
      ? []
      : [`${nom} n'est pas adressée au même client : la retirer`];
  });
}

/** Champs propres à l'avoir d'une facture. */
function valeursAvoir(facture: FactureLue, motif: string) {
  const date = facture.DateEmission
    ? ` du ${ecrireDate(facture.DateEmission).split('-').reverse().join('/')}`
    : '';
  return {
    Type: TYPE_AVOIR,
    Statut: 0,
    Acompte: new Prisma.Decimal(0),
    // Mention expresse de l'annulation (BOI-TVA-DECLA-30-20-20-20)
    Remarque: `Annulation de la facture ${facture.IDFacture}${date}. Motif : ${motif}`,
  };
}

/** Points à vérifier par l'utilisateur, sans effet sur l'émission. */
export function avertissements(
  { oneRegroupement: client }: Pick<AComposer, 'oneRegroupement'>,
  document: DocumentFacture,
): string[] {
  const liste: string[] = [];

  if (client?.Entreprise && !document.Client.SIREN) {
    liste.push(
      "Le client est une entreprise sans SIREN : à ajouter dans sa fiche s'il en a un",
    );
  }

  if (
    client?.EstUnProspect &&
    document.Lignes.some((l) => l.MotifTVA === '261-7')
  ) {
    liste.push(
      "Le client n'est pas membre : l'exonération de l'article 261, 7-1°-a est réservée aux services rendus aux membres",
    );
  }

  return liste;
}

interface DerniereFacture {
  IDFacture: string;
  Checksum: string;
  /** Date d'émission, format AAAA-MM-JJ. */
  Date: string | null;
}

/** Numéro AAAA-NNNNN suivant ; la suite recommence à 1 chaque année (Facture_numeroAttribuer). */
export function numeroSuivant(
  derniere: Pick<DerniereFacture, 'IDFacture' | 'Date'> | undefined,
  jour: string,
): string {
  const annee = jour.slice(0, 4);
  const anneePrecedente = derniere?.IDFacture.slice(0, 4) ?? '';

  // Horloge du serveur en retard : la suite ne serait plus chronologique
  if (anneePrecedente > annee || (derniere?.Date ?? '') > jour) {
    throw new ConflictException(
      `La facture ${derniere?.IDFacture} porte une date plus récente que celle du serveur : vérifier la date du serveur`,
    );
  }

  const n =
    anneePrecedente === annee ? Number(derniere?.IDFacture.slice(5)) + 1 : 1;

  if (n > NUMERO_MAX) {
    throw new ConflictException(
      `Plus aucun numéro de facture disponible pour ${annee}`,
    );
  }

  return `${annee}-${String(n).padStart(5, '0')}`;
}
