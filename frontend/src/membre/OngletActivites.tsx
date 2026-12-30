import {
  App,
  Button,
  Checkbox,
  Flex,
  Form,
  Input,
  Popconfirm,
  Select,
  Table,
  Tag,
  Typography,
} from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ChampDate, dateFr } from '../dates';
import { ICONES } from '../icones';
import type { Activite, ParticipationMembre } from '../types';
import { FenetreSaisie } from './FenetreSaisie';

interface Saisie {
  ActiviteUUID: string;
  DatePresta?: string | null;
  Detail: string;
  Present: boolean;
}

/** Activités et prestations du membre ; absences aux activités commencées, comme 4D. */
export function OngletActivites({ idMembre }: { idMembre: string }) {
  const { message } = App.useApp();
  const [donnees, setDonnees] = useState<{
    Participations: ParticipationMembre[];
    NbAbsences: number;
  }>();
  /** Participation ouverte ; vide : ajout. */
  const [edition, setEdition] = useState<Partial<ParticipationMembre>>();
  const chemin = `/membres/${idMembre}/participations`;

  const charger = useCallback(async () => {
    try {
      setDonnees(await appeler('GET', chemin));
    } catch (e) {
      message.error(messageErreur(e));
    }
  }, [chemin, message]);

  useEffect(() => void charger(), [charger]);

  const supprimer = async (id: string) => {
    try {
      await appeler('DELETE', `${chemin}/${id}`);
    } catch (e) {
      message.error(messageErreur(e));
    }

    await charger();
  };

  const nb = donnees?.Participations.length ?? 0;

  return (
    <Flex vertical gap={12}>
      <Flex align="center" justify="space-between" gap={8} wrap>
        <Typography.Text type="secondary">
          {donnees &&
            `${nb} activité${nb > 1 ? 's' : ''}, ${donnees.NbAbsences} absence${donnees.NbAbsences > 1 ? 's' : ''}`}
        </Typography.Text>
        <Button icon={ICONES.ajouter} onClick={() => setEdition({})}>
          Ajouter une activité
        </Button>
      </Flex>
      <Table<ParticipationMembre>
        rowKey="PK_UUID"
        size="small"
        loading={!donnees}
        dataSource={donnees?.Participations}
        pagination={false}
        scroll={{ x: 640 }}
        locale={{ emptyText: 'Aucune activité' }}
        columns={[
          {
            title: 'Activité',
            render: (_, p) => (
              <>
                <div>{p.Detail || p.Description || p.Code}</div>
                <Typography.Text type="secondary">{p.Code}</Typography.Text>
              </>
            ),
          },
          {
            title: 'Dates',
            width: 190,
            render: (_, p) =>
              [dateFr(p.DatePresta ?? p.DateDebut), dateFr(p.DateFin)]
                .filter(Boolean)
                .join(' - '),
          },
          { title: 'Qté', dataIndex: 'Duree', width: 60, align: 'right' },
          {
            title: 'Présent',
            width: 90,
            render: (_, p) =>
              p.Present ? <Tag color="green">Présent</Tag> : <Tag>Non</Tag>,
          },
          {
            title: 'Actions',
            align: 'right',
            width: 190,
            render: (_, p) => (
              <>
                <Button
                  icon={ICONES.modifier}
                  type="link"
                  size="small"
                  onClick={() => setEdition(p)}
                >
                  Modifier
                </Button>
                <Popconfirm
                  title="Retirer cette activité ?"
                  okText="Retirer"
                  onConfirm={() => supprimer(p.PK_UUID)}
                >
                  <Button
                    icon={ICONES.supprimer}
                    type="link"
                    size="small"
                    danger
                  >
                    Supprimer
                  </Button>
                </Popconfirm>
              </>
            ),
          },
        ]}
      />
      {edition && (
        <FenetreParticipation
          chemin={chemin}
          participation={edition}
          surFermeture={() => setEdition(undefined)}
          surEnregistrement={charger}
        />
      )}
    </Flex>
  );
}

function FenetreParticipation({
  chemin,
  participation,
  surFermeture,
  surEnregistrement,
}: {
  chemin: string;
  participation: Partial<ParticipationMembre>;
  surFermeture: () => void;
  surEnregistrement: () => Promise<void>;
}) {
  const id = participation.PK_UUID;

  return (
    <FenetreSaisie<Saisie>
      titre={id ? "Modifier l'activité du membre" : 'Ajouter une activité'}
      valeurs={{
        ActiviteUUID: participation.ActiviteUUID,
        DatePresta: participation.DatePresta,
        Detail: participation.Detail ?? '',
        Present: participation.Present ?? false,
      }}
      enregistrer={async ({ ActiviteUUID, ...reste }) => {
        await (id
          ? appeler('PUT', `${chemin}/${id}`, reste)
          : appeler('POST', chemin, { ActiviteUUID, ...reste }));
        await surEnregistrement();
      }}
      surFermeture={surFermeture}
    >
      <ChoixActivite modifiable={!id} />
      <ChampDate
        name="DatePresta"
        label="Date"
        futurPermis
        extra="Par défaut, la date de début de l'activité."
      />
      <Form.Item
        name="Detail"
        label="Détail"
        extra="Remplace la description de l'activité dans cette fiche."
      >
        <Input maxLength={255} />
      </Form.Item>
      <Form.Item name="Present" valuePropName="checked">
        <Checkbox>Présent</Checkbox>
      </Form.Item>
    </FenetreSaisie>
  );
}

/** Liste des activités et prestations ; la date de début devient la date proposée. */
function ChoixActivite({ modifiable }: { modifiable: boolean }) {
  const form = Form.useFormInstance<Saisie>();
  const [activites, setActivites] = useState<Activite[]>([]);

  useEffect(() => {
    appeler<Activite[]>('GET', '/activites?filtre=toutes')
      .then(setActivites)
      .catch(() => undefined); // La zone reste vide : l'enregistrement le signalera
  }, []);

  return (
    <Form.Item
      name="ActiviteUUID"
      label="Activité"
      rules={[{ required: true, message: 'Choisissez une activité' }]}
    >
      <Select
        disabled={!modifiable || undefined}
        showSearch={{ optionFilterProp: 'label' }}
        placeholder="Code ou description"
        options={activites.map((a) => ({
          value: a.PK_UUID,
          label: `${a.Code} - ${a.Description}${
            a.Prestation
              ? ' (prestation)'
              : a.DateDebut
                ? ` (${dateFr(a.DateDebut)})`
                : ''
          }`,
        }))}
        onChange={(id: string) => {
          const choisie = activites.find((a) => a.PK_UUID === id);
          if (choisie?.DateDebut) {
            form.setFieldsValue({ DatePresta: choisie.DateDebut });
          }
        }}
      />
    </Form.Item>
  );
}
