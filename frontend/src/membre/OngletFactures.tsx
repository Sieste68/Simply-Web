import { Alert, Button, Flex, Typography } from 'antd';
import { useState } from 'react';
import { FenetreFacture } from '../factures/FenetreFacture';
import { TableFactures } from '../factures/TableFactures';
import { useFactures } from '../factures/useFactures';
import { ICONES } from '../icones';
import type { FicheMembre } from '../types';

/** Factures du membre, ou de celui à qui il est facturé. `surChangement` : après une écriture (nombre à payer de l'onglet). */
export function OngletFactures({
  membre,
  surChangement,
}: {
  membre: FicheMembre;
  surChangement?: () => void;
}) {
  const [ouverte, setOuverte] = useState<{ id?: string }>();
  const liste = useFactures({ membre: membre.PK_UUID });
  const { factures, chargement, erreur } = liste;
  const recharger = () => {
    liste.recharger();
    surChangement?.();
  };
  const payeur =
    membre.FactureA && membre.FactureA.PK_UUID !== membre.PK_UUID
      ? membre.FactureA
      : null;

  return (
    <Flex vertical gap={12}>
      <Flex align="center" justify="space-between" gap={8} wrap>
        <Typography.Text type="secondary">
          {payeur && `Facturation à ${payeur.NomComplet} : voici ses factures.`}
        </Typography.Text>
        <Button icon={ICONES.ajouter} onClick={() => setOuverte({})}>
          Nouvelle facture
        </Button>
      </Flex>
      {erreur && <Alert type="error" showIcon title={erreur} />}
      <TableFactures
        sansClient
        factures={factures}
        chargement={chargement}
        vide="Aucune facture"
        surOuverture={(id) => setOuverte({ id })}
        surChangement={recharger}
      />
      {ouverte && (
        <FenetreFacture
          id={ouverte.id}
          client={payeur ?? membre}
          surFermeture={() => setOuverte(undefined)}
          surEnregistrement={recharger}
        />
      )}
    </Flex>
  );
}
