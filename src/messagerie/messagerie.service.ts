import { BadGatewayException, Injectable } from '@nestjs/common';
import { MailError, Mailer } from '@nestjs/mail';
import { ParametresMessagerieService } from './parametres-messagerie.service';

@Injectable()
export class MessagerieService {
  constructor(
    private readonly mailer: Mailer,
    private readonly parametres: ParametresMessagerieService,
  ) {}

  async estReglee(): Promise<boolean> {
    return (await this.parametres.lirePublic()) !== null;
  }

  /** Envoie un message texte depuis l'adresse réglée dans la fiche Messagerie. */
  async envoyer(
    destinataire: string,
    sujet: string,
    texte: string,
    essais: number | false = 3,
  ): Promise<void> {
    const { Expediteur, NomExpediteur } = await this.parametres.lirePourEnvoi();
    await this.mailer.send({
      from: { address: Expediteur, name: NomExpediteur || undefined },
      to: destinataire,
      subject: sujet,
      text: texte,
      retry: essais,
    });
  }

  /** Un seul essai, avec l'erreur du serveur SMTP en retour (502). */
  async tester(destinataire: string): Promise<void> {
    try {
      await this.envoyer(
        destinataire,
        'Test de la messagerie',
        'La messagerie de Simply Asso est correctement réglée.',
        false,
      );
    } catch (erreur) {
      if (erreur instanceof MailError) {
        throw new BadGatewayException(`Échec de l'envoi : ${erreur.message}`);
      }

      throw erreur;
    }
  }
}
