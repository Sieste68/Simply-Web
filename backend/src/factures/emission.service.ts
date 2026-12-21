import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { FichiersService } from '../fichiers/fichiers.service';
import { Prisma } from '../generated/prisma/client';
import { aujourdhui, lireDate, nomComplet } from '../membres/membres.regles';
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
  DocumentFacture,
  echeance,
  mentions,
  nettoyerTexte,
} from './document-facture';
import { EmettreFactureDto } from './dto/factures.dto';
import { construirePdf, problemeImage } from './facture-pdf';
import { calculer, enCentimes, STATUT_EMISE } from './factures.regles';
import { construireXml } from './facturx-xml';
import { codePays } from './pays';
import { statutSelonReglements } from './reglements.regles';
import { CHAMPS_SCELLES, sceller } from './sceau';

/** Numéro de la table Factures dans 4D (`Documents.RefTable`). */
const TABLE_FACTURES = 16;

/** Dernier numéro de l'année : la forme AAAA-NNNNN ne va pas plus loin. */
const NUMERO_MAX = 99_999;

const CHAMPS = {
  PK_UUID: true,
  MembreUUID: true,
  Statut: true,
  Type: true,
  IDFacture: true,
  RemiseCalculee: true,
  Acompte: true,
  Remarque: true,
  oneRegroupement: {
    select: {
      Nom: true,
      Prenom: true,
      Entreprise: true,
      SIREN: true,
      EstUnProspect: true,
      DateSuppression: true,
      allAdresses: { where: { DefautFacturation: true }, take: 1 },
      allContacts: {
        where: { Nature: { startsWith: 'Mail' } },
        select: { Coordonnee: true },
        orderBy: [{ Principal: 'desc' }, { PK_UUID: 'asc' }],
        take: 1,
      },
    },
  },
  allLignesFactures: {
    select: {
      CodeActivite: true,
      Description: true,
      Quantite: true,
      MontantHT: true,
      TauxTVA: true,
      MotifTVA: true,
    },
    orderBy: [{ Ordre: 'asc' }, { PK_UUID: 'asc' }],
  },
} satisfies Prisma.FacturesSelect;

type FactureLue = Prisma.FacturesGetPayload<{ select: typeof CHAMPS }>;

interface Reglages {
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

/** Émission des factures : contrôles, numéro, PDF Factur-X et sceau, en une seule opération. */
@Injectable()
export class EmissionService {
  private readonly journal = new Logger(EmissionService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
    private readonly images: ImagesParametresService,
    private readonly fichiers: FichiersService,
  ) {}

  /** Ce qui empêcherait l'émission du brouillon aujourd'hui. */
  async controler(id: string): Promise<ControleFacture> {
    const facture = await this.lireBrouillon(this.prisma, id);
    const reglages = await this.lireReglages();
    const document = this.composer(facture, reglages, '', aujourdhui());
    return {
      Problemes: [...reglages.Problemes, ...problemes(document)],
      SansEmail: document.Client.Email === '',
      Avertissements: avertissements(facture, document),
    };
  }

  /** PDF enregistré d'une facture émise ; pour un brouillon, épreuve à vérifier. */
  async pdf(id: string): Promise<{ nom: string; contenu: Buffer }> {
    const facture = await this.lireFacture(this.prisma, id);

    if (facture.Statut < STATUT_EMISE) {
      const reglages = await this.lireReglages();
      // Une image illisible est signalée par le contrôle : l'épreuve s'en passe
      const lisible = (image?: Buffer) =>
        image && problemeImage(image) ? undefined : image;
      const document = this.composer(
        facture,
        {
          ...reglages,
          Logo: lisible(reglages.Logo),
          ImageRib: lisible(reglages.ImageRib),
        },
        '',
        aujourdhui(),
      );
      return {
        nom: 'Brouillon de facture.pdf',
        contenu: await construirePdf(document),
      };
    }

    const documents = await this.prisma.documents.findMany({
      where: { RefUUID: id, RefTable: TABLE_FACTURES },
      select: { Nom: true, Doc: true },
      orderBy: { PK_UUID: 'asc' },
    });
    // Les anciens PDF « …_imp » de 4D ne sont pas fiables (Verifie_PDFEnregistre)
    const chemin = documents.find((d) => !/_imp$/i.test(d.Nom))?.Doc;

    if (!chemin) {
      throw new NotFoundException('Aucun PDF enregistré pour cette facture');
    }

    return {
      nom: `Facture ${facture.IDFacture}.pdf`,
      contenu: await this.fichiers.lire(chemin),
    };
  }

