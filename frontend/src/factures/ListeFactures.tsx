import { Alert, Button, Card, Flex, Input, Segmented, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { ICONES } from '../icones';
import { FenetreFacture } from './FenetreFacture';
import { TableFactures } from './TableFactures';
import { useFactures } from './useFactures';

const FILTRES = [
  { value: 'toutes', label: 'Toutes' },
  { value: 'brouillons', label: 'Brouillons' },
  { value: 'impayees', label: 'Non payées' },
  { value: 'avoirs', label: 'Avoirs' },
];

export function ListeFactures() {
  const [filtre, setFiltre] = useState('toutes');
  const [saisie, setSaisie] = useState('');
  const [recherche, setRecherche] = useState('');
  const [ouverte, setOuverte] = useState<{ id?: string }>();
  const { factures, chargement, erreur, recharger } = useFactures({
    filtre,
    recherche,
  });

  // Recherche lancée après une courte pause dans la frappe
  useEffect(() => {
    const minuterie = window.setTimeout(() => setRecherche(saisie.trim()), 250);
    return () => window.clearTimeout(minuterie);
  }, [saisie]);

  return (
    <Card>
      <Flex align="center" justify="space-between" gap={16} wrap>
        <Typography.Title level={1} style={{ fontSize: 24, margin: 0 }}>
          Factures
        </Typography.Title>
        <Button
          type="primary"
          icon={ICONES.ajouter}
          onClick={() => setOuverte({})}
        >
          Nouvelle facture
        </Button>
      </Flex>
      <Flex gap={16} wrap style={{ marginBlock: 16 }}>
        <Segmented options={FILTRES} value={filtre} onChange={setFiltre} />
        <Input.Search
          allowClear
          aria-label="Rechercher une facture"
          placeholder="Client ou numéro"
          maxLength={100}
          style={{ width: 280 }}
          value={saisie}
          onChange={(e) => setSaisie(e.target.value)}
        />
      </Flex>
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginBottom: 16 }}
        />
      )}
      <TableFactures
        factures={factures}
        chargement={chargement}
        vide={
          recherche
            ? 'Aucun résultat pour cette recherche'
            : 'Aucune facture dans cette liste'
        }
        surOuverture={(id) => setOuverte({ id })}
        surChangement={recharger}
      />
      {ouverte && (
        <FenetreFacture
          id={ouverte.id}
          surFermeture={() => setOuverte(undefined)}
          surEnregistrement={recharger}
        />
      )}
    </Card>
  );
}
