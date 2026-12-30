import { Injectable, NotFoundException } from '@nestjs/common';
import {
  dureeEstimee,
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
import { ListerMembresDto } from './dto/membres.dto';
import { ecrireDate, nomComplet } from './membres.regles';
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
  /** Copie cachée à l'association proposée (réglage par défaut) et son adresse (vide : impossible). */
  CopieAssociation: boolean;
  EmailAssociation: string;
  Destinataires: Destinataire[];
  /** Messages à envoyer (un par adresse) et durée estimée, en secondes. */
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

  async preparer(dto: ListerMembresDto): Promise<PreparationPublipostage> {
    const [Destinataires, association, MessagerieReglee, Historique] =
      await Promise.all([
        this.destinataires(dto),
        this.parametres.lireAssociation(),
        this.messagerie.estReglee(),
        this.historique(),
      ]);
    const Messages = regrouperParAdresse(Destinataires).length;
    return {
      MessagerieReglee,
      Association: association.Nom ?? '',
      Signature: await this.messagerie.signature(association.Nom),
      TexteInformation: await this.texteInformation(),
      ...(await this.messagerie.copieProposee()),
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
    dto: ListerMembresDto,
    demande: {
      Objet: string;
      Texte: string;
      Membres?: string[];
      CopieAssociation?: boolean;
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
      CopieAssociation: demande.CopieAssociation,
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

  /** Membres de la liste, avec l'adresse où les joindre (la leur, sinon celle du membre « Facturation à »). */
  private async destinataires(dto: ListerMembresDto): Promise<Destinataire[]> {
    const membres = await this.prisma.membres.findMany({
      ...this.membres.selection(dto),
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
      },
    });

    return membres.map((m) => {
      const propre = m.allContacts[0]?.Coordonnee ?? '';
      const payeur =
        !propre &&
        m.billTo &&
        m.billTo.PK_UUID !== m.PK_UUID &&
        !m.billTo.DateSuppression
          ? m.billTo
          : null;
      return {
        MembreUUID: m.PK_UUID,
        Nom: nomComplet(m),
        Email: propre || payeur?.allContacts[0]?.Coordonnee || '',
        EmailDe: payeur?.allContacts[0] ? nomComplet(payeur) : null,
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
