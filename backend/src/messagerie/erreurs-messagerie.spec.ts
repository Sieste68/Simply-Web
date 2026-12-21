import {
  MailConnectionError,
  MailMessageError,
  MailRecipientsRejectedError,
  MailSmtpError,
  MailTimeoutError,
} from '@nestjs/mail';
import { expliquerErreur } from './erreurs-messagerie';

describe("Explication des échecs d'envoi", () => {
  const connexion = (code: string, message = 'échec') =>
    new MailConnectionError(message, { permanent: false, cause: { code } });
  const refus = new MailRecipientsRejectedError([
    { address: 'a@b.fr', code: 550, response: 'relay denied' },
  ]);

  it.each([
    [
      new MailSmtpError('AUTH', { code: 535, text: 'bad' }),
      true,
      'Identifiant',
    ],
    [
      new MailSmtpError('MAIL FROM', { code: 553, text: 'no' }),
      true,
      'expédition',
    ],
    [
      new MailSmtpError('MAIL FROM', { code: 530, text: 'no' }),
      false,
      'aucun identifiant',
    ],
    [
      new MailSmtpError('DATA', { code: 451, text: 'later' }),
      true,
      'plus tard',
    ],
    [refus, false, 'aucun identifiant'],
    [refus, true, 'destinataire'],
    [new MailTimeoutError('connect', 10_000), true, 'ne répond pas'],
    [connexion('ENOTFOUND'), true, 'introuvable'],
    [connexion('ECONNREFUSED'), true, 'port'],
    [connexion('DEPTH_ZERO_SELF_SIGNED_CERT'), true, 'certificat'],
    [connexion('', "doesn't offer STARTTLS"), true, 'sécurisée'],
    [connexion('ECONNRESET'), true, 'connexion'],
  ])('%s', (erreur, avecIdentifiant, attendu) => {
    expect(expliquerErreur(erreur, avecIdentifiant)).toContain(attendu);
  });

  it("n'invente rien pour une erreur inconnue", () => {
    expect(expliquerErreur(new MailMessageError('to', 'x'), true)).toBeNull();
  });
});
