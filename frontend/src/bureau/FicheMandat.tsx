import {
  Alert,
  App,
  AutoComplete,
  Button,
  Col,
  Divider,
  Flex,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Table,
  Tag,
  Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ChampDate, dateFr } from '../dates';
import { ICONES } from '../icones';
import { FenetreSaisie } from '../membre/FenetreSaisie';
import type { CandidatBureau, FicheMandat, Personne } from './types';
import { periodeMandat } from './types';

interface SaisieMandat {
  DateDebut: string | null;
  DateFin: string | null;
  DateAG: string | null;
  Description: string;
}

const VIDE: SaisieMandat = {
  DateDebut: null,
  DateFin: null,
  DateAG: null,
  Description: '',
};

/** Fiche d'un mandat (« Edition du bureau / comité » de 4D) : dates, description et personnes. */
export function FicheMandatFenetre({
  id,
  surFermeture,
  surChangement,
}: {
  /** Absent : mandat à créer. */
  id?: string;
  surFermeture: () => void;
  surChangement: () => void;
}) {
  const { message, modal } = App.useApp();
  const [form] = Form.useForm<SaisieMandat>();
  const [fiche, setFiche] = useState<FicheMandat>();
  const [erreur, setErreur] = useState<string>();
  const [envoi, setEnvoi] = useState(false);
  const [ajout, setAjout] = useState(false);
  const [fonction, setFonction] = useState<Personne>();
  const [fonctions, setFonctions] = useState<string[]>([]);

  useEffect(() => {
    if (!id) return;
    const annulation = new AbortController();
    appeler<FicheMandat>('GET', `/bureau/${id}`, undefined, annulation.signal)
      .then((lue) => {
        setFiche(lue);
        form.setFieldsValue(lue);
      })
      .catch((e: unknown) => {
        if (!annulation.signal.aborted) setErreur(messageErreur(e));
      });
    return () => annulation.abort();
  }, [id, form]);

  // Relues à chaque ouverture d'une fenêtre de fonction : une fonction libre a pu être ajoutée
  useEffect(() => {
    appeler<string[]>('GET', '/bureau/fonctions')
      .then(setFonctions)
      .catch(() => undefined); // Saisie libre toujours possible
  }, [ajout, fonction]);

  /** Fiche renvoyée par le serveur après une modification. */
  const recevoir = (nouvelle: FicheMandat) => {
    setFiche(nouvelle);
    surChangement();
  };

  const enregistrer = async (saisie: SaisieMandat) => {
    setEnvoi(true);
    setErreur(undefined);

    try {
      const corps = { ...VIDE, ...saisie };
      recevoir(
        await (fiche
          ? appeler<FicheMandat>('PUT', `/bureau/${fiche.PK_UUID}`, corps)
          : appeler<FicheMandat>('POST', '/bureau', corps)),
      );
      message.success(fiche ? 'Mandat enregistré' : 'Mandat créé');
    } catch (e) {
      setErreur(messageErreur(e));
    }

    setEnvoi(false);
  };

  const retirer = (p: Personne) =>
    modal.confirm({
      title: `Retirer ${p.Prenom} ${p.Nom} de ce mandat ?`,
      okText: 'Retirer',
      okButtonProps: { danger: true, icon: ICONES.supprimer },
      onOk: async () => {
        try {
          recevoir(
            await appeler<FicheMandat>(
              'DELETE',
              `/bureau/${fiche!.PK_UUID}/personnes/${p.PK_UUID}`,
            ),
          );
        } catch (e) {
          message.error(messageErreur(e));
        }
      },
    });

  return (
    <Modal
      open
      width={820}
      title={
        fiche
          ? `Mandat ${periodeMandat(fiche, dateFr)}`
          : id
            ? 'Mandat'
            : 'Nouveau mandat vide'
      }
      onCancel={surFermeture}
      mask={{ closable: false }}
      footer={<Button onClick={surFermeture}>Fermer</Button>}
    >
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginBottom: 16 }}
        />
      )}
      {fiche && fiche.Chevauchements.length > 0 && (
        <Alert
          type="warning"
          showIcon
          title="Les dates de ce mandat chevauchent celles d'un autre mandat."
          description="Vérifiez la fin du mandat précédent. Ce n'est pas bloquant."
          style={{ marginBottom: 16 }}
        />
      )}
      <Form<SaisieMandat>
        form={form}
        layout="vertical"
        requiredMark={false}
        initialValues={VIDE}
        onFinish={enregistrer}
        disabled={!!id && !fiche}
      >
        <Row gutter={16}>
          <Col xs={24} sm={8}>
            <ChampDate
              name="DateDebut"
              label="Début du mandat"
              futurPermis
              rules={[{ required: true, message: 'Indiquez la date de début' }]}
            />
          </Col>
          <Col xs={24} sm={8}>
            <ChampDate
              name="DateFin"
              label="Fin du mandat"
              futurPermis
              extra="Vide si elle n'est pas connue."
              dependencies={['DateDebut']}
              rules={[
                ({ getFieldValue }) => ({
                  validator: (_regle, fin: string | null) => {
                    const debut = getFieldValue('DateDebut') as string | null;
                    return fin && debut && fin < debut
                      ? Promise.reject(
                          new Error('La fin ne peut pas précéder le début'),
                        )
                      : Promise.resolve();
                  },
                }),
              ]}
            />
          </Col>
          <Col xs={24} sm={8}>
            <ChampDate
              name="DateAG"
              label="Assemblée générale"
              futurPermis
              extra="AG qui a élu ce bureau, ou prochaine AG."
            />
          </Col>
        </Row>
        <Form.Item name="Description" label="Description">
          <Input.TextArea
            autoSize={{ minRows: 1, maxRows: 4 }}
            maxLength={2000}
          />
        </Form.Item>
        <Flex justify="end">
          <Button
            type="primary"
            htmlType="submit"
            icon={ICONES.enregistrer}
            loading={envoi}
          >
            {fiche ? 'Enregistrer les dates' : 'Créer le mandat'}
          </Button>
        </Flex>
      </Form>
      <Divider />
      <Flex align="center" justify="space-between" gap={8} wrap>
        <Typography.Title level={2} style={{ fontSize: 18, margin: 0 }}>
          Personnes
        </Typography.Title>
        <Button
          icon={ICONES.ajouter}
          disabled={!fiche}
          title={fiche ? undefined : "Créez d'abord le mandat"}
          onClick={() => setAjout(true)}
        >
          Ajouter une personne
        </Button>
      </Flex>
      <Table<Personne>
        rowKey="PK_UUID"
        size="small"
        style={{ marginTop: 12 }}
        dataSource={fiche?.Personnes}
        pagination={false}
        scroll={{ x: 'max-content' }}
        locale={{
          emptyText: fiche
            ? 'Personne dans ce mandat'
            : 'Créez le mandat pour y ajouter des personnes',
        }}
        columns={[
          { title: 'Fonction', dataIndex: 'Libelle', width: 200 },
          {
            title: 'Nom',
            render: (_, p) => (
              <Flex gap={8} wrap align="center">
                {[p.Civilite, p.Nom, p.Prenom].filter(Boolean).join(' ')}
                {p.MembreSupprime && (
                  <Tag title="Nom gardé du jour de la suppression du membre">
                    Membre supprimé
                  </Tag>
                )}
              </Flex>
            ),
          },
          {
            title: 'Actions',
            align: 'right',
            width: 210,
            render: (_, p) => (
              <>
                <Button
                  type="link"
                  size="small"
                  icon={ICONES.modifier}
                  onClick={() => setFonction(p)}
                >
                  Fonction
                </Button>
                <Button
                  type="link"
                  size="small"
                  danger
                  icon={ICONES.supprimer}
                  onClick={() => retirer(p)}
                >
                  Retirer
                </Button>
              </>
            ),
          },
        ]}
      />
      {ajout && fiche && (
        <AjoutPersonne
          fiche={fiche}
          fonctions={fonctions}
          surFermeture={() => setAjout(false)}
          surAjout={recevoir}
        />
      )}
      {fonction && fiche && (
        <FenetreSaisie<{ Fonction: string }>
          titre={`Fonction de ${fonction.Prenom} ${fonction.Nom}`}
          valeurs={{ Fonction: fonction.Fonction }}
          enregistrer={async (saisie) =>
            recevoir(
              await appeler<FicheMandat>(
                'PUT',
                `/bureau/${fiche.PK_UUID}/personnes/${fonction.PK_UUID}`,
                saisie,
              ),
            )
          }
          surFermeture={() => setFonction(undefined)}
        >
          <ChampFonction fonctions={fonctions} />
        </FenetreSaisie>
      )}
    </Modal>
  );
}

