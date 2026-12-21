import { useCallback, useEffect, useState } from 'react';
import { appeler, messageErreur } from './api';

/** Lit une liste du serveur, et la relit à la demande ou si les critères changent. */
export function useListe<T>(chemin: string, criteres: Record<string, string>) {
  const requete = new URLSearchParams(criteres).toString();
  const [version, setVersion] = useState(0);
  const [lignes, setLignes] = useState<T[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string>();

  useEffect(() => {
    const annulation = new AbortController();
    setChargement(true);
    appeler<T[]>('GET', `${chemin}?${requete}`, undefined, annulation.signal)
      .then((lues) => {
        setLignes(lues);
        setErreur(undefined);
        setChargement(false);
      })
      .catch((e: unknown) => {
        // Demande remplacée par une plus récente : rien à afficher
        if (annulation.signal.aborted) return;
        setLignes([]);
        setErreur(messageErreur(e));
        setChargement(false);
      });
    return () => annulation.abort();
  }, [chemin, requete, version]);

  const recharger = useCallback(() => setVersion((v) => v + 1), []);
  return { lignes, chargement, erreur, recharger };
}
