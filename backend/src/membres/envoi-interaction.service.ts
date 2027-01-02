import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { FichiersService } from '../fichiers/fichiers.service';
import { decouperNom } from '../fichiers/fichiers.regles';
import { TAILLE_PIECES_MAX } from '../messagerie/envoi-serie.regles';
import type { PieceRecue } from '../messagerie/envoi-serie.service';
import { MessagerieService } from '../messagerie/messagerie.service';
import { ParametresService } from '../parametres/parametres.service';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import type { DocumentJoint } from './documents-interaction.service';
import { DocumentsInteractionService } from './documents-interaction.service';
import { InteractionsService } from './interactions.service';
import {
  aujourdhui,
  ecrireDate,
  emailEnvoi,
  lireDate,
  nomComplet,
} from './membres.regles';

/** Adresse connue pour la fiche : les siennes, puis celles de son « Associé à » et de son « Facturation à ». */
export interface AdresseConnue {
  Adresse: string;
  /** Nom de la fiche qui porte cette adresse. */
  De: string;
}

export interface EnvoiInteraction {
  PK_UUID: string;
  Date: string | null;
  /** Secondes depuis minuit. */
  Heure: number | null;
  Destinataire: string;
  Objet: string;
  NbPJ: number;
}

export interface PreparationEnvoiInteraction {
  /** Faux : rien ne peut partir tant que Paramètres, Messagerie n'est pas rempli. */
  MessagerieReglee: boolean;
  /** Adresse proposée : celle de la fiche, à défaut de son « Associé à », sinon de son « Facturation à » ; vide si aucune. */
  Destinataire: string;
  Adresses: AdresseConnue[];
  /** Sujet de l'interaction. */
  Objet: string;
  /** « Bonjour, », lignes à écrire, puis la signature de l'association. */
  Texte: string;
  /** Pièces jointes de l'interaction, à cocher. */
  Documents: DocumentJoint[];
  CopieAssociation: boolean;
  EmailAssociation: string;
  /** E-mails déjà envoyés depuis cette interaction, du plus récent au plus ancien. */
  Envois: EnvoiInteraction[];
}

export interface DemandeEnvoiInteraction {
  Destinataire: string;
  Objet: string;
  Texte: string;
  /** Pièces jointes de l'interaction à joindre. */
  Documents: string[];
  /** Absente : réglage par défaut de Paramètres, Messagerie. */
  CopieAssociation?: boolean;
}

const MAILS = {
  where: { Nature: { startsWith: 'Mail' } },
  select: { Coordonnee: true },
  orderBy: [{ Principal: 'desc' as const }, { PK_UUID: 'asc' as const }],
};
const LIEN = {
  select: {
    PK_UUID: true,
    Nom: true,
    Prenom: true,
    Entreprise: true,
    DateSuppression: true,
    allContacts: { ...MAILS, take: 1 },
  },
};

/**
 * E-mail à la personne depuis une de ses interactions (demandé le 02/01/2027) : pièces jointes de l'interaction à
 * cocher, nouveaux fichiers à glisser (enregistrés aussi dans l'interaction), copie cachée à l'association au choix.
 * Un seul essai, trace dans `Messages` (`RefUUID` = interaction) et une ligne ajoutée au commentaire de l'interaction.
 */
@Injectable()
export class EnvoiInteractionService {
  private readonly journal = new Logger(EnvoiInteractionService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly fichiers: FichiersService,
    private readonly interactions: InteractionsService,
    private readonly documents: DocumentsInteractionService,
    private readonly messagerie: MessagerieService,
    private readonly parametres: ParametresService,
  ) {}

  async preparer(
    id: string,
    idInteraction: string,
  ): Promise<PreparationEnvoiInteraction> {
    await this.interactions.exiger(id, idInteraction);
    const [membre, interaction, Documents, association, MessagerieReglee] =
      await Promise.all([
        this.prisma.membres.findUniqueOrThrow({
          where: { PK_UUID: id },
          select: {
            PK_UUID: true,
            Nom: true,
            Prenom: true,
            Entreprise: true,
            allContacts: MAILS,
            billTo: LIEN,
            FamilleToMembres: LIEN,
          },
        }),
        this.prisma.interactions.findUniqueOrThrow({
          where: { PK_UUID: idInteraction },
          select: { Sujet: true },
        }),
        this.documents.lister(id, idInteraction),
        this.parametres.lireAssociation(),
        this.messagerie.estReglee(),
      ]);
    const copie = await this.messagerie.copieProposee();

    // Les siennes, puis l'adresse principale de l'« Associé à » et du « Facturation à » ; sans doublon
    const Adresses: AdresseConnue[] = [];
    const ajouter = (Adresse: string | undefined, De: string) => {
      if (
        Adresse &&
        !Adresses.some((a) => a.Adresse.toLowerCase() === Adresse.toLowerCase())
      ) {
        Adresses.push({ Adresse, De });
      }
    };
    membre.allContacts.forEach((c) =>
      ajouter(c.Coordonnee, nomComplet(membre)),
    );
    for (const lien of [membre.FamilleToMembres, membre.billTo]) {
      if (lien && lien.PK_UUID !== id && !lien.DateSuppression) {
        ajouter(lien.allContacts[0]?.Coordonnee, nomComplet(lien));
      }
    }

    return {
      MessagerieReglee,
      Destinataire: emailEnvoi(membre).Email,
      Adresses,
      Objet: interaction.Sujet,
      Texte: `Bonjour,\n\n\n\n${await this.messagerie.signature(association.Nom)}`,
      Documents,
      ...copie,
      Envois: await this.lister(idInteraction),
    };
  }

