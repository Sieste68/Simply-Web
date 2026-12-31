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
import {
  ChoixColonnes,
  useColonnesEcran,
  type ColonneEcran,
} from '../ChoixColonnes';
import {
  type Colonne,
  colonneMontant,
  exporterColonnes,
  imprimerColonnes,
  titreListe,
} from '../colonnes';
import { enEuros, telechargerCsv } from '../csv';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import { formaterEuros } from '../montants';
import { formaterTVA, MOTIFS_EXONERATION } from '../taux';
import type { Activite } from '../types';
import { FenetreActivite } from './FenetreActivite';
import { Participants } from './Participants';
import { trierPar } from '../tri';

const FILTRES = [
  { value: 'toutes', label: 'Toutes' },
  {
    value: 'avenir',
    label: 'En cours et à venir',
    title: 'Activités non terminées, sans les prestations',
  },
];

/** Catalogue des activités et des prestations. */
/** Colonnes au choix de l'écran ; le code et les actions restent affichés. */
const COLONNES_ECRAN: ColonneEcran<Activite>[] = [
  {
    cle: 'Description',
    titre: 'Description',
    colonne: {
      sorter: trierPar<Activite>((l) => l.Description),
      dataIndex: 'Description',
    },
  },
  {
    cle: 'Dates',
    titre: 'Dates',
    colonne: {
      sorter: trierPar<Activite>((l) => (l.Prestation ? null : l.DateDebut)),
      width: 210,
      render: (_, a) =>
        a.Prestation ? <Tag color="blue">Prestation</Tag> : periode(a),
    },
  },
  {
    // Activité datée : membres inscrits ; prestation : nombre de fois fournie
    cle: 'Inscrits',
    titre: 'Inscrits / fournies',
    colonne: {
      sorter: trierPar<Activite>((l) => l.NbParticipations),
      align: 'right',
      width: 110,
      render: (_, a) =>
        a.Prestation ? `${a.NbParticipations} fois` : a.NbParticipations,
    },
  },
  {
    cle: 'Tarif',
    titre: 'Tarif',
    colonne: {
      sorter: trierPar<Activite>((l) => l.Tarif),
      align: 'right',
      width: 120,
      render: (_, a) => formaterEuros(a.Tarif),
    },
  },
  {
    cle: 'TVA',
    titre: 'TVA',
    colonne: {
      sorter: trierPar<Activite>((l) => l.TauxTVA),
      align: 'right',
      width: 130,
      render: (_, a) => formaterTVA(a),
    },
  },
];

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
  const [colonnes, setColonnes] = useState(false);
  const ecran = useColonnesEcran('ecranActivites', COLONNES_ECRAN);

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
          {ecran.bouton}
          <Button
            icon={ICONES.exporter}
            disabled={chargement || !activites.length}
            onClick={() => exporter(activites)}
          >
            Exporter la liste
          </Button>
          <Button
            icon={ICONES.colonnes}
            disabled={chargement || !activites.length}
            onClick={() => setColonnes(true)}
          >
            Imprimer ou exporter au choix…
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
          {
            title: 'Code',
            dataIndex: 'Code',
            width: 130,
            sorter: trierPar<Activite>((l) => l.Code),
          },
          ...ecran.colonnes,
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
                  {a.Prestation ? 'Bénéficiaires' : 'Participants'}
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
      {colonnes && (
        <ChoixColonnes
          liste="activites"
          catalogue={COLONNES_ACTIVITES}
          defaut={COLONNES_ACTIVITES_DEFAUT}
          surFermeture={() => setColonnes(false)}
          surExporter={async (cles) =>
            exporterColonnes(
              'Liste des activités',
              activites,
              COLONNES_ACTIVITES,
              cles,
            )
          }
          surImprimer={(cles) =>
            imprimerColonnes({
              titre: titreListe('Activités et prestations', [
                FILTRES.find((f) => f.value === filtre)?.label,
                recherche && `recherche « ${recherche} »`,
              ]),
              lignes: activites,
              catalogue: COLONNES_ACTIVITES,
              cles,
              compte: `${activites.length} activité${activites.length > 1 ? 's' : ''}`,
            }).catch((e: unknown) => {
              message.error(messageErreur(e));
            })
          }
        />
      )}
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
      {ecran.fenetre}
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
      'Inscrits / fournies',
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

/** Colonnes proposées pour la liste des activités. */
const COLONNES_ACTIVITES: Colonne<Activite>[] = [
  { cle: 'Code', titre: 'Code', csv: (a) => a.Code },
  { cle: 'Description', titre: 'Description', csv: (a) => a.Description },
  {
    cle: 'Nature',
    titre: 'Nature',
    csv: (a) => (a.Prestation ? 'Prestation' : 'Activité'),
  },
  {
    cle: 'Periode',
    titre: 'Période',
    csv: (a) => (a.Prestation ? '' : periode(a)),
  },
  {
    cle: 'Debut',
    titre: 'Date de début',
    csv: (a) => a.DateDebut && dateFr(a.DateDebut),
  },
  {
    cle: 'Fin',
    titre: 'Date de fin',
    csv: (a) => a.DateFin && dateFr(a.DateFin),
  },
  { cle: 'Quantite', titre: 'Quantité', csv: (a) => a.Duree, centre: true },
  colonneMontant('Tarif', 'Tarif HT', (a) => a.Tarif),
  { cle: 'TVA', titre: 'TVA', csv: (a) => formaterTVA(a) },
  {
    cle: 'Inscrits',
    titre: 'Inscrits / fournies',
    csv: (a) => a.NbParticipations,
    centre: true,
  },
  {
    cle: 'CotisationRecu',
    titre: 'Ouvre droit à reçu fiscal',
    csv: (a) => a.CotisationRecu,
    centre: true,
  },
];

const COLONNES_ACTIVITES_DEFAUT = [
  'Code',
  'Description',
  'Periode',
  'Tarif',
  'TVA',
  'Inscrits',
];
