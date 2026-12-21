import { ConflictException, Injectable, Logger } from '@nestjs/common';
import { DevisService } from '../devis/devis.service';
import { STATUT_EMIS } from '../devis/devis.regles';
import { EmissionDevisService } from '../devis/emission-devis.service';
import { TITRES } from '../factures/document-facture';
import { EmissionService } from '../factures/emission.service';
import { STATUT_EMISE, TYPE_AVOIR } from '../factures/factures.regles';
import { FacturesService } from '../factures/factures.service';
import { aujourdhui, ecrireDate, lireDate } from '../membres/membres.regles';
import { MessagerieService } from '../messagerie/messagerie.service';
import { ParametresService } from '../parametres/parametres.service';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import { EnvoyerDocumentDto } from './dto/envois.dto';

export type Genre = 'factures' | 'devis';

export interface Envoi {
  PK_UUID: string;
  /** Format AAAA-MM-JJ. */
  Date: string | null;
  /** En secondes depuis minuit. */
  Heure: number | null;
  /** Vide si le client a été supprimé. */
  Destinataire: string;
  Objet: string;
}

/** Message proposé, à relire avant l'envoi. */
export interface PreparationEnvoi {
  /** Faux : rien ne peut partir tant que Paramètres, Messagerie n'est pas rempli. */
  MessagerieReglee: boolean;
  /** Vide si le client n'a pas d'adresse e-mail. */
  Destinataire: string;
  Objet: string;
  Texte: string;
  PieceJointe: string;
  /** Du plus récent au plus ancien. */
  Envois: Envoi[];
}

interface DocumentAEnvoyer {
  MembreUUID: string;
  Email: string;
  /** « la facture 2026-00001 ». */
  Designation: string;
  Titre: string;
  /** Texte réglé dans les lettres types ; vide : texte par défaut. */
  Lettre: string;
}

/** Envoi par e-mail des factures, avoirs et devis émis, avec leur PDF enregistré (Facture_envoiParEmail). */
@Injectable()
export class EnvoisService {
  private readonly journal = new Logger(EnvoisService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
    private readonly messagerie: MessagerieService,
    private readonly factures: FacturesService,
    private readonly emissionFactures: EmissionService,
    private readonly devis: DevisService,
    private readonly emissionDevis: EmissionDevisService,
  ) {}

  async preparer(genre: Genre, id: string): Promise<PreparationEnvoi> {
    const [document, association, MessagerieReglee, Envois] = await Promise.all(
      [
        this.lireDocument(genre, id),
        this.parametres.lireAssociation(),
        this.messagerie.estReglee(),
        this.lister(id),
      ],
    );
    return {
      MessagerieReglee,
      Destinataire: document.Email,
      Objet: [document.Titre, association.Nom].filter(Boolean).join(' - '),
      Texte:
        document.Lettre.trim() ||
        [
          'Bonjour,',
          `Veuillez trouver ci-joint ${document.Designation}.`,
          ['Cordialement,', association.Nom].filter(Boolean).join('\n'),
        ].join('\n\n'),
      PieceJointe: `${document.Titre}.pdf`,
      Envois,
    };
  }

  /** Renvoie les envois à jour. Une erreur du serveur de messagerie est rendue telle quelle : rien n'est parti. */
  async envoyer(
    genre: Genre,
    id: string,
    dto: EnvoyerDocumentDto,
  ): Promise<Envoi[]> {
    const { MembreUUID } = await this.lireDocument(genre, id);
    const { nom, contenu } = await (
      genre === 'factures' ? this.emissionFactures : this.emissionDevis
    ).pdf(id);
    const PK_UUID = nouvelUuid();
    const heure = new Date();

    // Noté avant l'envoi : jamais de message parti sans trace
    await this.prisma.$transaction(async (tx) => {
      const actifs = await tx.$queryRaw<unknown[]>`
        SELECT 1 FROM "Membres"
        WHERE "PK_UUID" = ${MembreUUID} AND "DateSuppression" IS NULL FOR SHARE`;

      if (actifs.length === 0) {
        throw clientSupprime();
      }

      await tx.messages.create({
        data: {
          PK_UUID,
          MembreUUID,
          RefUUID: id,
          ObjetMessage: dto.Objet,
          Texte: dto.Texte,
          DateEnvoi: lireDate(aujourdhui()),
          HeureEnvoi:
            heure.getHours() * 3600 +
            heure.getMinutes() * 60 +
            heure.getSeconds(),
          NbPJ: 1,
        },
      });
      await tx.destinataires.create({
        data: {
          PK_UUID: nouvelUuid(),
          MembreUUID,
          MessageUUID: PK_UUID,
          Adresse: dto.Destinataire,
        },
      });
    });

    try {
      await this.messagerie.envoyerUneFois(
        dto.Destinataire,
        dto.Objet,
        dto.Texte,
        [{ filename: nom, content: contenu, contentType: 'application/pdf' }],
      );
    } catch (erreur) {
      await this.oublier(PK_UUID);
      throw erreur;
    }

    try {
      await this.prisma.messages.update({
        where: { PK_UUID },
        data: { EnvoiRealise: true },
      });
    } catch (erreur) {
      // Message parti : une erreur ferait croire le contraire et l'envoyer deux fois
      this.journal.error(
        `Envoi réalisé mais non confirmé : ${PK_UUID}`,
        erreur,
      );
    }

    return this.lister(id);
  }

