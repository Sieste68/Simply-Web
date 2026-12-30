import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  PayloadTooLargeException,
} from '@nestjs/common';
import type { MailAttachmentInput } from '@nestjs/mail';
import { aujourdhui, lireDate } from '../membres/membres.regles';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import {
  attenteAvant,
  ECHECS_DE_SUITE_MAX,
  type Envoi,
  grouperEnLots,
  type Lot,
  JETON_RYTHME,
  messageEchec,
  type Rythme,
  TAILLE_PIECES_MAX,
} from './envoi-serie.regles';
import { MessagerieService } from './messagerie.service';

/** Pièce jointe reçue en mémoire (multipart). */
export interface PieceRecue {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
}

export interface Echec {
  /** Adresses du message refusé (en copie cachée). */
  Adresse: string;
  /** Membres joints par ces adresses. */
  Noms: string;
  Message: string;
}

export type NatureSerie = 'convocation' | 'publipostage';

/** Envoi en cours ou dernier envoi depuis le démarrage du serveur (gardé en mémoire). */
export interface EtatSerie {
  /** `aucun` : rien depuis le démarrage ; `interrompu` : trop d'échecs de suite. */
  Etape: 'aucun' | 'envoi' | 'termine' | 'arrete' | 'interrompu';
  Nature: NatureSerie | null;
  /** Fiche d'origine (mandat d'une convocation), sinon null. */
  Ref: string | null;
  Objet: string;
  /** Nombre de messages (50 adresses au plus par message). */
  Total: number;
  Fait: number;
  Reussis: number;
  Echecs: Echec[];
  /** Pause longue en cours : fin prévue (ISO), sinon null. */
  PauseJusqua: string | null;
}

export interface DemandeSerie {
  Nature: NatureSerie;
  /** `Messages.RefUUID` de la trace (mandat d'une convocation), sinon null. */
  Ref: string | null;
  Objet: string;
  Texte: string;
  Envois: Envoi[];
  Pieces: PieceRecue[];
}

const ETAT_VIDE: EtatSerie = {
  Etape: 'aucun',
  Nature: null,
  Ref: null,
  Objet: '',
  Total: 0,
  Fait: 0,
  Reussis: 0,
  Echecs: [],
  PauseJusqua: null,
};

const NOMS: Record<NatureSerie, string> = {
  convocation: 'Une convocation',
  publipostage: 'Un e-mail aux membres',
};

/**
 * Envoi d'un même e-mail à une série d'adresses, en arrière-plan sur le serveur, au rythme de l'envoi groupé des reçus :
 * chaque message part à l'association, avec au plus 50 adresses en copie cachée.
 * **Un seul envoi à la fois**, toutes natures confondues (convocation, publipostage) : le rythme imposé au serveur de
 * messagerie reste le même. Trace : un `Messages`, un `Destinataires` par membre après chaque message.
 */
@Injectable()
export class EnvoiSerieService {
  private readonly journal = new Logger(EnvoiSerieService.name);
  private etatCourant: EtatSerie = ETAT_VIDE;
  private arretDemande = false;
  private reveiller: (() => void) | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly messagerie: MessagerieService,
    @Inject(JETON_RYTHME) readonly rythme: Rythme,
  ) {}

  etat(): EtatSerie {
    return { ...this.etatCourant, Echecs: [...this.etatCourant.Echecs] };
  }

  /** Refuse si un envoi est en cours, ou si la messagerie n'est pas réglée. */
  async exigerLibre(): Promise<void> {
    if (this.etatCourant.Etape === 'envoi') {
      throw new ConflictException(
        `${NOMS[this.etatCourant.Nature ?? 'convocation']} est déjà en cours d’envoi : attendez la fin ou arrêtez-le`,
      );
    }

    if (!(await this.messagerie.estReglee())) {
      throw new ConflictException(
        'La messagerie n’est pas réglée (Paramètres, Messagerie) : rien ne peut partir',
      );
    }
  }

  /** Lance l'envoi en arrière-plan ; l'avancement se lit avec `etat`. */
  async lancer(demande: DemandeSerie): Promise<EtatSerie> {
    await this.exigerLibre();
    const taille = demande.Pieces.reduce((t, p) => t + p.buffer.length, 0);

    if (taille > TAILLE_PIECES_MAX) {
      throw new PayloadTooLargeException(
        'Les pièces jointes dépassent 10 Mo au total',
      );
    }

    if (demande.Envois.length === 0) {
      throw new BadRequestException(
        'Aucune personne retenue n’a d’adresse e-mail : rien à envoyer',
      );
    }

    const association = await this.messagerie.adresseAssociationExigee();
    const lots = grouperEnLots(demande.Envois, this.rythme.adresses);

    // Vérifié de nouveau juste avant de partir : deux demandes simultanées
    if (this.etatCourant.Etape === 'envoi') {
      await this.exigerLibre();
    }

    this.arretDemande = false;
    this.etatCourant = {
      ...ETAT_VIDE,
      Etape: 'envoi',
      Nature: demande.Nature,
      Ref: demande.Ref,
      Objet: demande.Objet,
      Total: lots.length,
      Echecs: [],
    };

    const PK_UUID = nouvelUuid();
    const heure = new Date();

    try {
      await this.prisma.messages.create({
        data: {
          PK_UUID,
          MembreUUID: null,
          RefUUID: demande.Ref,
          ObjetMessage: demande.Objet,
          Texte: demande.Texte,
          DateEnvoi: lireDate(aujourdhui()),
          HeureEnvoi:
            heure.getHours() * 3600 +
            heure.getMinutes() * 60 +
            heure.getSeconds(),
          NbPJ: demande.Pieces.length,
        },
      });
    } catch (erreur) {
      this.etatCourant = ETAT_VIDE;
      throw erreur;
    }

    const jointes: MailAttachmentInput[] = demande.Pieces.map((p) => ({
      filename: p.originalname,
      content: p.buffer,
      contentType: p.mimetype || 'application/octet-stream',
    }));
    void this.envoyerTous(PK_UUID, demande, lots, jointes, association).catch(
      (erreur: unknown) => {
        // Erreur imprévue (base indisponible) : l'envoi s'arrête, l'état le dit
        this.journal.error('Envoi en série interrompu', erreur);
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
  arreter(nature: NatureSerie): EtatSerie {
    if (
      this.etatCourant.Etape === 'envoi' &&
      this.etatCourant.Nature === nature
    ) {
      this.arretDemande = true;
      this.reveiller?.();
    }

    return this.etat();
  }

  private async envoyerTous(
    MessageUUID: string,
    demande: DemandeSerie,
    lots: Lot[],
    jointes: MailAttachmentInput[],
    association: string,
  ): Promise<void> {
    let echecsDeSuite = 0;

    for (const [rang, lot] of lots.entries()) {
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
        // L'association en destinataire, les adresses du lot en copie cachée
        await this.messagerie.envoyerUneFois(
          association,
          demande.Objet,
          demande.Texte,
          jointes,
          lot.Adresses,
        );
      } catch (erreur) {
        echec = messageEchec(erreur);
      }

      await this.prisma.destinataires.createMany({
        data: lot.Envois.flatMap((envoi) =>
          envoi.Membres.map((m) => ({
            PK_UUID: nouvelUuid(),
            MembreUUID: m.MembreUUID,
            MessageUUID,
            Adresse: envoi.Adresse,
            onError: echec !== null,
          })),
        ),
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
          Adresse: lot.Adresses.join(', '),
          Noms: lot.Envois.flatMap((e) => e.Membres.map((m) => m.Nom)).join(
            ', ',
          ),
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
}
