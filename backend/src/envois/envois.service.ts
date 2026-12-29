import { ConflictException, Injectable, Logger } from '@nestjs/common';
import { DevisService } from '../devis/devis.service';
import { DonsService } from '../dons/dons.service';
import { RecusService } from '../dons/recus.service';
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

/** `recus` : reçu fiscal en vigueur d'un don ; l'identifiant est celui du don. */
export type Genre = 'factures' | 'devis' | 'recus';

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
  /** Copie cachée à l'association proposée (réglage par défaut). */
  CopieAssociation: boolean;
  /** Adresse de la copie (Paramètres, Association) ; vide : pas de copie possible. */
  EmailAssociation: string;
}

/** Reçu en vigueur à envoyer en nombre (reçus annuels). */
export interface RecuAEnvoyer {
  /** Le reçu. */
  PK_UUID: string;
  Numero: string;
  DateEmission: string;
  Donateur: string;
  Entreprise: boolean;
  Montant: number;
  /** Don le plus récent du reçu : identifiant des routes d'envoi, et adresse e-mail. */
  Don: string;
  /** Vide : pas d'adresse dans le don, rien ne peut partir. */
  Email: string;
  /** Dernier envoi réussi (AAAA-MM-JJ), null si jamais envoyé. */
  DernierEnvoi: string | null;
}

interface DocumentAEnvoyer {
  /** Null : donateur qui n'est pas membre. */
  MembreUUID: string | null;
  /** Document envoyé, noté dans `Messages.RefUUID` (le reçu, pas le don). */
  RefUUID: string;
  Email: string;
  /** Texte proposé si la lettre type est vide, après « Bonjour, ». */
  Phrase: string;
  Titre: string;
  /** Texte réglé dans les lettres types ; vide : texte par défaut. */
  Lettre: string;
}

