import {
  Alert,
  Button,
  Card,
  Flex,
  Input,
  Segmented,
  Table,
  Tag,
  Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import { ICONES } from '../icones';
import { appeler, messageErreur } from '../api';
import type { MembreListe } from '../types';
import { dateFr } from '../dates';
import { FenetreMembre } from '../membre/FenetreMembre';
import { Graphique } from '../membre/Graphique';
import { ImportMembres } from '../membre/ImportMembres';

/** Filtres de l'écran principal de 4D, plus les payeurs d'une facture non soldée. */
const FILTRES = [
  { value: 'tous', label: 'Tous' },
  { value: 'membres', label: 'Membres' },
  { value: 'entreprises', label: 'Prospects' },
  { value: 'anciens', label: 'Anciens membres' },
  {
    value: 'inactifs',
    label: 'Cohérence',
    title: 'Membres inactifs sans date de sortie',
  },
  {
    value: 'impayes',
    label: 'Factures non payées',
    title: 'Membres qui reçoivent au moins une facture émise non soldée',
  },
];

export function ListeMembres() {
  const [filtre, setFiltre] = useState('membres');
  const [saisie, setSaisie] = useState('');
  const [recherche, setRecherche] = useState('');
  const [version, setVersion] = useState(0);
  const [membres, setMembres] = useState<MembreListe[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string>();
  /** Identifiant du membre ouvert, ou « nouveau ». */
  const [ouvert, setOuvert] = useState<string>();
  const [graphique, setGraphique] = useState(false);
  const [importer, setImporter] = useState(false);

  // Recherche lancée après une courte pause dans la frappe
  useEffect(() => {
    const minuterie = window.setTimeout(() => setRecherche(saisie.trim()), 250);
    return () => window.clearTimeout(minuterie);
  }, [saisie]);

  useEffect(() => {
    const annulation = new AbortController();
    const requete = new URLSearchParams({ filtre, recherche });
    setChargement(true);

    appeler<MembreListe[]>(
      'GET',
      `/membres?${requete}`,
      undefined,
      annulation.signal,
    )
      .then((lignes) => {
        setMembres(lignes);
        setErreur(undefined);
        setChargement(false);
      })
      .catch((e: unknown) => {
        // Demande remplacée par une plus récente : rien à afficher
        if (annulation.signal.aborted) return;
        setMembres([]);
        setErreur(messageErreur(e));
        setChargement(false);
      });

    return () => annulation.abort();
  }, [filtre, recherche, version]);

  return (
    <Card>
      <Flex align="center" justify="space-between" gap={16} wrap>
        <Typography.Title level={1} style={{ fontSize: 24, margin: 0 }}>
          Membres
        </Typography.Title>
        <Flex gap={8} wrap>
          <Button icon={ICONES.graphique} onClick={() => setGraphique(true)}>
            Graphique
          </Button>
          <Button icon={ICONES.importer} onClick={() => setImporter(true)}>
            Importer
          </Button>
          <Button
            type="primary"
            icon={ICONES.ajouter}
            onClick={() => setOuvert('nouveau')}
          >
            Nouveau membre
          </Button>
        </Flex>
      </Flex>
      <Flex gap={16} wrap style={{ marginBlock: 16 }}>
        {/* Sur téléphone, les filtres défilent au lieu de déborder */}
        <div style={{ maxWidth: '100%', overflowX: 'auto' }}>
          <Segmented options={FILTRES} value={filtre} onChange={setFiltre} />
        </div>
        <Input.Search
          allowClear
          aria-label="Rechercher un membre"
          placeholder="Nom, prénom ou entreprise"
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
      <Table<MembreListe>
        rowKey="PK_UUID"
        size="middle"
        loading={chargement}
        onRow={(m) => ({
          onClick: () => setOuvert(m.PK_UUID),
          style: { cursor: 'pointer' },
        })}
        dataSource={membres}
        scroll={{ x: 1000 }}
        pagination={{
          defaultPageSize: 50,
          showTotal: (total) => `${total} fiche${total > 1 ? 's' : ''}`,
        }}
        locale={{
          emptyText: recherche
            ? 'Aucun résultat pour cette recherche'
            : 'Aucune fiche dans cette liste',
        }}
        columns={[
          {
            title: 'Nom',
            // Le clic est traité par la ligne ; le bouton sert au clavier
            render: (_, m) => (
              <Button type="link" style={{ padding: 0, height: 'auto' }}>
                {m.NomComplet}
              </Button>
            ),
          },
          {
            title: 'État',
            width: 220,
            render: (_, m) => (
              <>
                {m.EstUnProspect && <Tag color="blue">Prospect</Tag>}
                {m.DateSortie ? (
                  <Tag>Sorti le {dateFr(m.DateSortie)}</Tag>
                ) : (
                  <Tag color={m.Actif ? 'green' : 'orange'}>
                    {m.Actif ? 'Actif' : 'Inactif'}
                  </Tag>
                )}
              </>
            ),
          },
          {
            title: 'Téléphone / e-mail',
            render: (_, m) => (
              <Typography.Text type={m.ContactsDe ? 'secondary' : undefined}>
                {m.Contacts.map((contact) => (
                  <div key={contact}>{contact}</div>
                ))}
                {m.ContactsDe && <div>(contact de {m.ContactsDe})</div>}
              </Typography.Text>
            ),
          },
          { title: 'Ville', dataIndex: 'Ville' },
          {
            title: 'Rattachement',
            render: (_, m) => (
              <>
                {m.AssocieA && <div>Famille : {m.AssocieA}</div>}
                {m.FactureA && <div>Facturation : {m.FactureA}</div>}
              </>
            ),
          },
        ]}
      />
      {graphique && <Graphique surFermeture={() => setGraphique(false)} />}
      {importer && (
        <ImportMembres
          surFermeture={() => setImporter(false)}
          surImport={() => setVersion((v) => v + 1)}
        />
      )}
      {ouvert && (
        <FenetreMembre
          key={ouvert}
          id={ouvert === 'nouveau' ? undefined : ouvert}
          surFermeture={() => setOuvert(undefined)}
          surChangement={() => setVersion((v) => v + 1)}
          surCreation={(membre) => {
            setSaisie('');
            // La nouvelle fiche doit être visible dans la liste affichée
            setFiltre(
              membre.EstUnProspect
                ? 'entreprises'
                : membre.DateSortie
                  ? 'anciens'
                  : 'membres',
            );
            setVersion((v) => v + 1);
            setOuvert(membre.PK_UUID);
          }}
        />
      )}
    </Card>
  );
}
