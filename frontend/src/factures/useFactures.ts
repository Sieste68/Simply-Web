import { useCallback, useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import type { FactureListe } from '../types';

/** Lit une liste de factures, et la relit à la demande ou si les critères changent. */
export function useFactures(criteres: Record<string, string>) {
  const requete = new URLSearchParams(criteres).toString();
  const [version, setVersion] = useState(0);
  const [factures, setFactures] = useState<FactureListe[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string>();

  useEffect(() => {
    const annulation = new AbortController();
    setChargement(true);
    appeler<FactureListe[]>(
      'GET',
      `/factures?${requete}`,
      undefined,
      annulation.signal,
    )
      .then((lues) => {
        setFactures(lues);
        setErreur(undefined);
        setChargement(false);
      })
      .catch((e: unknown) => {
        // Demande remplacée par une plus récente : rien à afficher
        if (annulation.signal.aborted) return;
        setFactures([]);
        setErreur(messageErreur(e));
        setChargement(false);
      });
    return () => annulation.abort();
  }, [requete, version]);

  const recharger = useCallback(() => setVersion((v) => v + 1), []);
  return { factures, chargement, erreur, recharger };
}
