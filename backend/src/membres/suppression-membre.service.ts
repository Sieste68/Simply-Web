import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TABLE_RECUS } from '../factures/reglements.regles';
import { FichiersService } from '../fichiers/fichiers.service';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import { aujourdhui, ecrireDate, nomComplet } from './membres.regles';

/** À partir de ce statut, une facture ou un devis est émis. */
const STATUT_EMIS = 2;

const CHAMPS_DOCUMENT = {
  PK_UUID: true,
  Statut: true,
  DateEmission: true,
  TotalHT: true,
  TotalTVA: true,
} as const;

/** Valeurs d'une fiche vidée : plus aucune donnée personnelle. */
const FICHE_VIDE = {
  Regroupement: null,
  Famille: null,
  Nom: '',
  Prenom: '',
  Civilite: false,
  Actif: false,
  DatedeNaissance: null,
  DateInscription: null,
  DateSortie: null,
  EstUnProspect: false,
  TypeProspect: null,
  Notes: null,
  Photo: null,
  Entreprise: '',
  SIREN: '',
  SIRET: '',
  NumTVA: '',
  Licence: '',
  DroitImage: false,
  Assurance: false,
  CM: false,
};

/**
 * Suppression d'un membre : la fiche est vidée et gardée, le reste est effacé.
 * Sans retour en arrière. Les factures et devis émis sont gardés, et leurs références archivées :
 * leur PDF, obligatoire, est alors le seul à porter le nom et l'adresse du client.
 */
