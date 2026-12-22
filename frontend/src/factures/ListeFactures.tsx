import {
  Alert,
  App,
  Button,
  Card,
  Flex,
  Input,
  Segmented,
  Statistic,
  Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import { messageErreur } from '../api';
import { enEuros, telechargerCsv } from '../csv';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import { formaterEuros } from '../montants';
import { FenetreFacture } from './FenetreFacture';
import { Graphique } from './Graphique';
import { imprimerFactures } from './ImpressionFactures';
import type { FactureListe } from '../types';
import { lireStatut, STATUT_EMISE, TYPES } from './statuts';
import { TableFactures, totalFactures, valeur } from './TableFactures';
import { useFactures } from './useFactures';

const FILTRES = [
  { value: 'toutes', label: 'Toutes' },
  { value: 'brouillons', label: 'Brouillons' },
  { value: 'impayees', label: 'Non payées' },
  { value: 'avoirs', label: 'Avoirs' },
];

export function ListeFactures() {
  const { message } = App.useApp();
  const [filtre, setFiltre] = useState('toutes');
  const [saisie, setSaisie] = useState('');
  const [recherche, setRecherche] = useState('');
  const [graphique, setGraphique] = useState(false);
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
        <Flex gap={8} wrap>
          <Button icon={ICONES.graphique} onClick={() => setGraphique(true)}>
            Graphique
          </Button>
          <Button
            icon={ICONES.exporter}
            disabled={chargement || !factures.length}
            onClick={() => exporter(factures)}
          >
            Exporter la liste
          </Button>
          <Button
            icon={ICONES.imprimer}
            disabled={chargement || !factures.length}
            onClick={() =>
              imprimerFactures(factures, { filtre, recherche }).catch(
                (e: unknown) => message.error(messageErreur(e)),
              )
            }
          >
            Imprimer la liste
          </Button>
          <Button
            type="primary"
            icon={ICONES.ajouter}
            onClick={() => setOuverte({})}
          >
            Nouvelle facture
          </Button>
        </Flex>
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
      <Flex gap={48} wrap role="group" aria-label="Totaux de la liste">
        {(
          [
            ['Total HT', 'HT'],
            ['TVA', 'TVA'],
            ['Total TTC', 'TTC'],
            ['Reste à payer', 'Reste'],
          ] as const
        ).map(([titre, champ]) => (
          <Statistic
            key={champ}
            title={titre}
            value={formaterEuros(totalFactures(factures, champ))}
            styles={{ content: { fontSize: 20 } }}
          />
        ))}
      </Flex>
      <TableFactures
        factures={factures}
        chargement={chargement}
        totalEnBas={false}
        vide={
          recherche
            ? 'Aucun résultat pour cette recherche'
            : 'Aucune facture dans cette liste'
        }
        surOuverture={(id) => setOuverte({ id })}
        surChangement={recharger}
      />
      {graphique && <Graphique surFermeture={() => setGraphique(false)} />}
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

/** Exporte la liste affichée, toutes pages comprises (Export_Factures dans 4D). */
function exporter(factures: FactureListe[]): void {
  telechargerCsv(
    'Liste des factures',
    [
      'Numéro',
      'Type',
      'Client',
      'Date',
      'État',
      'Total HT',
      'TVA',
      'Total TTC',
      'Reste à payer',
    ],
    factures.map((f) => [
      f.Statut < STATUT_EMISE ? '' : f.IDFacture,
      TYPES[f.Type],
      f.NomClient || 'Client supprimé',
      dateFr(f.DateEmission),
      lireStatut(f.Statut, f.Type).label,
      enEuros(valeur(f, 'HT')),
      enEuros(valeur(f, 'TVA')),
      enEuros(valeur(f, 'TTC')),
      // Un brouillon n'est pas encore à payer
      f.Statut < STATUT_EMISE ? '' : enEuros(valeur(f, 'Reste')),
    ]),
  );
}