  private async lister(id: string): Promise<Envoi[]> {
    const messages = await this.prisma.messages.findMany({
      where: { RefUUID: id, EnvoiRealise: true },
      select: {
        PK_UUID: true,
        DateEnvoi: true,
        HeureEnvoi: true,
        ObjetMessage: true,
        allDestinataires: { select: { Adresse: true } },
      },
      orderBy: [{ DateEnvoi: 'desc' }, { HeureEnvoi: 'desc' }],
    });
    return messages.map((m) => ({
      PK_UUID: m.PK_UUID,
      Date: m.DateEnvoi && ecrireDate(m.DateEnvoi),
      Heure: m.HeureEnvoi,
      Destinataire: m.allDestinataires.map((d) => d.Adresse).join(', '),
      Objet: m.ObjetMessage,
    }));
  }

  /** Efface la trace d'un message refusé par le serveur de messagerie. */
  private async oublier(PK_UUID: string): Promise<void> {
    try {
      await this.prisma.$transaction([
        this.prisma.destinataires.deleteMany({
          where: { MessageUUID: PK_UUID },
        }),
        this.prisma.messages.deleteMany({ where: { PK_UUID } }),
      ]);
    } catch (erreur) {
      // Reste marqué non réalisé, donc jamais montré
      this.journal.error(`Trace d'envoi à effacer : ${PK_UUID}`, erreur);
    }
  }

  private async lireDocument(
    genre: Genre,
    id: string,
  ): Promise<DocumentAEnvoyer> {
    const lettres = await this.parametres.lireLettresTypes();

    if (genre === 'devis') {
      const d = await this.devis.lire(id);
      exigerEnvoyable(d, STATUT_EMIS, "Ce devis n'est pas encore émis");
      return {
        MembreUUID: d.MembreUUID,
        Email: d.Client.Email ?? '',
        Titre: `Devis ${d.IDDevis}`,
        Designation: `le devis ${d.IDDevis}`,
        Lettre: lettres.MailDevis,
      };
    }

    const f = await this.factures.lire(id);
    exigerEnvoyable(f, STATUT_EMISE, "Cette facture n'est pas encore émise");
    const avoir = f.Type === TYPE_AVOIR;
    const titre = TITRES[f.Type] ?? 'Facture';
    return {
      MembreUUID: f.MembreUUID,
      Email: f.Client.Email ?? '',
      Titre: `${titre} ${f.IDFacture}`,
      Designation: `${avoir ? "l'avoir" : `la ${titre.toLowerCase()}`} ${f.IDFacture}`,
      // La lettre type parle d'une facture à payer
      Lettre: avoir ? '' : lettres.MailFacture,
    };
  }
}

const clientSupprime = () =>
  new ConflictException(
    'Le client a été supprimé : ce document ne peut plus lui être envoyé',
  );

function exigerEnvoyable<
  T extends { Statut: number; MembreUUID: string | null; NomClient: string },
>(
  document: T,
  emis: number,
  message: string,
): asserts document is T & { MembreUUID: string } {
  if (document.Statut < emis) {
    throw new ConflictException(message);
  }

  if (!document.MembreUUID || !document.NomClient) {
    throw clientSupprime();
  }
}
