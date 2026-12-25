import { lazy } from 'react';
import type { ComponentType } from 'react';

/** Marque d'un rechargement déjà tenté : jamais de boucle si le fichier manque vraiment. */
const RECHARGE = 'simplyasso-rechargement-module';

/**
 * Écran chargé à sa première ouverture (interface découpée en morceaux). Après une mise à jour, un onglet resté
 * ouvert demande des morceaux de l'ancienne version, qui n'existent plus : la page est alors rechargée une fois.
 */
export function differe<P extends object>(
  charger: () => Promise<ComponentType<P>>,
) {
  return lazy(async () => {
    try {
      const composant = await charger();
      sessionStorage.removeItem(RECHARGE);
      return { default: composant };
    } catch (erreur) {
      if (!sessionStorage.getItem(RECHARGE)) {
        sessionStorage.setItem(RECHARGE, '1');
        window.location.reload();
        // La page se recharge : rien à afficher d'ici là
        return new Promise<never>(() => {});
      }
      throw erreur;
    }
  });
}
