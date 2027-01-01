import {
  Alert,
  App,
  Button,
  Flex,
  Input,
  Modal,
  Popconfirm,
  Select,
  Table,
  Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ICONES } from '../icones';
import type { MembreListe } from '../types';

export interface Groupe {
  PK_UUID: string;
  Nom: string;
  NbMembres: number;
}

interface MembreGroupe {
  PK_UUID: string;
  NomComplet: string;
  Entreprise: string;
}

/** Demande un nom (création, renommage, copie). */
function useNom() {
  const { modal } = App.useApp();
  return (titre: string, initial: string) =>
    new Promise<string | null>((fini) => {
      let valeur = initial;
      modal.confirm({
        title: titre,
        icon: null,
        content: (
          <Input
            autoFocus
            aria-label="Nom du groupe"
            defaultValue={initial}
            maxLength={255}
            onChange={(e) => (valeur = e.target.value)}
          />
        ),
        okText: 'Enregistrer',
        cancelText: 'Annuler',
        onOk: () => fini(valeur.trim() || null),
        onCancel: () => fini(null),
      });
    });
}

/**
 * Groupes de membres (bouton « Groupes » de 4D) : création, renommage, copie, suppression ; membres ajoutés un à un
 * ou depuis la liste affichée, retirés par lots.
 */
