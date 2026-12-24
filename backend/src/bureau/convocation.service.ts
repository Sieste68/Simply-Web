import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  PayloadTooLargeException,
} from '@nestjs/common';
import type { MailAttachmentInput } from '@nestjs/mail';
import {
  aujourdhui,
  ecrireDate,
  lireDate,
  nomComplet,
} from '../membres/membres.regles';
import { MessagerieService } from '../messagerie/messagerie.service';
import { ParametresService } from '../parametres/parametres.service';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import {
  attenteAvant,
  type Convoque,
  dureeEstimee,
  ECHECS_DE_SUITE_MAX,
  type Envoi,
  JETON_RYTHME,
  messageEchec,
  type Population,
  regrouperParAdresse,
  type Rythme,
  TAILLE_PIECES_MAX,
} from './convocation.regles';
import { libelleFonction, rangFonction } from './fonctions';

/** Pièce jointe reçue en mémoire (multipart). */
export interface PieceRecue {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
}

export interface Echec {
  Adresse: string;
  /** Membres qui partagent cette adresse. */
  Noms: string;
  Message: string;
}

/** Envoi en cours ou dernier envoi depuis le démarrage du serveur (gardé en mémoire). */
export interface EtatConvocation {
  /** `aucun` : rien depuis le démarrage ; `interrompu` : trop d'échecs de suite. */
  Etape: 'aucun' | 'envoi' | 'termine' | 'arrete' | 'interrompu';
  MandatUUID: string | null;
  Objet: string;
  /** Nombre de messages (un par adresse). */
  Total: number;
  Fait: number;
  Reussis: number;
  Echecs: Echec[];
  /** Pause longue en cours : fin prévue (ISO), sinon null. */
  PauseJusqua: string | null;
}

export interface ConvocationPassee {
  PK_UUID: string;
  Date: string | null;
  /** En secondes depuis minuit. */
  Heure: number | null;
  Objet: string;
  PiecesJointes: number;
  /** Membres atteints (une adresse partagée compte pour chacun). */
  Envoyes: number;
  Echecs: number;
}

export interface PreparationConvocation {
  /** Faux : rien ne peut partir tant que Paramètres, Messagerie n'est pas rempli. */
  MessagerieReglee: boolean;
  /** Nom de l'association, pour le modèle de message. */
  Association: string;
  Convoques: Convoque[];
  /** Messages à envoyer (un par adresse) et durée estimée, en secondes. */
  Messages: number;
  DureeSecondes: number;
  Historique: ConvocationPassee[];
  Etat: EtatConvocation;
}

export interface DemandeConvocation {
  Population: Population;
  Inactifs: boolean;
  Objet: string;
  Texte: string;
  /** Personnes retenues (parmi celles de la population) ; absent : toutes celles qui ont une adresse. */
  Membres?: string[];
}

const ETAT_VIDE: EtatConvocation = {
  Etape: 'aucun',
  MandatUUID: null,
  Objet: '',
  Total: 0,
  Fait: 0,
  Reussis: 0,
  Echecs: [],
  PauseJusqua: null,
};

const MAIL_PRINCIPAL = {
  where: { Nature: { startsWith: 'Mail' } },
  select: { Coordonnee: true },
  orderBy: [{ Principal: 'desc' as const }, { PK_UUID: 'asc' as const }],
  take: 1,
};

/**
 * Convocation par e-mail à une réunion du bureau ou à une assemblée générale (absente de 4D, demandée le 24/12/2026).
 * Un message par adresse, au rythme de l'envoi groupé des reçus ; envoi en arrière-plan, un seul à la fois.
 */
