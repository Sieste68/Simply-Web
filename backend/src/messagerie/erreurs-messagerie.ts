import {
  MailConnectionError,
  MailError,
  MailRecipientsRejectedError,
  MailSmtpError,
  MailTimeoutError,
} from '@nestjs/mail';

/** Cause probable d'un échec d'envoi, et quoi corriger ; null si elle n'est pas connue. */
export function expliquerErreur(
  erreur: MailError,
  avecIdentifiant: boolean,
): string | null {
  if (erreur instanceof MailRecipientsRejectedError) {
    return avecIdentifiant
      ? "Le serveur refuse l'adresse du destinataire : la vérifier."
      : "Le serveur refuse d'envoyer à cette adresse, sans doute parce qu'aucun identifiant n'est réglé : saisir l'identifiant et le mot de passe du compte (Paramètres, Messagerie).";
  }

  if (erreur instanceof MailSmtpError) {
    if (erreur.command.startsWith('AUTH')) {
      return "Identifiant ou mot de passe refusé. Beaucoup de fournisseurs, dont Gmail, exigent un « mot de passe d'application » à la place du mot de passe habituel. Chez Free, le « SMTP authentifié » doit d'abord être activé.";
    }

    if (!avecIdentifiant) {
      return "Le serveur refuse l'envoi, sans doute parce qu'aucun identifiant n'est réglé : saisir l'identifiant et le mot de passe du compte (Paramètres, Messagerie).";
    }

    if (erreur.command === 'MAIL FROM') {
      return "Le serveur refuse l'adresse d'expédition : elle doit appartenir au compte utilisé (Paramètres, Messagerie).";
    }

    return erreur.permanent
      ? 'Le serveur a refusé le message.'
      : 'Le serveur refuse le message pour le moment : réessayer plus tard.';
  }

  if (erreur instanceof MailTimeoutError) {
    return "Le serveur ne répond pas : vérifier son nom et le port (465 ou 587), et que le réseau autorise l'envoi.";
  }

  if (erreur instanceof MailConnectionError) {
    const code = (erreur.cause as { code?: string } | undefined)?.code ?? '';

    if (['ENOTFOUND', 'EAI_AGAIN'].includes(code)) {
      return 'Serveur introuvable : vérifier son nom et la connexion à Internet.';
    }

    if (code === 'ECONNREFUSED') {
      return 'Connexion refusée : vérifier le port (465 ou 587).';
    }

    if (/CERT|SELF_SIGNED|ISSUER/.test(code)) {
      return "Le certificat de sécurité du serveur n'est pas valable : vérifier le nom du serveur.";
    }

    if (/STARTTLS|AUTH/.test(erreur.message)) {
      return "Le serveur n'accepte pas une connexion sécurisée avec identifiant sur ce port : essayer 465 ou 587.";
    }

    return 'La connexion avec le serveur a échoué : vérifier son nom et le port (465 ou 587).';
  }

  return null;
}