@Injectable()
export class SuppressionMembreService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fichiers: FichiersService,
  ) {}

  async supprimer(id: string): Promise<void> {
    const aEffacer = await this.prisma.$transaction(async (tx) => {
      // Aucun rattachement à ce membre ne doit se faire pendant la suppression
      await tx.$executeRaw`LOCK TABLE "Membres" IN SHARE ROW EXCLUSIVE MODE`;
      // ni aucun changement de photo
      await tx.$queryRaw`SELECT 1 FROM "Membres" WHERE "PK_UUID" = ${id} FOR UPDATE`;
      const membre = await tx.membres.findFirst({
        where: { PK_UUID: id, DateSuppression: null },
        select: {
          Nom: true,
          Prenom: true,
          Civilite: true,
          Entreprise: true,
          Photo: true,
        },
      });

      if (!membre) {
        throw new NotFoundException('Membre introuvable');
      }

      const duMembre = { where: { MembreUUID: id } };
      const { facturesEmises, devisEmis, idsBrouillons } =
        await this.trierDocuments(tx, id);

      const rattaches = await tx.membres.count({
        where: {
          PK_UUID: { not: id },
          OR: [{ Regroupement: id }, { Famille: id }],
        },
      });

      if (rattaches > 0) {
        throw new ConflictException(
          `Suppression impossible : ${rattaches} personne(s) rattachée(s) à ce membre (facturation ou famille)`,
        );
      }

      const interactions = await tx.interactions.findMany({
        ...duMembre,
        select: { PK_UUID: true },
      });
      await tx.interactions.deleteMany(duMembre);
      const lies = {
        where: {
          // Documents de la fiche (RefUUID = membre), des brouillons et des interactions
          RefUUID: {
            in: [id, ...idsBrouillons, ...interactions.map((i) => i.PK_UUID)],
          },
        },
      };
      const documents = await tx.documents.findMany({
        ...lies,
        select: { Doc: true },
      });
      await tx.documents.deleteMany(lies);
      await tx.destinataires.deleteMany(duMembre);
      // La trace de l'envoi reste (date, objet), pas le texte, où son nom peut figurer
      await tx.messages.updateMany({ ...duMembre, data: { Texte: null } });
      await tx.associations.deleteMany(duMembre);
      await tx.participations.deleteMany(duMembre);
      await tx.contacts.deleteMany(duMembre);
      // Seulement ses propres adresses : celles du membre « Facturation à » sont à ce dernier
      await tx.adresses.deleteMany(duMembre);
      // Dons gardés avec le nom du donateur (contrôle fiscal des reçus, six ans) ; seul le lien est coupé
      await tx.donateurs.updateMany({
        ...duMembre,
        data: { MembreUUID: null },
      });
      await tx.infoBancaire.deleteMany({ where: { PK_UUID: id } });
      // Bureau : le nom suit la fiche tant qu'elle existe ; la copie gardée est celle du jour de la suppression
      await tx.cA_Membres.updateMany({
        ...duMembre,
        data: {
          Civilite: membre.Civilite ? 'Monsieur' : 'Madame',
          Nom: membre.Nom,
          Prenom: membre.Prenom,
          // Profession, nationalité, domicile et naissance déclarés : effacés avec le reste (décision B)
          Infos: Prisma.DbNull,
        },
      });

      const maintenant = new Date();
      const DateSuppression = new Date(`${aujourdhui()}T00:00:00Z`);
      await tx.membres.updateMany({
        where: { PK_UUID: id },
        data: { ...FICHE_VIDE, DateSuppression },
      });
      await tx.xData.create({
        data: {
          PK_UUID: nouvelUuid(),
          XNom: 'Archivage Suppression',
          XType: 'Membre',
          XDate: DateSuppression,
          XHeure:
            maintenant.getHours() * 3600 +
            maintenant.getMinutes() * 60 +
            maintenant.getSeconds(),
          XObjet: {
            MembreUUID: id,
            NomComplet: nomComplet(membre),
            Factures: facturesEmises.map((f) => ({
              PK_UUID: f.PK_UUID,
              IDFacture: f.IDFacture,
              ...montants(f),
            })),
            Devis: devisEmis.map((d) => ({
              PK_UUID: d.PK_UUID,
              IDDevis: d.IDDevis,
              ...montants(d),
            })),
          },
        },
      });
      return [membre.Photo, ...documents.map((d) => d.Doc)];
    });
    await this.fichiers.supprimer(aEffacer);
  }

  /**
   * Contrôle les factures et devis du membre, supprime ceux en préparation
   * et renvoie ceux qui sont émis (mêmes règles que Membre_supprimer dans 4D).
   */
  private async trierDocuments(tx: Prisma.TransactionClient, id: string) {
    const factures = await tx.factures.findMany({
      where: { MembreUUID: id },
      select: {
        ...CHAMPS_DOCUMENT,
        IDFacture: true,
        Acompte: true,
        _count: { select: { allReglements: true } },
      },
      orderBy: { DateEmission: 'asc' },
    });
    const devis = await tx.devis.findMany({
      where: { MembreUUID: id },
      select: { ...CHAMPS_DOCUMENT, IDDevis: true },
      orderBy: { DateEmission: 'asc' },
    });
    const factureEmise = (f: (typeof factures)[number]) =>
      f.Statut >= STATUT_EMIS && !/^brouillon/i.test(f.IDFacture);
    const facturesEmises = factures.filter(factureEmise);
    const devisEmis = devis.filter((d) => d.Statut >= STATUT_EMIS);
    const facturesBrouillon = factures.filter((f) => !factureEmise(f));
    const devisBrouillon = devis.filter((d) => d.Statut < STATUT_EMIS);

    // Un acompte est un mouvement de caisse relié à la facture elle-même
    const avecAcompte = new Set(
      (
        await tx.caisse.findMany({
          where: {
            ReglementUUID: { in: facturesBrouillon.map((f) => f.PK_UUID) },
          },
          select: { ReglementUUID: true },
        })
      ).map((m) => m.ReglementUUID),
    );
    const reglees = facturesBrouillon.filter(
      (f) =>
        f._count.allReglements > 0 ||
        !f.Acompte.isZero() ||
        avecAcompte.has(f.PK_UUID),
    );

    if (reglees.length > 0) {
      throw new ConflictException(
        `Suppression impossible : facture en préparation avec un règlement ou un acompte en caisse (${reglees
          .map((f) => f.IDFacture || 'sans numéro')
          .join(', ')})`,
      );
    }

    const pdf = await tx.documents.findMany({
      where: {
        RefUUID: {
          in: [...facturesEmises, ...devisEmis].map((d) => d.PK_UUID),
        },
        // Un reçu n'est pas le PDF de la facture
        RefTable: { not: TABLE_RECUS },
      },
      select: { RefUUID: true, Nom: true },
    });
    // Les anciens PDF « …_imp » de 4D ne sont pas fiables (Verifie_PDFEnregistre)
    const avecPdf = new Set(
      pdf.filter((d) => !/_imp$/i.test(d.Nom)).map((d) => d.RefUUID),
    );
    const manquants = [
      ...facturesEmises
        .filter((f) => !avecPdf.has(f.PK_UUID))
        .map((f) => `facture ${f.IDFacture}`),
      ...devisEmis
        .filter((d) => !avecPdf.has(d.PK_UUID))
        .map((d) => `devis ${d.IDDevis}`),
    ];

    if (manquants.length > 0) {
      throw new ConflictException(
        `Suppression impossible : PDF non enregistré pour ${manquants.join(', ')}`,
      );
    }

    const idsFactures = facturesBrouillon.map((f) => f.PK_UUID);
    const idsDevis = devisBrouillon.map((d) => d.PK_UUID);
    // Factures d'acompte déduites dans ces brouillons : de nouveau libres
    await tx.factures.updateMany({
      where: { DeduiteDansUUID: { in: idsFactures } },
      data: { DeduiteDansUUID: null },
    });
    await tx.lignesFacture.deleteMany({
      where: { FactureUUID: { in: idsFactures } },
    });
    await tx.factures.deleteMany({ where: { PK_UUID: { in: idsFactures } } });
    await tx.lignesDevis.deleteMany({ where: { DevisUUID: { in: idsDevis } } });
    await tx.devis.deleteMany({ where: { PK_UUID: { in: idsDevis } } });

    return {
      facturesEmises,
      devisEmis,
      idsBrouillons: [...idsFactures, ...idsDevis],
    };
  }
}

function montants(d: {
  DateEmission: Date | null;
  TotalHT: Prisma.Decimal;
  TotalTVA: Prisma.Decimal;
}) {
  return {
    DateEmission: d.DateEmission && ecrireDate(d.DateEmission),
    TotalHT: d.TotalHT.toFixed(2),
    TotalTVA: d.TotalTVA.toFixed(2),
  };
}