  /** Renvoie les envois à jour. Une erreur du serveur de messagerie est rendue telle quelle (502) : rien n'est parti. */
  async envoyer(
    id: string,
    idInteraction: string,
    demande: DemandeEnvoiInteraction,
    pieces: PieceRecue[],
  ): Promise<EnvoiInteraction[]> {
    await this.interactions.exiger(id, idInteraction);
    // Contrôlée avant tout enregistrement : une copie impossible ne laisse rien
    const copie = await this.messagerie.adresseCopie(demande.CopieAssociation);

    const existants = await this.prisma.documents.findMany({
      where: { RefUUID: idInteraction },
      select: { PK_UUID: true, Nom: true, Extension: true, Doc: true },
    });
    const choisis = [...new Set(demande.Documents)].map((idDocument) => {
      const document = existants.find((d) => d.PK_UUID === idDocument);

      if (!document?.Doc) {
        throw new BadRequestException(
          "Une pièce jointe cochée n'appartient pas à cette interaction",
        );
      }

      return document;
    });

    // Nouveaux fichiers : enregistrés dans l'interaction, donc jamais sous un nom déjà pris
    const noms = new Set(
      existants.map((d) => (d.Nom + d.Extension).toLowerCase()),
    );
    for (const piece of pieces) {
      if (!piece.buffer.length) {
        throw new BadRequestException(
          `Le fichier « ${piece.originalname} » est vide`,
        );
      }

      const { Nom, Extension } = decouperNom(piece.originalname);
      const nom = (Nom + Extension).toLowerCase();

      if (noms.has(nom)) {
        throw new ConflictException(
          `« ${Nom}${Extension} » est déjà joint à l'interaction : cochez-le plutôt que de le déposer de nouveau`,
        );
      }

      noms.add(nom);
    }

    const lus = await Promise.all(
      choisis.map(async (d) => ({
        filename: d.Nom + d.Extension,
        content: await this.fichiers.lire(d.Doc ?? ''),
      })),
    );
    const jointes = [
      ...lus,
      ...pieces.map((p) => {
        const { Nom, Extension } = decouperNom(p.originalname);
        return { filename: Nom + Extension, content: p.buffer };
      }),
    ];
    const taille = jointes.reduce((t, p) => t + p.content.length, 0);

    if (taille > TAILLE_PIECES_MAX) {
      throw new BadRequestException(
        'Pièces jointes trop lourdes : 10 Mo au total au plus',
      );
    }

    for (const piece of pieces) {
      await this.documents.ajouter(id, idInteraction, piece, false);
    }

    const PK_UUID = nouvelUuid();
    const heure = new Date();
    const secondes =
      heure.getHours() * 3600 + heure.getMinutes() * 60 + heure.getSeconds();

    // Noté avant l'envoi : jamais de message parti sans trace
    await this.prisma.$transaction([
      this.prisma.messages.create({
        data: {
          PK_UUID,
          MembreUUID: id,
          RefUUID: idInteraction,
          ObjetMessage: demande.Objet,
          Texte: demande.Texte,
          DateEnvoi: lireDate(aujourdhui()),
          HeureEnvoi: secondes,
          NbPJ: jointes.length,
        },
      }),
      this.prisma.destinataires.create({
        data: {
          PK_UUID: nouvelUuid(),
          MembreUUID: id,
          MessageUUID: PK_UUID,
          Adresse: demande.Destinataire,
        },
      }),
    ]);

    try {
      await this.messagerie.envoyerUneFois(
        demande.Destinataire,
        demande.Objet,
        demande.Texte,
        jointes,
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
      await this.noterDansInteraction(
        idInteraction,
        demande,
        jointes.map((j) => j.filename),
        heure,
      );
    } catch (erreur) {
      // Message parti : une erreur ferait croire le contraire et l'envoyer deux fois
      this.journal.error(
        `Envoi réalisé mais non noté en entier : ${PK_UUID}`,
        erreur,
      );
    }

    return this.lister(idInteraction);
  }

  /** Une ligne à la fin du commentaire : date, heure, adresse, objet, pièces jointes. */
  private async noterDansInteraction(
    idInteraction: string,
    demande: DemandeEnvoiInteraction,
    pieces: string[],
    heure: Date,
  ): Promise<void> {
    const [a, m, j] = aujourdhui().split('-');
    const hm = `${String(heure.getHours()).padStart(2, '0')}:${String(heure.getMinutes()).padStart(2, '0')}`;
    const ligne =
      `E-mail envoyé le ${j}/${m}/${a} à ${hm} à ${demande.Destinataire} : « ${demande.Objet} »` +
      (pieces.length ? ` (pièces jointes : ${pieces.join(', ')})` : '');
    const { Commentaire } = await this.prisma.interactions.findUniqueOrThrow({
      where: { PK_UUID: idInteraction },
      select: { Commentaire: true },
    });
    await this.prisma.interactions.update({
      where: { PK_UUID: idInteraction },
      data: {
        Commentaire: Commentaire?.trim()
          ? `${Commentaire.trimEnd()}\n\n${ligne}`
          : ligne,
      },
    });
  }

  private async lister(idInteraction: string): Promise<EnvoiInteraction[]> {
    const messages = await this.prisma.messages.findMany({
      where: { RefUUID: idInteraction, EnvoiRealise: true },
      select: {
        PK_UUID: true,
        DateEnvoi: true,
        HeureEnvoi: true,
        ObjetMessage: true,
        NbPJ: true,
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
      NbPJ: m.NbPJ ?? 0,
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
      this.journal.error(`Trace d'envoi à effacer : ${PK_UUID}`, erreur);
    }
  }
}
