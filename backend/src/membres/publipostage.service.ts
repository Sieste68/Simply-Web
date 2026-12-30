import { Injectable, NotFoundException } from '@nestjs/common';
import {
  dureeEstimee,
  nombreMessages,
  regrouperParAdresse,
  type Destinataire,
} from '../messagerie/envoi-serie.regles';
import {
  EnvoiSerieService,
  type EtatSerie,
  type PieceRecue,
} from '../messagerie/envoi-serie.service';
import { MessagerieService } from '../messagerie/messagerie.service';
import { ParametresService } from '../parametres/parametres.service';
import { PrismaService } from '../prisma/prisma.service';
import type { DestinatairesPublipostageDto } from './publipostage.dto';
import { ecrireDate, emailEnvoi, nomComplet } from './membres.regles';
import { MembresService } from './membres.service';

export interface MessagePasse {
  PK_UUID: string;
  Date: string | null;
  /** En secondes depuis minuit. */
  Heure: number | null;
  Objet: string;
  PiecesJointes: number;
  /** Faux : jamais parti (brouillon de 4D, ou tous les envois refusés). */
  Envoye: boolean;
  /** Membres atteints (une adresse partagée compte pour chacun). */
  Envoyes: number;
  Echecs: number;
}

export interface DetailMessage extends MessagePasse {
  Texte: string;
  Destinataires: { Nom: string; Adresse: string | null; Echec: boolean }[];
}

export interface PreparationPublipostage {
  /** Faux : rien ne peut partir tant que Paramètres, Messagerie n'est pas rempli. */
  MessagerieReglee: boolean;
  /** Nom de l'association, pour la signature proposée. */
  Association: string;
  /** Signature réglée dans Paramètres, Messagerie, ou « Cordialement, » et le nom de l'association. */
  Signature: string;
  /** Lettre type « Information générale » suivie de la signature ; vide si elle n'est pas écrite. */
  TexteInformation: string;
  /** Adresse de l'association, destinataire de chaque message (vide : envoi impossible). */
  EmailAssociation: string;
  Destinataires: Destinataire[];
  /** Messages à envoyer (50 adresses au plus par message) et durée estimée, en secondes. */
  Messages: number;
  DureeSecondes: number;
  Historique: MessagePasse[];
  Etat: EtatSerie;
}

const MAIL_PRINCIPAL = {
  where: { Nature: { startsWith: 'Mail' } },
  select: { Coordonnee: true },
  orderBy: [{ Principal: 'desc' as const }, { PK_UUID: 'asc' as const }],
  take: 1,
};

/** Messages de publipostage : ni membre (facture, devis, reçu) ni fiche d'origine (mandat) ; ceux de 4D compris. */
const DU_PUBLIPOSTAGE = { MembreUUID: null, RefUUID: null };

/**
 * E-mail libre aux membres de la liste affichée (filtre, recherche, groupe) : « Maileur » de 4D.
 * Un message par adresse (4D : un seul message, tous en copie cachée), chacun ne voit que la sienne ; pièces jointes
 * en mémoire le temps de l'envoi ; envoi par `EnvoiSerieService`, comme la convocation.
 */
