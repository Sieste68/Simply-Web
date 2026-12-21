import {
  Alert,
  App,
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
import { appeler, messageErreur } from '../api';
import { enEuros, telechargerCsv } from '../csv';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import { formaterEuros } from '../montants';
import { formaterTVA, MOTIFS_EXONERATION } from '../taux';
import type { Activite } from '../types';
import { FenetreActivite } from './FenetreActivite';
import { Participants } from './Participants';

const FILTRES = [
  { value: 'toutes', label: 'Toutes' },
  {
    value: 'avenir',
    label: 'En cours et à venir',
    title: 'Activités non terminées, sans les prestations',
  },
];

/** Catalogue des activités et des prestations. */
export function ListeActivites() {
  const { message, modal } = App.useApp();
  const [filtre, setFiltre] = useState('toutes');
  const [saisie, setSaisie] = useState('');
  const [recherche, setRecherche] = useState('');
  const [version, setVersion] = useState(0);
  const [activites, setActivites] = useState<Activite[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string>();
  /** Fiche ouverte ; sans PK_UUID : création, vide ou par duplication. */
  const [ouverte, setOuverte] = useState<Partial<Activite>>();
  const [participants, setParticipants] = useState<Activite>();

  // Recherche lancée après une courte pause dans la frappe
  useEffect(() => {
    const minuterie = window.setTimeout(() => setRecherche(saisie.trim()), 250);
    return () => window.clearTimeout(minuterie);
  }, [saisie]);

  useEffect(() => {
    const annulation = new AbortController();
    const requete = new URLSearchParams({ filtre, recherche });
    setChargement(true);

    appeler<Activite[]>(
      'GET',
      `/activites?${requete}`,
      undefined,
      annulation.signal,
    )
      .then((lignes) => {
        setActivites(lignes);
        setErreur(undefined);
        setChargement(false);
      })
      .catch((e: unknown) => {
        // Demande remplacée par une plus récente : rien à afficher
        if (annulation.signal.aborted) return;
        setActivites([]);
        setErreur(messageErreur(e));
        setChargement(false);
      });

    return () => annulation.abort();
  }, [filtre, recherche, version]);

  const recharger = () => setVersion((v) => v + 1);

  const supprimer = ({ PK_UUID, Code, NbParticipations: nb }: Activite) =>
    modal.confirm({
      title: `Supprimer « ${Code} » ?`,
      content:
        nb > 0
          ? `${nb} participation${nb > 1 ? 's' : ''} de membres ${nb > 1 ? 'seront supprimées' : 'sera supprimée'} aussi, sans retour possible.`
          : 'Cette suppression est sans retour possible.',
      okText: 'Supprimer',
      okButtonProps: { danger: true, icon: ICONES.supprimer },
      onOk: async () => {
        try {
          await appeler('DELETE', `/activites/${PK_UUID}?participations=${nb}`);
          message.success(`« ${Code} » supprimée`);
        } catch (e) {
          message.error(messageErreur(e));
        }

        recharger();
      },
    });

  return (
    <Card>
      <Flex align="center" justify="space-between" gap={16} wrap>
        <Typography.Title level={1} style={{ fontSize: 24, margin: 0 }}>
          Activités et prestations
        </Typography.Title>
        <Flex gap={8} wrap>
          <Button
            icon={ICONES.exporter}
            disabled={chargement || !activites.length}
            onClick={() => exporter(activites)}
          >
            Exporter la liste
          </Button>
          <Button
            type="primary"
            icon={ICONES.ajouter}
            onClick={() => setOuverte({})}
          >
            Nouvelle activité
          </Button>
        </Flex>
      </Flex>
      <Flex gap={16} wrap style={{ marginBlock: 16 }}>
        <Segmented options={FILTRES} value={filtre} onChange={setFiltre} />
        <Input.Search
          allowClear
          aria-label="Rechercher une activité"
          placeholder="Code ou description"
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
      <Table<Activite>
        rowKey="PK_UUID"
        size="middle"
        loading={chargement}
        dataSource={activites}
        scroll={{ x: 1300 }}
        pagination={{
          defaultPageSize: 50,
          showTotal: (total) => `${total} fiche${total > 1 ? 's' : ''}`,
        }}
        locale={{
          emptyText: recherche
            ? 'Aucun résultat pour cette recherche'
            : 'Aucune activité dans cette liste',
        }}
        columns={[
          { title: 'Code', dataIndex: 'Code', width: 130 },
          { title: 'Description', dataIndex: 'Description' },
          {
            title: 'Dates',
            width: 210,
            render: (_, a) =>
              a.Prestation ? <Tag color="blue">Prestation</Tag> : periode(a),
          },
          {
            title: 'Inscrits',
            dataIndex: 'NbParticipations',
            align: 'right',
            width: 90,
          },
          {
            title: 'Tarif',
            align: 'right',
            width: 120,
            render: (_, a) => formaterEuros(a.Tarif),
          },
          {
            title: 'TVA',
            align: 'right',
            width: 130,
            render: (_, a) => formaterTVA(a),
          },
          {
            title: 'Actions',
            align: 'right',
            width: 460,
            render: (_, a) => (
              <>
                <Button
                  type="link"
                  size="small"
                  icon={ICONES.membres}
                  onClick={() => setParticipants(a)}
                >
                  Participants
                </Button>
                <Button
                  type="link"
                  size="small"
                  icon={ICONES.modifier}
                  onClick={() => setOuverte(a)}
                >
                  Modifier
                </Button>
                <Button
                  type="link"
                  size="small"
                  icon={ICONES.dupliquer}
                  onClick={() =>
                    // Le code est unique : il est à saisir
                    setOuverte({ ...a, PK_UUID: undefined, Code: '' })
                  }
                >
                  Dupliquer
                </Button>
                <Button
                  type="link"
                  size="small"
                  danger
                  icon={ICONES.supprimer}
                  onClick={() => supprimer(a)}
                >
                  Supprimer
                </Button>
              </>
            ),
          },
        ]}
      />
      {participants && (
        <Participants
          activite={participants}
          surFermeture={() => setParticipants(undefined)}
          surChangement={recharger}
        />
      )}
      {ouverte && (
        <FenetreActivite
          activite={ouverte}
          surFermeture={() => setOuverte(undefined)}
          surEnregistrement={(nouvelle) => {
            if (nouvelle) {
              // La nouvelle fiche doit être visible dans la liste affichée
              setFiltre('toutes');
              setSaisie('');
            }

            recharger();
          }}
        />
      )}
    </Card>
  );
}

/** Exporte la liste affichée, toutes pages comprises (Export_Activites dans 4D). */
function exporter(activites: Activite[]): void {
  telechargerCsv(
    'Liste des activités',
    [
      'Code',
      'Description',
      'Prestation',
      'Date de début',
      'Date de fin',
      'Quantité',
      'Tarif HT',
      'Taux de TVA (%)',
      'Exonération',
      'Inscrits',
    ],
    activites.map((a) => [
      a.Code,
      a.Description,
      a.Prestation,
      a.DateDebut && dateFr(a.DateDebut),
      a.DateFin && dateFr(a.DateFin),
      a.Duree,
      enEuros(a.Tarif),
      a.TauxTVA,
      MOTIFS_EXONERATION.find((m) => m.value === a.MotifTVA)?.label ?? '',
      a.NbParticipations,
    ]),
  );
}

function periode({ DateDebut, DateFin }: Activite): string {
  if (!DateFin) return `à partir du ${dateFr(DateDebut)}`;
  if (!DateDebut) return `jusqu'au ${dateFr(DateFin)}`;
  return DateDebut === DateFin
    ? `le ${dateFr(DateDebut)}`
    : `${dateFr(DateDebut)} - ${dateFr(DateFin)}`;
}
