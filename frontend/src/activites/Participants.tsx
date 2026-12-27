import {
  Alert,
  App,
  Button,
  Checkbox,
  Drawer,
  Flex,
  Popconfirm,
  Table,
  Typography,
} from 'antd';
import { useCallback, useEffect, useRef, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import type { Activite, Participant } from '../types';
import { imprimerPresence } from './FeuillePresence';
import { Inscription } from './Inscription';

/**
 * Participants d'une activité, comme l'écran Participations de 4D.
 * Prestation (sans date) : « bénéficiaires », sans présence à noter (pas de séance datée).
 */
export function Participants({
  activite,
  surFermeture,
  surChangement,
}: {
  activite: Activite;
  surFermeture: () => void;
  surChangement: () => void;
}) {
  const { message } = App.useApp();
  const [participants, setParticipants] = useState<Participant[]>();
  const [erreur, setErreur] = useState<string>();
  const [choisis, setChoisis] = useState<string[]>([]);
  const [inscription, setInscription] = useState(false);
  const file = useRef<Promise<void>>(Promise.resolve());
  const enAttente = useRef(0);
  const chemin = `/activites/${activite.PK_UUID}/participations`;

  const charger = useCallback(async () => {
    try {
      setParticipants(await appeler<Participant[]>('GET', chemin));
      setErreur(undefined);
    } catch (e) {
      setErreur(messageErreur(e));
    }
  }, [chemin]);

  useEffect(() => void charger(), [charger]);

  // Actions exécutées une par une, dans l'ordre des clics : aucun clic perdu.
  // La liste n'est relue qu'après la dernière, pour ne pas afficher un état dépassé.
  const agir = (action: () => Promise<unknown>) => {
    enAttente.current++;
    file.current = file.current.then(async () => {
      try {
        await action();
      } catch (e) {
        message.error(messageErreur(e));
      }

      enAttente.current--;

      if (enAttente.current === 0) {
        await charger();
        surChangement();
      }
    });
    return file.current;
  };

  const marquer = (ids: string[], Present: boolean) => {
    // Affiché tout de suite ; la liste est relue après l'enregistrement
    setParticipants((avant) =>
      avant?.map((p) => (ids.includes(p.PK_UUID) ? { ...p, Present } : p)),
    );
    return agir(() =>
      appeler('PUT', `${chemin}/presence`, { Participations: ids, Present }),
    );
  };

  const retirer = () =>
    agir(async () => {
      await appeler('POST', `${chemin}/retirer`, { Participations: choisis });
      setChoisis([]);
    });

  const tous = participants?.map((p) => p.PK_UUID) ?? [];
  const presents = participants?.filter((p) => p.Present).length ?? 0;
  const prestation = activite.Prestation;
  const nombre = participants?.length ?? 0;
  const pluriel = (n: number) => (n > 1 ? 's' : '');

  return (
    <Drawer
      open
      size={760}
      title={`${prestation ? 'Bénéficiaires' : 'Participants'} : ${activite.Code}`}
      onClose={surFermeture}
    >
      <Typography.Paragraph>
        {activite.Description}
        {activite.DateDebut && (
          <Typography.Text type="secondary">
            {' '}
            ({dateFr(activite.DateDebut)}
            {activite.DateFin && ` - ${dateFr(activite.DateFin)}`})
          </Typography.Text>
        )}
      </Typography.Paragraph>
      <Flex gap={8} wrap style={{ marginBottom: 16 }}>
        <Button
          type="primary"
          icon={ICONES.ajouter}
          onClick={() => setInscription(true)}
        >
          Inscrire des membres
        </Button>
        {!prestation && (
          <>
            <Button
              icon={ICONES.present}
              disabled={!tous.length}
              onClick={() => marquer(tous, true)}
            >
              Tous présents
            </Button>
            <Button
              icon={ICONES.absent}
              disabled={!tous.length}
              onClick={() => marquer(tous, false)}
            >
              Tous absents
            </Button>
            <Button
              icon={ICONES.imprimer}
              disabled={!tous.length}
              onClick={() =>
                imprimerPresence(activite, participants ?? []).catch(
                  (e: unknown) => message.error(messageErreur(e)),
                )
              }
            >
              Imprimer la feuille de présence
            </Button>
          </>
        )}
      </Flex>
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginBottom: 16 }}
        />
      )}
      <Flex align="center" justify="space-between" gap={8} wrap>
        <Typography.Text type="secondary">
          {participants &&
            (prestation
              ? `Fournie ${nombre} fois`
              : `${nombre} participant${pluriel(nombre)}, ${presents} présent${pluriel(presents)}`)}
        </Typography.Text>
        {choisis.length > 0 && (
          <Popconfirm
            title={`Retirer ${choisis.length} ${prestation ? 'ligne' : 'participant'}${pluriel(choisis.length)} ?`}
            okText="Retirer"
            onConfirm={retirer}
          >
            <Button danger icon={ICONES.supprimer}>
              Retirer la sélection ({choisis.length})
            </Button>
          </Popconfirm>
        )}
      </Flex>
      <Table<Participant>
        rowKey="PK_UUID"
        size="small"
        style={{ marginTop: 8 }}
        loading={!participants && !erreur}
        dataSource={participants}
        pagination={false}
        locale={{
          emptyText: prestation ? 'Aucun bénéficiaire' : 'Aucun participant',
        }}
        rowSelection={{
          selectedRowKeys: choisis,
          onChange: (cles) => setChoisis(cles as string[]),
        }}
        columns={[
          {
            title: prestation ? 'Bénéficiaire' : 'Participant',
            dataIndex: 'NomComplet',
          },
          ...(prestation
            ? [
                {
                  title: 'Date',
                  width: 120,
                  render: (_: unknown, p: Participant) => dateFr(p.DatePresta),
                },
              ]
            : [
                {
                  title: 'Présent',
                  width: 90,
                  align: 'center' as const,
                  render: (_: unknown, p: Participant) => (
                    <Checkbox
                      checked={p.Present}
                      aria-label={`${p.NomComplet} présent`}
                      onChange={(e) => marquer([p.PK_UUID], e.target.checked)}
                    />
                  ),
                },
              ]),
        ]}
      />
      {inscription && (
        <Inscription
          activite={activite}
          surFermeture={() => setInscription(false)}
          surInscription={async () => {
            setInscription(false);
            await charger();
            surChangement();
          }}
        />
      )}
    </Drawer>
  );
}
