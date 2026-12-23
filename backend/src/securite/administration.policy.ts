import type { ExecutionContext } from '@nestjs/common';
import { Policy } from '@nestjs/authorization';
import type { UtilisateurPublic } from '../utilisateurs/utilisateurs.service';

/**
 * Rôle administrateur (décidé le 23/12/2026).
 * Réservés aux administrateurs : utilisateurs, restauration, paramètres de l'association,
 * messagerie, sauvegardes, clé des sceaux et reçus fiscaux. Les autres routes restent ouvertes
 * à tout utilisateur connecté (`@Can.Anyone()` sur chaque contrôleur).
 * Le rôle est relu dans la base à chaque requête : un retrait vaut aussitôt.
 */
@Policy()
export class AdministrationPolicy {
  administrer(utilisateur: UtilisateurPublic | null): boolean {
    return utilisateur?.Administrateur === true;
  }

  /** Sa propre fiche ou son propre mot de passe ; celle des autres pour un administrateur. */
  gererUtilisateur(utilisateur: UtilisateurPublic | null, id: string): boolean {
    return (
      utilisateur !== null &&
      (utilisateur.Administrateur || utilisateur.PK_UUID === id)
    );
  }
}

/** Identifiant de l'utilisateur visé par la route (`:id`), pour `gererUtilisateur`. */
export const utilisateurVise = (contexte: ExecutionContext): [string] => [
  contexte.switchToHttp().getRequest<{ params: { id: string } }>().params.id,
];