/** Fonction choisie dans la liste ou saisie librement (décision A). */
function ChampFonction({ fonctions }: { fonctions: string[] }) {
  return (
    <Form.Item
      name="Fonction"
      label="Fonction"
      extra="Choisie dans la liste ou saisie librement. Elle s'accorde à l'affichage (Présidente, Trésorière…)."
      rules={[
        {
          required: true,
          whitespace: true,
          message: 'La fonction est obligatoire',
        },
      ]}
    >
      <AutoComplete
        maxLength={100}
        options={fonctions.map((f) => ({ value: f }))}
        showSearch={{
          filterOption: (texte, option) =>
            sansAccent(String(option?.value ?? '')).includes(sansAccent(texte)),
        }}
      />
    </Form.Item>
  );
}

function AjoutPersonne({
  fiche,
  fonctions,
  surFermeture,
  surAjout,
}: {
  fiche: FicheMandat;
  fonctions: string[];
  surFermeture: () => void;
  surAjout: (fiche: FicheMandat) => void;
}) {
  const [candidats, setCandidats] = useState<CandidatBureau[]>();

  useEffect(() => {
    appeler<CandidatBureau[]>('GET', `/bureau/${fiche.PK_UUID}/candidats`)
      .then(setCandidats)
      .catch(() => setCandidats([]));
  }, [fiche.PK_UUID]);

  return (
    <FenetreSaisie<{ MembreUUID: string; Fonction: string }>
      titre="Ajouter une personne"
      valeurs={{}}
      action={{ texte: 'Ajouter', icone: ICONES.ajouter }}
      enregistrer={async (saisie) =>
        surAjout(
          await appeler<FicheMandat>(
            'POST',
            `/bureau/${fiche.PK_UUID}/personnes`,
            saisie,
          ),
        )
      }
      surFermeture={surFermeture}
    >
      <Form.Item
        name="MembreUUID"
        label="Membre"
        extra="Membres sans entreprise, pas encore dans ce mandat."
        rules={[{ required: true, message: 'Choisissez un membre' }]}
      >
        <Select
          loading={!candidats}
          placeholder="Nom ou prénom"
          notFoundContent="Aucun membre à ajouter"
          showSearch={{
            filterOption: (texte, option) =>
              sansAccent(String(option?.title ?? '')).includes(
                sansAccent(texte),
              ),
          }}
          options={candidats?.map((c) => ({
            value: c.PK_UUID,
            title: c.NomComplet,
            label: (
              <>
                {c.NomComplet}{' '}
                {c.DateSortie ? (
                  <Tag>Sorti</Tag>
                ) : c.EstUnProspect ? (
                  <Tag color="blue">Prospect</Tag>
                ) : (
                  !c.Actif && <Tag color="orange">Inactif</Tag>
                )}
              </>
            ),
          }))}
        />
      </Form.Item>
      <ChampFonction fonctions={fonctions} />
    </FenetreSaisie>
  );
}

const sansAccent = (texte: string) =>
  texte.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('fr-FR');
