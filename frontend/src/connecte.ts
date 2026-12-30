import { createContext, useContext, useEffect, useState } from 'react';
import { appeler } from './api';
import type { Utilisateur } from './types';

/** Utilisateur connecté, fourni par le cadre de l'application. */
export const Connecte = createContext<Utilisateur | null>(null);

/**
 * Vrai si l'utilisateur connecté est administrateur. L'interface s'en sert pour masquer ou griser ;
 * c'est le serveur qui refuse (403).
 */
export function useAdministrateur(): boolean {
  return useContext(Connecte)?.Administrateur === true;
}

/**
 * Vrai si l'utilisateur connecté peut modifier, retirer ou inverser un mouvement de caisse : toujours, sauf si
 * l'option « Réserver les corrections de la caisse » est activée et qu'il n'est ni administrateur ni titulaire
 * du droit. Sert à masquer les boutons ; c'est le serveur qui refuse (403).
 */
export function usePeutCorrigerCaisse(): boolean {
  const utilisateur = useContext(Connecte);
  const [restreint, setRestreint] = useState(false);
  useEffect(() => {
    appeler<{ Restreindre: boolean }>('GET', '/parametres/corrections')
      .then((lu) => setRestreint(lu.Restreindre))
      .catch(() => setRestreint(false));
  }, []);
  return (
    !restreint ||
    utilisateur?.Administrateur === true ||
    utilisateur?.Corrections === true
  );
}