export function FenetreGroupes({
  liste,
  surFermeture,
}: {
  /** Membres de la liste affichée derrière la fenêtre. */
  liste: MembreListe[];
  surFermeture: () => void;
}) {
  const { message } = App.useApp();
  const demanderNom = useNom();
  const [groupes, setGroupes] = useState<Groupe[]>();
  const [choisi, setChoisi] = useState<string>();
  const [membres, setMembres] = useState<MembreGroupe[]>();
  const [coches, setCoches] = useState<string[]>([]);
  const [erreur, setErreur] = useState<string>();
  const [recherche, setRecherche] = useState('');
  const [candidats, setCandidats] = useState<MembreListe[]>([]);
  const [ajouts, setAjouts] = useState<string[]>([]);

  const chargerGroupes = () =>
    appeler<Groupe[]>('GET', '/groupes')
      .then((g) => {
        setGroupes(g);
        setErreur(undefined);
      })
      .catch((e: unknown) => setErreur(messageErreur(e)));

  const chargerMembres = (id = choisi) => {
    setCoches([]);
    if (!id) return setMembres(undefined);
    appeler<MembreGroupe[]>('GET', `/groupes/${id}/membres`)
      .then(setMembres)
      .catch((e: unknown) => message.error(messageErreur(e)));
  };

  useEffect(() => {
    void chargerGroupes();
  }, []);
  useEffect(() => {
    chargerMembres(choisi);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [choisi]);

  // Membres proposés à l'ajout, d'après la frappe
  useEffect(() => {
    if (recherche.trim().length < 2) return setCandidats([]);
    const annulation = new AbortController();
    const minuterie = window.setTimeout(() => {
      appeler<MembreListe[]>(
        'GET',
        `/membres?${new URLSearchParams({ filtre: 'tous', recherche: recherche.trim() })}`,
        undefined,
        annulation.signal,
      )
        .then(setCandidats)
        .catch(() => undefined);
    }, 250);
    return () => {
      window.clearTimeout(minuterie);
      annulation.abort();
    };
  }, [recherche]);

  const agir = async (action: () => Promise<unknown>, avis?: string) => {
    try {
      await action();
      if (avis) message.success(avis);
      await chargerGroupes();
      chargerMembres();
    } catch (e) {
      message.error(messageErreur(e));
    }
  };

  const groupe = groupes?.find((g) => g.PK_UUID === choisi);
  const dejaLa = new Set(membres?.map((m) => m.PK_UUID));
  const aAjouter = liste.filter((m) => !dejaLa.has(m.PK_UUID));

  const ajouter = (ids: string[]) =>
    agir(async () => {
      const { Ajoutes } = await appeler<{ Ajoutes: number }>(
        'POST',
        `/groupes/${choisi}/membres`,
        { Membres: ids },
      );
      setAjouts([]);
      message.success(
        Ajoutes
          ? `${Ajoutes} membre${Ajoutes > 1 ? 's' : ''} ajouté${Ajoutes > 1 ? 's' : ''}`
          : 'Déjà dans le groupe',
      );
    });

  return (
    <Modal
      open
      title="Groupes de membres"
      width={1000}
      onCancel={surFermeture}
      footer={<Button onClick={surFermeture}>Fermer</Button>}
    >
      {erreur && <Alert type="error" showIcon title={erreur} />}
      <Flex gap={24} wrap align="start">
        <div style={{ flex: '1 1 340px', minWidth: 0 }}>
          <Flex
            justify="space-between"
            align="center"
            style={{ marginBottom: 8 }}
          >
            <Typography.Text strong>Groupes</Typography.Text>
            <Button
              icon={ICONES.ajouter}
              onClick={async () => {
                const Nom = await demanderNom('Nouveau groupe', '');
                if (!Nom) return;
                await agir(async () => {
                  const cree = await appeler<Groupe>('POST', '/groupes', {
                    Nom,
                  });
                  setChoisi(cree.PK_UUID);
                }, 'Groupe créé');
              }}
            >
              Nouveau groupe
            </Button>
          </Flex>
          <Table<Groupe>
            rowKey="PK_UUID"
            size="small"
            loading={!groupes && !erreur}
            dataSource={groupes}
            pagination={false}
            scroll={{ y: 420 }}
            locale={{ emptyText: 'Aucun groupe' }}
            rowSelection={{
              type: 'radio',
              selectedRowKeys: choisi ? [choisi] : [],
              onChange: (cles) => setChoisi(cles[0] as string),
            }}
            onRow={(g) => ({
              onClick: () => setChoisi(g.PK_UUID),
              style: { cursor: 'pointer' },
            })}
            columns={[
              { title: 'Nom', dataIndex: 'Nom' },
              { title: 'Membres', dataIndex: 'NbMembres', width: 90 },
            ]}
          />
        </div>
        <div style={{ flex: '2 1 480px', minWidth: 0 }}>
          {!groupe ? (
            <Typography.Paragraph type="secondary">
              Choisissez un groupe pour voir et modifier ses membres.
            </Typography.Paragraph>
          ) : (
            <>
              <Flex gap={8} wrap align="center" style={{ marginBottom: 8 }}>
                <Typography.Text strong style={{ marginRight: 'auto' }}>
                  {groupe.Nom}
                </Typography.Text>
                <Button
                  size="small"
                  icon={ICONES.modifier}
                  onClick={async () => {
                    const Nom = await demanderNom(
                      'Renommer le groupe',
                      groupe.Nom,
                    );
                    if (Nom && Nom !== groupe.Nom)
                      await agir(
                        () =>
                          appeler('PUT', `/groupes/${groupe.PK_UUID}`, { Nom }),
                        'Groupe renommé',
                      );
                  }}
                >
                  Renommer
                </Button>
                <Button
                  size="small"
                  icon={ICONES.dupliquer}
                  onClick={async () => {
                    const Nom = await demanderNom(
                      'Copier le groupe et ses membres',
                      `${groupe.Nom} - Copie`,
                    );
                    if (!Nom) return;
                    await agir(async () => {
                      const copie = await appeler<Groupe>(
                        'POST',
                        `/groupes/${groupe.PK_UUID}/duplication`,
                        { Nom },
                      );
                      setChoisi(copie.PK_UUID);
                    }, 'Groupe copié');
                  }}
                >
                  Copier
                </Button>
                <Popconfirm
                  title={`Supprimer le groupe « ${groupe.Nom} » ?`}
                  description="Les membres ne sont pas supprimés."
                  okText="Supprimer"
                  cancelText="Annuler"
                  onConfirm={() =>
                    agir(async () => {
                      await appeler('DELETE', `/groupes/${groupe.PK_UUID}`);
                      setChoisi(undefined);
                    }, 'Groupe supprimé')
                  }
                >
                  <Button size="small" danger icon={ICONES.supprimer}>
                    Supprimer
                  </Button>
                </Popconfirm>
              </Flex>
              <Flex gap={8} wrap style={{ marginBottom: 8 }}>
                <Select
                  mode="multiple"
                  showSearch={{ filterOption: false, onSearch: setRecherche }}
                  aria-label="Membres à ajouter"
                  placeholder="Chercher des membres à ajouter (nom, prénom, entreprise)"
                  style={{ flex: 1, minWidth: 260 }}
                  value={ajouts}
                  onChange={setAjouts}
                  notFoundContent={
                    recherche.trim().length < 2
                      ? 'Tapez au moins 2 lettres'
                      : 'Aucun membre'
                  }
                  options={candidats
                    .filter((m) => !dejaLa.has(m.PK_UUID))
                    .map((m) => ({ value: m.PK_UUID, label: m.NomComplet }))}
                />
                <Button
                  type="primary"
                  disabled={!ajouts.length}
                  onClick={() => ajouter(ajouts)}
                >
                  Ajouter
                </Button>
              </Flex>
              <Flex gap={8} wrap style={{ marginBottom: 8 }}>
                <Popconfirm
                  title={`Ajouter les ${aAjouter.length} membres de la liste affichée ?`}
                  okText="Ajouter"
                  cancelText="Annuler"
                  disabled={!aAjouter.length}
                  onConfirm={() => ajouter(aAjouter.map((m) => m.PK_UUID))}
                >
                  <Button disabled={!aAjouter.length}>
                    Ajouter la liste affichée ({aAjouter.length})
                  </Button>
                </Popconfirm>
                <Popconfirm
                  title={`Retirer ${coches.length} membre${coches.length > 1 ? 's' : ''} du groupe « ${groupe.Nom} » ?`}
                  description="Les fiches des membres ne sont pas touchées."
                  okText="Retirer"
                  okButtonProps={{ danger: true }}
                  disabled={!coches.length || undefined}
                  onConfirm={() =>
                    agir(
                      () =>
                        appeler(
                          'POST',
                          `/groupes/${groupe.PK_UUID}/membres/retrait`,
                          {
                            Membres: coches,
                          },
                        ),
                      `${coches.length} membre${coches.length > 1 ? 's' : ''} retiré${coches.length > 1 ? 's' : ''} du groupe`,
                    )
                  }
                >
                  <Button danger disabled={!coches.length || undefined}>
                    Retirer du groupe ({coches.length})
                  </Button>
                </Popconfirm>
              </Flex>
              <Table<MembreGroupe>
                rowKey="PK_UUID"
                size="small"
                loading={!membres}
                dataSource={membres}
                pagination={
                  (membres?.length ?? 0) > 50 ? { pageSize: 50 } : false
                }
                scroll={{ y: 360 }}
                locale={{ emptyText: 'Aucun membre dans ce groupe' }}
                rowSelection={{
                  selectedRowKeys: coches,
                  onChange: (cles) => setCoches(cles as string[]),
                }}
                columns={[{ title: 'Membre', dataIndex: 'NomComplet' }]}
              />
            </>
          )}
        </div>
      </Flex>
    </Modal>
  );
}
