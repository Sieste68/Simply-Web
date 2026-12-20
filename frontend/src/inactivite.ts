import { useEffect } from 'react';
import { appeler } from './api';

const CLE = 'simplyweb.derniereActivite';
const EVENEMENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;
const MINUTE = 60_000;
const DELAI_MODIFIE = 'simplyweb:delai-modifie';

/** À appeler quand le délai vient d'être changé dans les paramètres. */
export function relireDelai(): void {
  window.dispatchEvent(new Event(DELAI_MODIFIE));
}

/**
 * Ferme la session après le délai d'inactivité réglé sur le serveur (0 = jamais),
 * et la garde ouverte pendant une longue saisie, qui n'envoie rien au serveur.
 * L'heure de dernière activité est commune à tous les onglets.
 */
export function useInactivite(surExpiration: () => void): void {
  useEffect(() => {
    let delai = 0;
    let dernierSignal = Date.now();
    let termine = false;

    const noter = () => {
      const maintenant = Date.now();

      // Retour après le délai (poste en veille) : ne pas prolonger la session
      if (expiree(maintenant)) return;

      localStorage.setItem(CLE, String(maintenant));

      if (maintenant - dernierSignal >= MINUTE) {
        dernierSignal = maintenant;
        appeler('GET', '/utilisateur-courant').catch(() => undefined);
      }
    };
    const expiree = (maintenant: number) =>
      delai > 0 && maintenant - Number(localStorage.getItem(CLE)) >= delai;
    const controler = () => {
      if (!termine && expiree(Date.now())) {
        termine = true;
        surExpiration();
      }
    };

    localStorage.setItem(CLE, String(dernierSignal));
    const lireDelai = () => {
      appeler<{ Minutes: number }>('GET', '/parametres/inactivite')
        .then(({ Minutes }) => {
          delai = Minutes * MINUTE;
        })
        .catch(() => undefined); // Le serveur ferme de toute façon la session
    };
    lireDelai();
    window.addEventListener(DELAI_MODIFIE, lireDelai);

    EVENEMENTS.forEach((e) =>
      window.addEventListener(e, noter, { passive: true }),
    );
    document.addEventListener('visibilitychange', controler);
    const minuterie = window.setInterval(controler, 5_000);

    return () => {
      termine = true;
      EVENEMENTS.forEach((e) => window.removeEventListener(e, noter));
      document.removeEventListener('visibilitychange', controler);
      window.removeEventListener(DELAI_MODIFIE, lireDelai);
      window.clearInterval(minuterie);
    };
  }, [surExpiration]);
}
