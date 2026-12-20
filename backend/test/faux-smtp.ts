import { AddressInfo, createServer, Server, Socket } from 'node:net';

export interface MessageRecu {
  auth: string;
  destinataires: string[];
  contenu: string;
}

/** Serveur SMTP minimal pour les tests : garde les messages en mémoire. */
export class FauxSmtp {
  readonly messages: MessageRecu[] = [];
  refuserAuth = false;
  private readonly serveur: Server = createServer((s) => this.dialoguer(s));

  async demarrer(): Promise<number> {
    await new Promise<void>((ok) => this.serveur.listen(0, '127.0.0.1', ok));
    return (this.serveur.address() as AddressInfo).port;
  }

  async arreter(): Promise<void> {
    await new Promise((ok) => this.serveur.close(ok));
  }

  private dialoguer(socket: Socket): void {
    let tampon = '';
    let donnees = false;
    let message: MessageRecu = { auth: '', destinataires: [], contenu: '' };
    const repondre = (ligne: string) => socket.write(`${ligne}\r\n`);
    socket.on('error', () => socket.destroy());
    repondre('220 faux ESMTP');
    socket.on('data', (morceau) => {
      tampon += morceau.toString('utf8');

      for (;;) {
        const fin = tampon.indexOf(donnees ? '\r\n.\r\n' : '\r\n');

        if (fin < 0) {
          return;
        }

        const ligne = tampon.slice(0, fin);
        tampon = tampon.slice(fin + (donnees ? 5 : 2));

        if (donnees) {
          donnees = false;
          this.messages.push({ ...message, contenu: ligne });
          message = { ...message, destinataires: [] };
          repondre('250 OK');
        } else if (/^EHLO/i.test(ligne)) {
          repondre('250-faux\r\n250 AUTH PLAIN');
        } else if (/^AUTH PLAIN /i.test(ligne)) {
          message.auth = Buffer.from(ligne.slice(11), 'base64').toString('utf8');
          repondre(this.refuserAuth ? '535 Identifiants refuses' : '235 OK');
        } else if (/^RCPT TO:/i.test(ligne)) {
          message.destinataires.push(/<(.*?)>/.exec(ligne)?.[1] ?? '');
          repondre('250 OK');
        } else if (/^DATA/i.test(ligne)) {
          donnees = true;
          repondre('354 OK');
        } else if (/^QUIT/i.test(ligne)) {
          repondre('221 Au revoir');
          socket.end();
        } else {
          repondre('250 OK');
        }
      }
    });
  }
}
