import { Alert, App, Button, Flex } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { appeler, messageErreur, ONGLET } from './api';
import { useAdministrateur } from './connecte';

/** Fiches qui se verrouillent (comme le serveur). */
export type TableVerrouillable =
  'Membres' | 'Factures' | 'Devis' | 'Dons' | 'Activites' | 'Bureau';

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

/**
 * Verrou d'une fenêtre de fiche, avec son bandeau : `libre` faux, la fenêtre grise ses zones
 * (ConfigProvider componentDisabled) et masque ses actions. `relire` relit la fiche et remet les zones à jour.
 */
export function useFicheVerrouillee(
  table: TableVerrouillable,
  id: string | undefined,
  relire: () => Promise<void>,
): { libre: boolean; bandeau: ReactNode } {
  const { message, modal } = App.useApp();
  const verrou = useVerrou(table, id);
  const administrateur = useAdministrateur();

  const recharger = async () => {
    try {
      const libre = await verrou.reprendre();
      await relire();
      if (libre) message.success('Fiche rechargée : vous pouvez la modifier');
    } catch (e) {
      message.error(messageErreur(e));
    }
  };

  const forcer = () =>
    modal.confirm({
      title: 'Libérer cette fiche ?',
      content: `${verrou.par?.Nom || verrou.par?.Initiales || 'L’autre personne'} ne pourra plus enregistrer ce qu'elle était en train de saisir.`,
      okText: 'Libérer et modifier',
      onOk: async () => {
        try {
          await verrou.forcer();
          await recharger();
        } catch (e) {
          modal.error({
            title: 'Fiche non libérée',
            content: messageErreur(e),
          });
        }
      },
    });

  return {
    libre: verrou.libre,
    bandeau:
      id && !verrou.libre ? (
        <BandeauVerrou
          par={verrou.par}
          administrateur={administrateur}
          surRecharger={() => void recharger()}
          surForcer={forcer}
        />
      ) : null,
  };
}

/** Fiche tenue par un autre onglet : qui, depuis quand, et que faire. */
function BandeauVerrou({
  par,
  administrateur,
  surRecharger,
  surForcer,
}: {
  par: Detenteur | null;
  administrateur: boolean;
  surRecharger: () => void;
  surForcer: () => void;
}) {
  const depuis = par
    ? new Date(par.Depuis).toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';
  return (
    <Alert
      type="warning"
      showIcon
      style={{ marginBottom: 16 }}
      title={
        par
          ? `Fiche en cours de modification par ${par.Nom || par.Initiales} depuis ${depuis}`
          : 'Fiche en cours de modification ailleurs'
      }
      description="Vous pouvez la consulter, pas la modifier. Rechargez-la quand elle sera libre : vous verrez la dernière version enregistrée."
      action={
        <Flex vertical gap={8}>
          <Button
            size="small"
            type="primary"
            disabled={false}
            onClick={surRecharger}
          >
            Recharger
          </Button>
          {administrateur && (
            <Button size="small" danger disabled={false} onClick={surForcer}>
              Forcer
            </Button>
          )}
        </Flex>
      }
    />
  );
}
