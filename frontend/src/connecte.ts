import { createContext, useContext } from 'react';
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