@Injectable()
export class ConvocationService {
  private readonly journal = new Logger(ConvocationService.name);
  private etatCourant: EtatConvocation = ETAT_VIDE;
  private arretDemande = false;
  private reveiller: (() => void) | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
    private readonly messagerie: MessagerieService,
    @Inject(JETON_RYTHME) private readonly rythme: Rythme,
  ) {}

  etat(): EtatConvocation {
    return { ...this.etatCourant, Echecs: [...this.etatCourant.Echecs] };
  }

  async preparer(
    id: string,
    population: Population,
    inactifs: boolean,
  ): Promise<PreparationConvocation> {
    await this.exigerMandat(id);
    const [Convoques, association, MessagerieReglee, Historique] =
      await Promise.all([
        this.convoques(id, population, inactifs),
        this.parametres.lireAssociation(),
        this.messagerie.estReglee(),
        this.historique(id),
      ]);
    const Messages = regrouperParAdresse(Convoques).length;
    return {
      MessagerieReglee,
      Association: association.Nom ?? '',
      Convoques,
      Messages,
      DureeSecondes: Math.ceil(dureeEstimee(Messages, this.rythme) / 1000),
      Historique,
      Etat: this.etat(),
    };
  }

  /** Lance l'envoi en arrière-plan ; l'avancement se lit avec `etat`. */
  async lancer(
    id: string,
    demande: DemandeConvocation,
    pieces: PieceRecue[],
  ): Promise<EtatConvocation> {
    if (this.etatCourant.Etape === 'envoi') {
      throw new ConflictException(
        'Une convocation est déjà en cours d’envoi : attendez la fin ou arrêtez-la',
      );
    }

    await this.exigerMandat(id);

    if (!(await this.messagerie.estReglee())) {
      throw new ConflictException(
        'La messagerie n’est pas réglée (Paramètres, Messagerie) : rien ne peut partir',
      );
    }

    const taille = pieces.reduce((t, p) => t + p.buffer.length, 0);

    if (taille > TAILLE_PIECES_MAX) {
      throw new PayloadTooLargeException(
        'Les pièces jointes dépassent 10 Mo au total',
      );
    }

    let convoques = await this.convoques(
      id,
      demande.Population,
      demande.Inactifs,
    );

    if (demande.Membres) {
      const retenus = new Set(demande.Membres);
      convoques = convoques.filter((c) => retenus.has(c.MembreUUID));
    }

    const envois = regrouperParAdresse(convoques);

    if (envois.length === 0) {
      throw new BadRequestException(
        'Aucune personne retenue n’a d’adresse e-mail : rien à envoyer',
      );
    }

    const PK_UUID = nouvelUuid();
    const heure = new Date();
    await this.prisma.messages.create({
      data: {
        PK_UUID,
        MembreUUID: null,
        RefUUID: id,
        ObjetMessage: demande.Objet,
        Texte: demande.Texte,
        DateEnvoi: lireDate(aujourdhui()),
        HeureEnvoi:
          heure.getHours() * 3600 +
          heure.getMinutes() * 60 +
          heure.getSeconds(),
        NbPJ: pieces.length,
      },
    });

    this.arretDemande = false;
    this.etatCourant = {
      ...ETAT_VIDE,
      Etape: 'envoi',
      MandatUUID: id,
      Objet: demande.Objet,
      Total: envois.length,
      Echecs: [],
    };
    const jointes: MailAttachmentInput[] = pieces.map((p) => ({
      filename: p.originalname,
      content: p.buffer,
      contentType: p.mimetype || 'application/octet-stream',
    }));
    void this.envoyerTous(PK_UUID, demande, envois, jointes).catch(
      (erreur: unknown) => {
        // Erreur imprévue (base indisponible) : l'envoi s'arrête, l'état le dit
        this.journal.error('Convocation interrompue', erreur);
        this.etatCourant = {
          ...this.etatCourant,
          Etape: 'interrompu',
          PauseJusqua: null,
        };
      },
    );
    return this.etat();
  }

  /** Demande l'arrêt : le message en cours finit de partir, les suivants ne partent pas. */
  arreter(): EtatConvocation {
    if (this.etatCourant.Etape === 'envoi') {
      this.arretDemande = true;
      this.reveiller?.();
    }

    return this.etat();
  }

  private async envoyerTous(
    MessageUUID: string,
    demande: DemandeConvocation,
    envois: Envoi[],
    jointes: MailAttachmentInput[],
  ): Promise<void> {
    let echecsDeSuite = 0;

    for (const [rang, envoi] of envois.entries()) {
      const attente = attenteAvant(rang, this.rythme);

      if (attente > 0) {
        this.etatCourant.PauseJusqua =
          attente >= this.rythme.pauseLot
            ? new Date(Date.now() + attente).toISOString()
            : null;
        await this.attendre(attente);
        this.etatCourant.PauseJusqua = null;
      }

      if (this.arretDemande) {
        this.etatCourant.Etape = 'arrete';
        return;
      }

      let echec: string | null = null;

      try {
        await this.messagerie.envoyerUneFois(
          envoi.Adresse,
          demande.Objet,
          demande.Texte,
          jointes,
        );
      } catch (erreur) {
        echec = messageEchec(erreur);
      }

      await this.prisma.destinataires.createMany({
        data: envoi.Membres.map((m) => ({
          PK_UUID: nouvelUuid(),
          MembreUUID: m.MembreUUID,
          MessageUUID,
          Adresse: envoi.Adresse,
          onError: echec !== null,
        })),
      });
      this.etatCourant.Fait++;

      if (echec === null) {
        echecsDeSuite = 0;
        this.etatCourant.Reussis++;

        if (this.etatCourant.Reussis === 1) {
          await this.prisma.messages.update({
            where: { PK_UUID: MessageUUID },
            data: { EnvoiRealise: true },
          });
        }
      } else {
        echecsDeSuite++;
        this.etatCourant.Echecs.push({
          Adresse: envoi.Adresse,
          Noms: envoi.Membres.map((m) => m.Nom).join(', '),
          Message: echec,
        });

        if (echecsDeSuite >= ECHECS_DE_SUITE_MAX) {
          this.etatCourant.Etape = 'interrompu';
          return;
        }
      }
    }

    this.etatCourant.Etape = 'termine';
  }

  /** Attente interrompue par une demande d'arrêt. */
  private attendre(ms: number): Promise<void> {
    return new Promise((fini) => {
      const minuterie = setTimeout(fin, ms);

      function fin() {
        clearTimeout(minuterie);
        fini();
      }

      this.reveiller = () => {
        this.reveiller = null;
        fin();
      };
    });
  }

  /** Personnes de la population, avec leur adresse ; triées comme à l'écran. */
  private async convoques(
    id: string,
    population: Population,
    inactifs: boolean,
  ): Promise<Convoque[]> {
    // Fonction de chaque personne du mandat, rappelée aussi pour une assemblée
    const fonctions = new Map<string, string>();
    const personnes = await this.prisma.cA_Membres.findMany({
      where: { CA_UUID: id, MembreUUID: { not: null } },
      select: { MembreUUID: true, Fonction: true },
    });

    for (const p of personnes) {
      fonctions.set(p.MembreUUID!, p.Fonction ?? '');
    }

    const membres = await this.prisma.membres.findMany({
      where:
        population === 'bureau'
          ? { PK_UUID: { in: [...fonctions.keys()] }, DateSuppression: null }
          : {
              DateSuppression: null,
              EstUnProspect: false,
              DateSortie: null,
              ...(!inactifs && { Actif: true }),
            },
      select: {
        PK_UUID: true,
        Nom: true,
        Prenom: true,
        Entreprise: true,
        Civilite: true,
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
      orderBy: [{ Nom: 'asc' }, { Prenom: 'asc' }],
    });

    const convoques = membres.map((m) => {
      const propre = m.allContacts[0]?.Coordonnee ?? '';
      const payeur =
        !propre &&
        m.billTo &&
        m.billTo.PK_UUID !== m.PK_UUID &&
        !m.billTo.DateSuppression
          ? m.billTo
          : null;
      const fonction = fonctions.get(m.PK_UUID) ?? '';
      return {
        MembreUUID: m.PK_UUID,
        Nom: nomComplet(m),
        Fonction: fonction
          ? libelleFonction(fonction, m.Civilite ? 'Monsieur' : 'Madame')
          : '',
        Email: propre || payeur?.allContacts[0]?.Coordonnee || '',
        EmailDe: payeur?.allContacts[0] ? nomComplet(payeur) : null,
        rang: fonction ? rangFonction(fonction) : Number.MAX_SAFE_INTEGER,
      };
    });

    if (population === 'bureau') {
      convoques.sort((a, b) => a.rang - b.rang);
    }

    return convoques.map(({ rang: _rang, ...c }) => c);
  }

  private async historique(id: string): Promise<ConvocationPassee[]> {
    const messages = await this.prisma.messages.findMany({
      where: { RefUUID: id },
      select: {
        PK_UUID: true,
        DateEnvoi: true,
        HeureEnvoi: true,
        ObjetMessage: true,
        NbPJ: true,
        allDestinataires: { select: { onError: true } },
      },
      orderBy: [{ DateEnvoi: 'desc' }, { HeureEnvoi: 'desc' }],
    });
    return messages.map((m) => ({
      PK_UUID: m.PK_UUID,
      Date: m.DateEnvoi && ecrireDate(m.DateEnvoi),
      Heure: m.HeureEnvoi,
      Objet: m.ObjetMessage,
      PiecesJointes: m.NbPJ,
      Envoyes: m.allDestinataires.filter((d) => !d.onError).length,
      Echecs: m.allDestinataires.filter((d) => d.onError).length,
    }));
  }

  private async exigerMandat(id: string): Promise<void> {
    const mandat = await this.prisma.cA.findUnique({
      where: { PK_UUID: id },
      select: { PK_UUID: true },
    });

    if (!mandat) {
      throw new NotFoundException('Mandat introuvable');
    }
  }
}