/** Envoi par e-mail des factures, avoirs, devis et reçus fiscaux émis, avec leur PDF enregistré (Facture_envoiParEmail). */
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
    private readonly dons: DonsService,
    private readonly recus: RecusService,
  ) {}

  async preparer(genre: Genre, id: string): Promise<PreparationEnvoi> {
    const [document, association, MessagerieReglee] = await Promise.all([
      this.lireDocument(genre, id),
      this.parametres.lireAssociation(),
      this.messagerie.estReglee(),
    ]);
    const Envois = await this.lister(document.RefUUID);
    const Texte = document.Lettre.trim()
      ? await this.messagerie.signerLettre(document.Lettre)
      : [
          'Bonjour,',
          document.Phrase,
          await this.messagerie.signature(association.Nom),
        ].join('\n\n');
    return {
      MessagerieReglee,
      Destinataire: document.Email,
      Objet: [document.Titre, association.Nom].filter(Boolean).join(' - '),
      Texte,
      PieceJointe: `${document.Titre}.pdf`,
      Envois,
      ...(await this.messagerie.copieProposee()),
    };
  }

  /**
   * Reçus en vigueur délivrés pendant la période, pour l'envoi groupé (demandé le 22/12/2026).
   * L'envoi lui-même passe par `envoyer`, un reçu à la fois : mêmes contrôles, même trace.
   */
  async recusAEnvoyer(
    du: string,
    au: string,
  ): Promise<{
    MessagerieReglee: boolean;
    Recus: RecuAEnvoyer[];
    CopieAssociation: boolean;
    EmailAssociation: string;
  }> {
    const [registre, MessagerieReglee] = await Promise.all([
      this.recus.registre(du, au),
      this.messagerie.estReglee(),
    ]);
    const valables = registre.filter((r) => !r.Annulation);
    const recus = await this.prisma.recusFiscaux.findMany({
      where: { Numero: { in: valables.map((r) => r.Numero) } },
      select: { PK_UUID: true, Numero: true },
    });
    const ids = recus.map((r) => r.PK_UUID);
    const [dons, messages] = await Promise.all([
      this.prisma.donateurs.findMany({
        where: { RecuUUID: { in: ids } },
        // Adresse rangée dans `cerfaDon` (format web)
        select: { PK_UUID: true, RecuUUID: true, cerfaDon: true },
        // Coordonnées du don le plus récent, comme sur le reçu
        orderBy: [{ DateDuDon: 'desc' }, { PK_UUID: 'desc' }],
      }),
      this.prisma.messages.findMany({
        where: { RefUUID: { in: ids }, EnvoiRealise: true },
        select: { RefUUID: true, DateEnvoi: true },
        orderBy: [{ DateEnvoi: 'desc' }, { HeureEnvoi: 'desc' }],
      }),
    ]);
    return {
      MessagerieReglee,
      ...(await this.messagerie.copieProposee()),
      Recus: valables.flatMap((r) => {
        const PK_UUID = recus.find((x) => x.Numero === r.Numero)?.PK_UUID;
        const don = dons.find((d) => d.RecuUUID === PK_UUID);

        // Reçu sans don rattaché : signalé par le contrôle des sceaux
        if (!PK_UUID || !don) {
          return [];
        }

        const envoi = messages.find((m) => m.RefUUID === PK_UUID);
        return [
          {
            PK_UUID,
            Numero: r.Numero,
            DateEmission: r.DateEmission,
            Donateur: r.Donateur,
            Entreprise: r.Entreprise,
            Montant: r.Montant,
            Don: don.PK_UUID,
            Email: lireEmail(don.cerfaDon),
            DernierEnvoi: envoi?.DateEnvoi ? ecrireDate(envoi.DateEnvoi) : null,
          },
        ];
      }),
    };
  }

  /** Renvoie les envois à jour. Une erreur du serveur de messagerie est rendue telle quelle : rien n'est parti. */
  async envoyer(
    genre: Genre,
    id: string,
    dto: EnvoyerDocumentDto,
  ): Promise<Envoi[]> {
    const { MembreUUID, RefUUID } = await this.lireDocument(genre, id);
    // Contrôlée avant la trace : une copie impossible n'enregistre rien
    const copie = await this.messagerie.adresseCopie(dto.CopieAssociation);
    const { nom, contenu } = await (
      genre === 'factures'
        ? this.emissionFactures
        : genre === 'devis'
          ? this.emissionDevis
          : this.recus
    ).pdf(id);
    const PK_UUID = nouvelUuid();
    const heure = new Date();

    // Noté avant l'envoi : jamais de message parti sans trace
    await this.prisma.$transaction(async (tx) => {
      if (genre === 'recus') {
        // Reçu annulé entre-temps : il ne doit pas partir
        const valables = await tx.$queryRaw<unknown[]>`
          SELECT 1 FROM "RecusFiscaux"
          WHERE "PK_UUID" = ${RefUUID} AND "DateAnnulation" IS NULL FOR SHARE`;

        if (valables.length === 0) {
          throw new ConflictException(
            "Ce reçu a été annulé : il n'est plus envoyé",
          );
        }
      } else {
        const actifs = await tx.$queryRaw<unknown[]>`
          SELECT 1 FROM "Membres"
          WHERE "PK_UUID" = ${MembreUUID} AND "DateSuppression" IS NULL FOR SHARE`;

        if (actifs.length === 0) {
          throw clientSupprime();
        }
      }

      await tx.messages.create({
        data: {
          PK_UUID,
          MembreUUID,
          RefUUID,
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
        copie,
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

    return this.lister(RefUUID);
  }

  private async lister(RefUUID: string): Promise<Envoi[]> {
    const messages = await this.prisma.messages.findMany({
      where: { RefUUID, EnvoiRealise: true },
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

    if (genre === 'recus') {
      const don = await this.dons.lire(id);

      if (!don.Recu) {
        throw new ConflictException(
          "Ce don n'a pas de reçu fiscal en vigueur : rien à envoyer",
        );
      }

      const { Nom } = await this.parametres.lireAssociation();
      return {
        MembreUUID: don.MembreUUID,
        RefUUID: don.Recu.PK_UUID,
        Email: don.Email,
        Titre: `Reçu fiscal ${don.Recu.Numero}`,
        Phrase: [
          `Veuillez trouver ci-joint votre reçu fiscal n° ${don.Recu.Numero}${Nom ? `, pour vos dons à ${Nom}` : ''}.`,
          'Nous vous remercions de votre soutien.',
        ].join('\n\n'),
        Lettre: lettres.MailRecu,
      };
    }

    if (genre === 'devis') {
      const d = await this.devis.lire(id);
      exigerEnvoyable(d, STATUT_EMIS, "Ce devis n'est pas encore émis");
      return {
        MembreUUID: d.MembreUUID,
        RefUUID: id,
        Email: d.Client.Email ?? '',
        Titre: `Devis ${d.IDDevis}`,
        Phrase: `Veuillez trouver ci-joint le devis ${d.IDDevis}.`,
        Lettre: lettres.MailDevis,
      };
    }

    const f = await this.factures.lire(id);
    exigerEnvoyable(f, STATUT_EMISE, "Cette facture n'est pas encore émise");
    const avoir = f.Type === TYPE_AVOIR;
    const titre = TITRES[f.Type] ?? 'Facture';
    const Designation = `${avoir ? "l'avoir" : `la ${titre.toLowerCase()}`} ${f.IDFacture}`;
    return {
      MembreUUID: f.MembreUUID,
      RefUUID: id,
      Email: f.Client.Email ?? '',
      Titre: `${titre} ${f.IDFacture}`,
      Phrase: `Veuillez trouver ci-joint ${Designation}.`,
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

/** Adresse e-mail d'un don, dans `cerfaDon` ; vide si absente. */
function lireEmail(cerfaDon: unknown): string {
  const email = (cerfaDon as { Email?: unknown } | null)?.Email;
  return typeof email === 'string' ? email : '';
}
