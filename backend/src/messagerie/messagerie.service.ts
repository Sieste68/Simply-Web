import {
  BadGatewayException,
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { MailError, Mailer } from '@nestjs/mail';
import type { MailAttachmentInput } from '@nestjs/mail';
import { FichesXDataService } from '../parametres/fiches-xdata.service';
import { ASSOCIATION } from '../parametres/parametres.service';
import { expliquerErreur } from './erreurs-messagerie';
import { ParametresMessagerieService } from './parametres-messagerie.service';
import { lettreSignee, signatureMessages } from './signature';

@Injectable()
export class MessagerieService {
  constructor(
    private readonly mailer: Mailer,
    private readonly parametres: ParametresMessagerieService,
    private readonly fiches: FichesXDataService,
  ) {}

  /** Copie cachée proposée à l'écran d'envoi : réglage par défaut et adresse de l'association. */
  async copieProposee(): Promise<{
    CopieAssociation: boolean;
    EmailAssociation: string;
  }> {
    const [CopieAssociation, EmailAssociation] = await Promise.all([
      this.parametres.lireCopieParDefaut(),
      this.emailAssociation(),
    ]);
    return { CopieAssociation, EmailAssociation };
  }

  /**
   * Adresse de la copie cachée à l'association (demandée le 29/12/2026), ou undefined sans copie.
   * `demandee` absente : réglage par défaut de Paramètres, Messagerie. Copie demandée sans adresse : 400.
   */
  async adresseCopie(demandee?: boolean): Promise<string | undefined> {
    if (!(demandee ?? (await this.parametres.lireCopieParDefaut()))) {
      return undefined;
    }

    const adresse = await this.emailAssociation();

    if (!adresse) {
      throw new BadRequestException(
        "Copie à l'association impossible : son adresse e-mail n'est pas renseignée (Paramètres, Association)",
      );
    }

    return adresse;
  }

  /** Adresse de l'association, destinataire des envois groupés (convocation, e-mail aux membres) ; absente : 400. */
  async adresseAssociationExigee(): Promise<string> {
    const adresse = await this.emailAssociation();

    if (!adresse) {
      throw new BadRequestException(
        "Envoi impossible : l'adresse e-mail de l'association, destinataire de chaque message, n'est pas renseignée (Paramètres, Association)",
      );
    }

    return adresse;
  }

  async emailAssociation(): Promise<string> {
    const fiche = await this.fiches.lireObjet<{ Email?: string }>(ASSOCIATION);
    return fiche?.Email?.trim() ?? '';
  }

  async estReglee(): Promise<boolean> {
    return (await this.parametres.lirePublic()) !== null;
  }

  /** Signature des e-mails écrits par l'association, à placer dans le texte proposé. */
  async signature(nomAssociation: string | null | undefined): Promise<string> {
    return signatureMessages(
      await this.parametres.lireSignature(),
      nomAssociation,
    );
  }

  /** Lettre type suivie de la signature réglée (rien d'ajouté sans signature réglée). */
  async signerLettre(lettre: string): Promise<string> {
    return lettreSignee(lettre, await this.parametres.lireSignature());
  }

  /** Envoie un message texte depuis l'adresse réglée dans la fiche Messagerie. */
  async envoyer(
    destinataire: string,
    sujet: string,
    texte: string,
    essais: number | false = 3,
    attachments?: MailAttachmentInput[],
    copieCachee?: string | string[],
  ): Promise<void> {
    const { Expediteur, NomExpediteur } = await this.parametres.lirePourEnvoi();
    await this.mailer.send({
      from: { address: Expediteur, name: NomExpediteur || undefined },
      to: destinataire,
      ...(copieCachee ? { bcc: copieCachee } : {}),
      subject: sujet,
      text: texte,
      retry: essais,
      attachments,
    });
  }

  tester(destinataire: string): Promise<void> {
    return this.envoyerUneFois(
      destinataire,
      'Test de la messagerie',
      'La messagerie de Simply Asso Web est correctement réglée.',
    );
  }

  /** Un seul essai, avec l'erreur du serveur SMTP en retour (502) : jamais de message en double. */
  async envoyerUneFois(
    destinataire: string,
    sujet: string,
    texte: string,
    piecesJointes?: MailAttachmentInput[],
    copieCachee?: string | string[],
  ): Promise<void> {
    try {
      await this.envoyer(
        destinataire,
        sujet,
        texte,
        false,
        piecesJointes,
        copieCachee,
      );
    } catch (erreur) {
      if (erreur instanceof MailError) {
        const reglages = await this.parametres.lirePublic();
        const explication = expliquerErreur(erreur, !!reglages?.Utilisateur);
        throw new BadGatewayException(
          explication
            ? `Échec de l'envoi. ${explication}\nDétail technique : ${erreur.message}`
            : `Échec de l'envoi : ${erreur.message}`,
        );
      }

      throw erreur;
    }
  }
}
