import { useEffect, useState } from 'react';
import { appeler } from './api';

export interface Options {
  /** Mois du premier jour de la saison de gestion ; 1 : année civile. */
  DebutSaison: number;
  DonActif: boolean;
  BureauActif: boolean;
  DevisActif: boolean;
  /** Validité proposée pour un nouveau devis, en mois. */
  DevisValiditeMois: number;
  DonSansCaisse: boolean;
  PostItActifs: boolean;
  PostItAuDemarrage: boolean;
  PostItDelaiJours: number;
  /** Onglet Documents aussi sur les fiches des membres (toujours sur celles des prospects). */
  DocumentsMembres: boolean;
}

/** Options de l'association ; undefined tant que la réponse n'est pas connue. Relues quand `version` change. */
export function useOptions(version = ''): Options | undefined {
  const [options, setOptions] = useState<Options>();

  useEffect(() => {
    const annulation = new AbortController();
    appeler<Options>('GET', '/parametres/options', undefined, annulation.signal)
      .then(setOptions)
      .catch(() => undefined); // Dernières valeurs connues gardées
    return () => annulation.abort();
  }, [version]);

  return options;
}
