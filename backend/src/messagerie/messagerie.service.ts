import { BadGatewayException, Injectable } from '@nestjs/common';
import { MailError, Mailer } from '@nestjs/mail';
import type { MailAttachmentInput } from '@nestjs/mail';
import { expliquerErreur } from './erreurs-messagerie';
import { ParametresMessagerieService } from './parametres-messagerie.service';
import { lettreSignee, signatureMessages } from './signature';

@Injectable()
export class MessagerieService {
  constructor(
    private readonly mailer: Mailer,
    private readonly parametres: ParametresMessagerieService,
  ) {}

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
  ): Promise<void> {
    const { Expediteur, NomExpediteur } = await this.parametres.lirePourEnvoi();
    await this.mailer.send({
      from: { address: Expediteur, name: NomExpediteur || undefined },
      to: destinataire,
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
  ): Promise<void> {
    try {
      await this.envoyer(destinataire, sujet, texte, false, piecesJointes);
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