  /** Tout ou rien : jamais de numéro sans PDF enregistré, ni l'inverse. Sans retour en arrière. */
  async emettre(id: string, dto: EmettreFactureDto): Promise<void> {
    // Lus avant la transaction, qui n'occupe ainsi qu'une connexion
    const reglages = await this.lireReglages();
    let chemin: string | undefined;

    try {
      await this.prisma.$transaction(
        async (tx) => {
          const facture = await this.verrouiller(tx, id);
          const jour = aujourdhui();
          const precedente = await this.dernierNumero(tx);
          const numero = numeroSuivant(precedente, jour);
          const document = this.composer(facture, reglages, numero, jour);
          const liste = [...reglages.Problemes, ...problemes(document)];

          if (liste.length > 0) {
            throw new ConflictException(
              `Facture non émise. À corriger :\n${liste.join('\n')}`,
            );
          }

          if (document.Client.Email === '' && !dto.SansEmail) {
            throw new ConflictException(
              "Le client n'a pas d'adresse e-mail : confirmer l'émission sans e-mail",
            );
          }

          const { Totaux } = document;

          // Le brouillon a pu changer depuis l'affichage, sur un autre poste
          if (Totaux.TTC !== enCentimes(dto.TTC)) {
            throw new ConflictException(
              'La facture a changé depuis son affichage : la rouvrir et vérifier son total',
            );
          }

          const contenu = await construirePdf(
            document,
            construireXml(document),
          );
          chemin = await this.fichiers.enregistrer('documents', contenu);
          await tx.documents.create({
            data: {
              PK_UUID: nouvelUuid(),
              RefTable: TABLE_FACTURES,
              RefUUID: id,
              // Sans le nom du client : il doit pouvoir disparaître de la base
              Nom: numero,
              Extension: '.pdf',
              Doc: chemin,
            },
          });
          const figee = await tx.factures.update({
            where: { PK_UUID: id },
            data: {
              IDFacture: numero,
              DateEmission: lireDate(jour),
              // Déjà payée si l'acompte couvre tout (4D attendait un règlement)
              Statut: statutSelonReglements(Totaux.TTC - document.Acompte, 0),
              TotalHT: Totaux.Lignes / 100,
              TotalTVA: Totaux.TVA / 100,
            },
            select: CHAMPS_SCELLES,
          });
          await tx.factures.update({
            where: { PK_UUID: id },
            data: {
              Checksum: sceller(figee, contenu, precedente?.Checksum ?? ''),
            },
          });
          // Numéro et TVA définitifs dans les mouvements des acomptes
          await actualiserCaisse(tx, id);
        },
        { maxWait: 10_000, timeout: 60_000 },
      );
    } catch (erreur) {
      await this.abandonner(chemin);
      throw erreur;
    }
  }

  /** Efface le PDF d'une émission annulée, sauf si la base l'a finalement enregistrée. */
  private async abandonner(chemin?: string): Promise<void> {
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
    const { MembreUUID } = await this.lireBrouillon(tx, id);
    await tx.$queryRaw`SELECT 1 FROM "Membres" WHERE "PK_UUID" = ${MembreUUID} FOR SHARE`;
    await tx.$queryRaw`SELECT 1 FROM "Factures" WHERE "PK_UUID" = ${id} FOR UPDATE`;
    // Une seule émission à la fois : numéros sans trou ni doublon
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('Factures/numero'))`;
    return this.lireBrouillon(tx, id);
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

  private async lireReglages(): Promise<Reglages> {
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

  private composer(
    facture: FactureLue,
    { association, facturation, Logo, ImageRib }: Reglages,
    Numero: string,
    Date: string,
  ): DocumentFacture {
    const membre = facture.oneRegroupement;
    const client = membre?.DateSuppression ? null : membre;
    const adresse = client?.allAdresses[0];
    const n = nettoyerTexte;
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
      Echeance: echeance(Date),
      Vendeur: {
        Nom: n(association.Nom),
        SIREN: association.SIREN,
        // Art. 261 : n° de TVA non imprimé, comme dans 4D
        NumTVA: facturation.ExonerationTVA === '261' ? '' : association.NumTVA,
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
        NumTVA: '',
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
      Regime: {
        ExonerationTVA: facturation.ExonerationTVA,
        MotifExoneration: facturation.MotifExoneration,
      },
      MoyenPaiement: facturation.MoyenPaiement,
      Banque: n(facturation.Banque),
      IBAN: facturation.IBAN,
      BIC: facturation.BIC,
      Remarque: n(facture.Remarque ?? '').trim(),
      Mentions: mentions(n(facturation.Penalite).trim()),
      Logo,
      ImageRib,
    };
  }
}

/** Points à vérifier par l'utilisateur, sans effet sur l'émission. */
function avertissements(
  { oneRegroupement: client }: FactureLue,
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
