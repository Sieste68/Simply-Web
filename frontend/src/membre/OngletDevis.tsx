import { Alert, Button, Flex, Typography } from 'antd';
import { useState } from 'react';
import { FenetreDevis } from '../devis/FenetreDevis';
import { TableDevis } from '../devis/TableDevis';
import { ICONES } from '../icones';
import type { DevisListe, FicheMembre } from '../types';
import { useListe } from '../useListe';

/** Devis du membre, ou de celui à qui il est facturé. */
export function OngletDevis({ membre }: { membre: FicheMembre }) {
  const [ouverte, setOuverte] = useState<{ id?: string }>();
  const { lignes, chargement, erreur, recharger } = useListe<DevisListe>(
    '/devis',
    { membre: membre.PK_UUID },
  );
  const payeur =
    membre.FactureA && membre.FactureA.PK_UUID !== membre.PK_UUID
      ? membre.FactureA
      : null;

  return (
    <Flex vertical gap={12}>
      <Flex align="center" justify="space-between" gap={8} wrap>
        <Typography.Text type="secondary">
          {payeur && `Facturation à ${payeur.NomComplet} : voici ses devis.`}
        </Typography.Text>
        <Button icon={ICONES.ajouter} onClick={() => setOuverte({})}>
          Nouveau devis
        </Button>
      </Flex>
      {erreur && <Alert type="error" showIcon title={erreur} />}
      <TableDevis
        sansClient
        devis={lignes}
        chargement={chargement}
        vide="Aucun devis"
        surOuverture={(id) => setOuverte({ id })}
        surChangement={recharger}
      />
      {ouverte && (
        <FenetreDevis
          id={ouverte.id}
          client={payeur ?? membre}
          surFermeture={() => setOuverte(undefined)}
          surEnregistrement={recharger}
        />
      )}
    </Flex>
  );
}
