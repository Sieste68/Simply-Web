import { Injectable, NotFoundException } from '@nestjs/common';
import { ecrireDate, nomComplet } from '../membres/membres.regles';
import {
  type EtatSerie,
  EnvoiSerieService,
  type PieceRecue,
} from '../messagerie/envoi-serie.service';
import { MessagerieService } from '../messagerie/messagerie.service';
import { ParametresService } from '../parametres/parametres.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  type Convoque,
  dureeEstimee,
  type Population,
  regrouperParAdresse,
} from './convocation.regles';
import { libelleFonction, rangFonction } from './fonctions';

export type { Echec, PieceRecue } from '../messagerie/envoi-serie.service';

/** Envoi en cours ou dernier envoi depuis le démarrage du serveur ; `MandatUUID` : mandat d'une convocation. */
export type EtatConvocation = Omit<EtatSerie, 'Nature' | 'Ref'> & {
  MandatUUID: string | null;
};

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
  /** Signature réglée dans Paramètres, Messagerie, ou « Cordialement, » et le nom de l'association. */
  Signature: string;
  /** Copie cachée à l'association proposée (réglage par défaut) et son adresse (vide : impossible). */
  CopieAssociation: boolean;
  EmailAssociation: string;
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
  /** Copie cachée à l'association ; absente : réglage par défaut. */
  CopieAssociation?: boolean;
}

const MAIL_PRINCIPAL = {
  where: { Nature: { startsWith: 'Mail' } },
  select: { Coordonnee: true },
  orderBy: [{ Principal: 'desc' as const }, { PK_UUID: 'asc' as const }],
  take: 1,
};

/**
 * Convocation par e-mail à une réunion du bureau ou à une assemblée générale (absente de 4D, demandée le 24/12/2026).
 * Un message par adresse ; envoi par `EnvoiSerieService` (arrière-plan, un seul envoi à la fois avec le publipostage).
 */
@Injectable()
export class ConvocationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
    private readonly messagerie: MessagerieService,
    private readonly serie: EnvoiSerieService,
  ) {}

  etat(): EtatConvocation {
    const { Nature, Ref, ...etat } = this.serie.etat();
    return { ...etat, MandatUUID: Nature === 'convocation' ? Ref : null };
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
      Signature: await this.messagerie.signature(association.Nom),
      ...(await this.messagerie.copieProposee()),
      Convoques,
      Messages,
      DureeSecondes: Math.ceil(
        dureeEstimee(Messages, this.serie.rythme) / 1000,
      ),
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
    await this.serie.exigerLibre();
    await this.exigerMandat(id);
    let convoques = await this.convoques(
      id,
      demande.Population,
      demande.Inactifs,
    );

    if (demande.Membres) {
      const retenus = new Set(demande.Membres);
      convoques = convoques.filter((c) => retenus.has(c.MembreUUID));
    }

    await this.serie.lancer({
      Nature: 'convocation',
      Ref: id,
      Objet: demande.Objet,
      Texte: demande.Texte,
      Envois: regrouperParAdresse(convoques),
      Pieces: pieces,
      CopieAssociation: demande.CopieAssociation,
    });
    return this.etat();
  }

  /** Demande l'arrêt : le message en cours finit de partir, les suivants ne partent pas. */
  arreter(): EtatConvocation {
    this.serie.arreter('convocation');
    return this.etat();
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