@Injectable()
export class PublipostageService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly membres: MembresService,
    private readonly parametres: ParametresService,
    private readonly messagerie: MessagerieService,
    private readonly serie: EnvoiSerieService,
  ) {}

  etat(): EtatSerie {
    return this.serie.etat();
  }

  async preparer(
    dto: DestinatairesPublipostageDto,
  ): Promise<PreparationPublipostage> {
    const [Destinataires, association, MessagerieReglee, Historique] =
      await Promise.all([
        this.destinataires(dto),
        this.parametres.lireAssociation(),
        this.messagerie.estReglee(),
        this.historique(),
      ]);
    const Messages = nombreMessages(Destinataires, this.serie.rythme.adresses);
    return {
      MessagerieReglee,
      Association: association.Nom ?? '',
      Signature: await this.messagerie.signature(association.Nom),
      TexteInformation: await this.texteInformation(),
      EmailAssociation: await this.messagerie.emailAssociation(),
      Destinataires,
      Messages,
      DureeSecondes: Math.ceil(
        dureeEstimee(Messages, this.serie.rythme) / 1000,
      ),
      Historique,
      Etat: this.etat(),
    };
  }

  async lancer(
    dto: DestinatairesPublipostageDto,
    demande: {
      Objet: string;
      Texte: string;
      Membres?: string[];
    },
    pieces: PieceRecue[],
  ): Promise<EtatSerie> {
    await this.serie.exigerLibre();
    let destinataires = await this.destinataires(dto);

    if (demande.Membres) {
      const retenus = new Set(demande.Membres);
      destinataires = destinataires.filter((d) => retenus.has(d.MembreUUID));
    }

    return this.serie.lancer({
      Nature: 'publipostage',
      Ref: null,
      Objet: demande.Objet,
      Texte: demande.Texte,
      Envois: regrouperParAdresse(destinataires),
      Pieces: pieces,
    });
  }

  arreter(): EtatSerie {
    return this.serie.arreter('publipostage');
  }

  /** Message déjà envoyé : texte et destinataires (pour le relire ou le reprendre). */
  async lire(id: string): Promise<DetailMessage> {
    const message = await this.prisma.messages.findFirst({
      where: { PK_UUID: id, ...DU_PUBLIPOSTAGE },
      select: {
        ...CHAMPS_MESSAGE,
        Texte: true,
        allDestinataires: {
          select: {
            Adresse: true,
            onError: true,
            oneMembre: {
              select: { Nom: true, Prenom: true, Entreprise: true },
            },
          },
        },
      },
    });

    if (!message) {
      throw new NotFoundException('Message introuvable');
    }

    return {
      ...resume(message),
      Texte: message.Texte ?? '',
      Destinataires: message.allDestinataires
        .map((d) => ({
          Nom: d.oneMembre ? nomComplet(d.oneMembre) : 'Membre supprimé',
          Adresse: d.Adresse,
          Echec: d.onError,
        }))
        .sort((a, b) => a.Nom.localeCompare(b.Nom, 'fr')),
    };
  }

  /** Lettre type « Information générale », signée ; vide si elle n'est pas écrite. */
  private async texteInformation(): Promise<string> {
    const { MailInformation } = await this.parametres.lireLettresTypes();
    return MailInformation?.trim()
      ? this.messagerie.signerLettre(MailInformation)
      : '';
  }

  /** Membres de la liste (ou des groupes cochés), avec l'adresse où les joindre (la leur, sinon celle du membre « Facturation à »). */
  private async destinataires(
    dto: DestinatairesPublipostageDto,
  ): Promise<Destinataire[]> {
    const groupes = dto.groupes?.split(',');
    const membres = await this.prisma.membres.findMany({
      // Groupes cochés : membres de l'un d'eux (non supprimés), sinon la liste affichée
      ...(groupes
        ? {
            where: {
              DateSuppression: null,
              allMembres: { some: { GroupeUUID: { in: groupes } } },
            },
            orderBy: [{ Nom: 'asc' as const }, { Prenom: 'asc' as const }],
          }
        : this.membres.selection(dto)),
      select: {
        PK_UUID: true,
        Nom: true,
        Prenom: true,
        Entreprise: true,
        allContacts: MAIL_PRINCIPAL,
        billTo: {
          select: {
            PK_UUID: true,
            Nom: true,
            Prenom: true,
            Entreprise: true,
            DateSuppression: true,
            allContacts: MAIL_PRINCIPAL,
          },
        },
        FamilleToMembres: {
          select: {
            PK_UUID: true,
            Nom: true,
            Prenom: true,
            Entreprise: true,
            DateSuppression: true,
            allContacts: MAIL_PRINCIPAL,
          },
        },
      },
    });

    return membres.map((m) => {
      // La sienne ; à défaut celle de l'« Associé à », sinon du « Facturation à »
      const { Email, EmailDe } = emailEnvoi(m);
      return {
        MembreUUID: m.PK_UUID,
        Nom: nomComplet(m),
        Email,
        EmailDe,
      };
    });
  }

  /** 50 derniers messages, du plus récent au plus ancien. */
  private async historique(): Promise<MessagePasse[]> {
    const messages = await this.prisma.messages.findMany({
      where: DU_PUBLIPOSTAGE,
      select: CHAMPS_MESSAGE,
      orderBy: [
        { DateEnvoi: { sort: 'desc', nulls: 'last' } },
        { HeureEnvoi: { sort: 'desc', nulls: 'last' } },
      ],
      take: 50,
    });
    return messages.map(resume);
  }
}

const CHAMPS_MESSAGE = {
  PK_UUID: true,
  DateEnvoi: true,
  HeureEnvoi: true,
  ObjetMessage: true,
  NbPJ: true,
  EnvoiRealise: true,
  allDestinataires: { select: { onError: true } },
};

function resume(m: {
  PK_UUID: string;
  DateEnvoi: Date | null;
  HeureEnvoi: number | null;
  ObjetMessage: string;
  NbPJ: number;
  EnvoiRealise: boolean;
  allDestinataires: { onError: boolean }[];
}): MessagePasse {
  return {
    PK_UUID: m.PK_UUID,
    Date: m.DateEnvoi && ecrireDate(m.DateEnvoi),
    Heure: m.HeureEnvoi,
    Objet: m.ObjetMessage,
    PiecesJointes: m.NbPJ,
    Envoye: m.EnvoiRealise,
    Envoyes: m.allDestinataires.filter((d) => !d.onError).length,
    Echecs: m.allDestinataires.filter((d) => d.onError).length,
  };
}
