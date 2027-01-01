import { Alert, Button, Card, Flex, Input, Typography } from 'antd';
import { BarreFiltres } from '../BarreFiltres';
import { useEffect, useState } from 'react';
import { enEuros, telechargerCsv } from '../csv';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import type { DevisListe } from '../types';
import { useListe } from '../useListe';
import { lireStatut } from './devis';
import { FenetreDevis } from './FenetreDevis';
import { COLONNES_ECRAN_DEVIS, TableDevis } from './TableDevis';
import { useColonnesEcran } from '../ChoixColonnes';

const FILTRES = [
  { value: 'tous', label: 'Tous' },
  { value: 'brouillons', label: 'Brouillons' },
  { value: 'attente', label: 'En attente' },
  { value: 'acceptes', label: 'Acceptés' },
  { value: 'refuses', label: 'Refusés' },
];

export function ListeDevis() {
  const [filtre, setFiltre] = useState('tous');
  const [saisie, setSaisie] = useState('');
  const [recherche, setRecherche] = useState('');
  const [ouverte, setOuverte] = useState<{ id?: string }>();
  const ecran = useColonnesEcran('ecranDevis', COLONNES_ECRAN_DEVIS);
  const { lignes, chargement, erreur, recharger } = useListe<DevisListe>(
    '/devis',
    { filtre, recherche },
  );

  // Recherche lancée après une courte pause dans la frappe
  useEffect(() => {
    const minuterie = window.setTimeout(() => setRecherche(saisie.trim()), 250);
    return () => window.clearTimeout(minuterie);
  }, [saisie]);

  return (
    <Card>
      <Flex align="center" justify="space-between" gap={16} wrap>
        <Typography.Title level={1} style={{ fontSize: 24, margin: 0 }}>
          Devis
        </Typography.Title>
        <Flex gap={8} wrap>
          {ecran.bouton}
          <Button
            icon={ICONES.exporter}
            disabled={chargement || !lignes.length}
            onClick={() => exporter(lignes)}
          >
            Exporter la liste
          </Button>
          <Button
            type="primary"
            icon={ICONES.ajouter}
            onClick={() => setOuverte({})}
          >
            Nouveau devis
          </Button>
        </Flex>
      </Flex>
      <Flex gap={16} wrap style={{ marginBlock: 16 }}>
        <BarreFiltres options={FILTRES} value={filtre} onChange={setFiltre} />
        <Input.Search
          allowClear
          aria-label="Rechercher un devis"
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
      <TableDevis
        devis={lignes}
        chargement={chargement}
        cles={ecran.cles}
        vide={
          recherche
            ? 'Aucun résultat pour cette recherche'
            : 'Aucun devis dans cette liste'
        }
        surOuverture={(id) => setOuverte({ id })}
        surChangement={recharger}
      />
      {ouverte && (
        <FenetreDevis
          id={ouverte.id}
          surFermeture={() => setOuverte(undefined)}
          surEnregistrement={recharger}
        />
      )}
      {ecran.fenetre}
    </Card>
  );
}

/** Exporte la liste affichée, toutes pages comprises. */
function exporter(devis: DevisListe[]): void {
  telechargerCsv(
    'Liste des devis',
    [
      'Numéro',
      'Client',
      'Date',
      "Valable jusqu'au",
      'État',
      'Total HT',
      'TVA',
      'Total TTC',
    ],
    devis.map((d) => [
      d.IDDevis,
      d.NomClient || 'Client supprimé',
      dateFr(d.DateEmission),
      dateFr(d.ValidTo),
      lireStatut(d).label,
      enEuros(d.HT),
      enEuros(d.TVA),
      enEuros(d.TTC),
    ]),
  );
}
