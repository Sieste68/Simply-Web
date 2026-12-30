import { useCallback, useEffect, useState } from 'react';
import { appeler, ONGLET } from './api';

/** Fiches qui se verrouillent (comme le serveur). */
export type TableVerrouillable = 'Membres';

/** Qui modifie la fiche, et depuis quand (ISO). */
export interface Detenteur {
  Initiales: string;
  Nom: string;
  Depuis: string;
}

interface EtatVerrou {
  Libre: boolean;
  Par: Detenteur | null;
}

/** Signal envoyé au serveur pendant que la fiche est ouverte ; sans signal pendant 2 minutes, le verrou tombe. */
const SIGNAL_MS = 30_000;

/**
 * Verrou de la fiche ouverte (demandé le 30/12/2026, comme dans 4D) : pris à l'ouverture, renouvelé toutes les 30 s,
 * libéré à la fermeture. `libre` faux : la fiche est tenue par `par`, à consulter sans la modifier.
 * Le serveur refuse de toute façon (409) une modification venue d'un autre onglet.
 */
export function useVerrou(table: TableVerrouillable, id: string | undefined) {
  const [etat, setEtat] = useState<EtatVerrou>({ Libre: true, Par: null });

  const prendre = useCallback(async () => {
    if (!id) return true;
    try {
      const lu = await appeler<EtatVerrou>('POST', '/verrous', {
        Table: table,
        Id: id,
      });
      setEtat(lu);
      return lu.Libre;
    } catch {
      // Serveur injoignable : rien ne change ; l'enregistrement dira s'il est refusé
      return true;
    }
  }, [table, id]);

  useEffect(() => {
    if (!id) return;
    void prendre();
    const minuterie = setInterval(() => void prendre(), SIGNAL_MS);
    const liberer = () =>
      // keepalive : part même si la page se ferme
      fetch('/api/verrous/liberation', {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json', 'X-Onglet': ONGLET },
        body: JSON.stringify({ Table: table, Id: id }),
      }).catch(() => undefined);
    window.addEventListener('pagehide', liberer);
    return () => {
      clearInterval(minuterie);
      window.removeEventListener('pagehide', liberer);
      void liberer();
    };
  }, [table, id, prendre]);

  /** Administrateur : libère la fiche restée bloquée, puis la prend. */
  const forcer = useCallback(async () => {
    if (!id) return;
    await appeler('POST', '/verrous/forcage', { Table: table, Id: id });
    await prendre();
  }, [table, id, prendre]);

  return { libre: etat.Libre, par: etat.Par, reprendre: prendre, forcer };
}
