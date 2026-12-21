import { Alert, App, Checkbox, Flex, Input, Modal, Table, Tag } from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ICONES } from '../icones';
import type { Activite, Candidat } from '../types';

/** Choix des membres à inscrire, comme l'écran Attribution de 4D. */
export function Inscription({
  activite,
  surFermeture,
  surInscription,
}: {
  activite: Activite;
  surFermeture: () => void;
  surInscription: () => Promise<void>;
}) {
  const { message } = App.useApp();
  const [saisie, setSaisie] = useState('');
  const [recherche, setRecherche] = useState('');
  // Case cochée par défaut, comme dans 4D
  const [sansEntreprises, setSansEntreprises] = useState(true);
  const [candidats, setCandidats] = useState<Candidat[]>();
  const [erreur, setErreur] = useState<string>();
  const [choisis, setChoisis] = useState<string[]>([]);
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    const minuterie = window.setTimeout(() => setRecherche(saisie.trim()), 250);
    return () => window.clearTimeout(minuterie);
  }, [saisie]);

  useEffect(() => {
    const annulation = new AbortController();
    const requete = new URLSearchParams({
      recherche,
      sansEntreprises: String(sansEntreprises),
    });
    setCandidats(undefined);
    appeler<Candidat[]>(
      'GET',
      `/activites/${activite.PK_UUID}/candidats?${requete}`,
      undefined,
      annulation.signal,
    )
      .then((lus) => {
        setCandidats(lus);
        setErreur(undefined);
      })
      .catch((e: unknown) => {
        if (!annulation.signal.aborted) setErreur(messageErreur(e));
      });
    return () => annulation.abort();
  }, [activite.PK_UUID, recherche, sansEntreprises]);

  const inscrire = async () => {
    setEnvoi(true);

    try {
      const { Inscrits } = await appeler<{ Inscrits: number }>(
        'POST',
        `/activites/${activite.PK_UUID}/participations`,
        { Membres: choisis },
      );
      message.success(
        `${Inscrits} membre${Inscrits > 1 ? 's' : ''} inscrit${Inscrits > 1 ? 's' : ''}`,
      );
      await surInscription();
    } catch (e) {
      setErreur(messageErreur(e));
      setEnvoi(false);
    }
  };

  return (
    <Modal
      open
      width={640}
      title={`Inscrire des membres : ${activite.Code}`}
      okText={`Inscrire la sélection (${choisis.length})`}
      okButtonProps={{ icon: ICONES.ajouter, disabled: !choisis.length }}
      confirmLoading={envoi}
      onOk={inscrire}
      onCancel={surFermeture}
      mask={{ closable: false }}
    >
      <Flex gap={16} wrap align="center" style={{ marginBottom: 12 }}>
        <Input.Search
          allowClear
          aria-label="Rechercher un membre à inscrire"
          placeholder="Nom, prénom ou entreprise"
          maxLength={100}
          style={{ width: 260 }}
          value={saisie}
          onChange={(e) => setSaisie(e.target.value)}
        />
        <Checkbox
          checked={sansEntreprises}
          onChange={(e) => setSansEntreprises(e.target.checked)}
        >
          Sans les entreprises
        </Checkbox>
      </Flex>
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginBottom: 12 }}
        />
      )}
      <Table<Candidat>
        rowKey="PK_UUID"
        size="small"
        loading={!candidats && !erreur}
        dataSource={candidats}
        pagination={false}
        scroll={{ y: 360 }}
        locale={{ emptyText: 'Aucun membre à inscrire' }}
        rowSelection={{
          selectedRowKeys: choisis,
          preserveSelectedRowKeys: true,
          onChange: (cles) => setChoisis(cles as string[]),
        }}
        onRow={(c) => ({
          // Un clic sur la ligne coche ou décoche le membre
          onClick: () =>
            setChoisis((avant) =>
              avant.includes(c.PK_UUID)
                ? avant.filter((id) => id !== c.PK_UUID)
                : [...avant, c.PK_UUID],
            ),
          style: { cursor: 'pointer' },
        })}
        columns={[
          { title: 'Membre', dataIndex: 'NomComplet' },
          {
            title: 'État',
            width: 200,
            render: (_, c) => (
              <>
                {c.EstUnProspect && <Tag color="blue">Prospect</Tag>}
                {c.DateSortie ? (
                  <Tag>Sorti</Tag>
                ) : (
                  !c.Actif && <Tag color="orange">Inactif</Tag>
                )}
              </>
            ),
          },
        ]}
      />
    </Modal>
  );
}
