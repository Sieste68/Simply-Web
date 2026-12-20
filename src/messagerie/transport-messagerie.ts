import { Injectable } from '@nestjs/common';
import { MailTransport, SmtpTransport } from '@nestjs/mail';
import type {
  MailMessage,
  MailTransportResult,
  MailTransportSendOptions,
} from '@nestjs/mail';
import { ParametresMessagerieService } from './parametres-messagerie.service';

/**
 * Envoi SMTP avec les réglages de la fiche Messagerie, relus à chaque envoi.
 * TLS direct sur le port 465, STARTTLS obligatoire sur les autres.
 */
@Injectable()
export class TransportMessagerie extends MailTransport {
  constructor(private readonly parametres: ParametresMessagerieService) {
    super();
  }

  async send(
    message: MailMessage,
    options: MailTransportSendOptions,
  ): Promise<MailTransportResult> {
    const reglages = await this.parametres.lirePourEnvoi();
    const smtp = new SmtpTransport({
      host: reglages.Hote,
      port: reglages.Port,
      auth: reglages.Utilisateur
        ? { user: reglages.Utilisateur, pass: reglages.MotDePasse }
        : undefined,
      timeouts: { connect: '10s', greeting: '10s', command: '20s' },
    });

    try {
      return await smtp.send(message, options);
    } finally {
      await smtp.close();
    }
  }
}
