import {
  Alert,
  App,
  Button,
  Checkbox,
  Col,
  Divider,
  Flex,
  Form,
  Input,
  Modal,
  Progress,
  Radio,
  Row,
  Select,
  Table,
  Tag,
  Typography,
  Upload,
} from 'antd';
import type { UploadFile } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ChampDate, dateFr } from '../dates';
import { ICONES } from '../icones';
import type { Genre, InfosReunion } from './modeleConvocation';
import {
  GENRES,
  objetConvocation,
  texteConvocation,
} from './modeleConvocation';

type Population = 'bureau' | 'assemblee';

interface Convoque {
  MembreUUID: string;
  Nom: string;
  Fonction: string;
  Email: string;
  EmailDe: string | null;
}

interface EtatConvocation {
  Etape: 'aucun' | 'envoi' | 'termine' | 'arrete' | 'interrompu';
  MandatUUID: string | null;
  Objet: string;
  Total: number;
  Fait: number;
  Reussis: number;
  Echecs: { Adresse: string; Noms: string; Message: string }[];
  PauseJusqua: string | null;
}

interface ConvocationPassee {
  PK_UUID: string;
  Date: string | null;
  Heure: number | null;
  Objet: string;
  PiecesJointes: number;
  Envoyes: number;
  Echecs: number;
}

interface Preparation {
  MessagerieReglee: boolean;
  Association: string;
  Signature: string;
  EmailAssociation: string;
  Convoques: Convoque[];
  Messages: number;
  DureeSecondes: number;
  Historique: ConvocationPassee[];
  Etat: EtatConvocation;
}

interface Saisie extends InfosReunion {
  Population: Population;
  Inactifs: boolean;
  Objet: string;
  Texte: string;
}

const MO = 1024 * 1024;
const TAILLE_MAX = 10 * MO;
const PIECES_MAX = 10;

/** Adresses en copie cachée par message, comme le serveur (envoi groupé). */
export const ADRESSES_PAR_MESSAGE = 50;

export function duree(secondes: number): string {
  return secondes < 60
    ? `environ ${Math.max(secondes, 1)} s`
    : `environ ${Math.ceil(secondes / 60)} min`;
}

export function heure(secondes: number | null): string {
  if (secondes === null) return '';
  const h = Math.floor(secondes / 3600);
  const m = Math.floor((secondes % 3600) / 60);
  return `${h} h ${String(m).padStart(2, '0')}`;
}

/**
 * Convocation par e-mail d'une réunion du bureau ou d'une assemblée générale (demandée le 24/12/2026, absente de 4D).
 * Le serveur envoie des messages à l'association, 50 adresses au plus en copie cachée, en arrière-plan :
 * fermer la fenêtre n'arrête pas l'envoi.
 */
export function FenetreConvocation({
  mandat,
  surFermeture,
}: {
  mandat: string;
  surFermeture: () => void;
}) {
  const { modal, message } = App.useApp();
  const [form] = Form.useForm<Saisie>();
  const population = Form.useWatch('Population', form) ?? 'bureau';
  const inactifs = Form.useWatch('Inactifs', form) ?? false;
  const [prep, setPrep] = useState<Preparation>();
  const [erreur, setErreur] = useState<string>();
  const [choisis, setChoisis] = useState<string[]>([]);
  const [pieces, setPieces] = useState<UploadFile[]>([]);
  const [etat, setEtat] = useState<EtatConvocation>();
  const [lancement, setLancement] = useState(false);
  // Texte retouché à la main : il n'est plus refait d'après les informations
  const retouche = useRef(false);
  const [maintenant, setMaintenant] = useState(Date.now());

  const charger = (signal?: AbortSignal) =>
    appeler<Preparation>(
      'GET',
      `/bureau/${mandat}/convocation?population=${population}&inactifs=${inactifs ? 'oui' : 'non'}`,
      undefined,
      signal,
    ).then((lue) => {
      setPrep(lue);
      setErreur(undefined);
      setChoisis(lue.Convoques.filter((c) => c.Email).map((c) => c.MembreUUID));
      if (lue.Etat.Etape !== 'aucun' && lue.Etat.MandatUUID === mandat)
        setEtat(lue.Etat);
      return lue;
    });

  useEffect(() => {
    const annulation = new AbortController();
    charger(annulation.signal).catch((e: unknown) => {
      if (!annulation.signal.aborted) setErreur(messageErreur(e));
    });
    return () => annulation.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [population, inactifs]);

  // Modèle refait tant que le texte n'a pas été retouché
  const refaire = (
    association = prep?.Association ?? '',
    signature = prep?.Signature ?? '',
  ) => {
    const infos = form.getFieldsValue();
    form.setFieldsValue({
      Objet: objetConvocation(infos),
      Texte: texteConvocation(infos, association, signature),
    });
  };

  useEffect(() => {
    if (prep && !form.getFieldValue('Texte')) {
      refaire(prep.Association, prep.Signature);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prep]);

  // Avancement lu toutes les secondes pendant l'envoi
  const enCours = etat?.Etape === 'envoi';
  useEffect(() => {
    if (!enCours) return;
    const minuterie = setInterval(() => {
      setMaintenant(Date.now());
      appeler<EtatConvocation>('GET', `/bureau/${mandat}/convocation/etat`)
        .then((lu) => {
          setEtat(lu);
          if (lu.Etape !== 'envoi') void charger();
        })
        .catch(() => undefined);
    }, 1000);
    return () => clearInterval(minuterie);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enCours]);

  const convoques = prep?.Convoques ?? [];
  const sansAdresse = convoques.filter((c) => !c.Email);
  // Sans adresse e-mail : signalés au-dessus de la liste, pas proposés
  const avecAdresse = convoques.filter((c) => c.Email);
  const adresses = new Set(
    convoques
      .filter((c) => c.Email && choisis.includes(c.MembreUUID))
      .map((c) => c.Email.toLowerCase()),
  ).size;
  // 50 adresses au plus par message, en copie cachée
  const messages = Math.ceil(adresses / ADRESSES_PAR_MESSAGE);
  const taille = pieces.reduce((t, p) => t + (p.size ?? 0), 0);
  const tropLourd = taille > TAILLE_MAX;

  const envoyer = async () => {
    try {
      await form.validateFields();
    } catch {
      return;
    }

    const saisie = form.getFieldsValue();
    modal.confirm({
      title: `Envoyer ${messages} message${messages > 1 ? 's' : ''} ?`,
      content: `« ${saisie.Objet} », ${pieces.length ? `avec ${pieces.length} pièce${pieces.length > 1 ? 's' : ''} jointe${pieces.length > 1 ? 's' : ''}, ` : ''}${messages} message${messages > 1 ? 's' : ''} à l'association, les personnes en copie cachée (chacune ne voit que son adresse). Durée : ${duree(prep?.DureeSecondes ?? 0)}. L'envoi continue sur le serveur même si vous fermez cette fenêtre.`,
      okText: 'Envoyer',
      cancelText: 'Annuler',
      onOk: async () => {
        const corps = new FormData();
        corps.append('Population', saisie.Population);
        corps.append('Inactifs', saisie.Inactifs ? 'oui' : 'non');
        corps.append('Objet', saisie.Objet);
        corps.append('Texte', saisie.Texte);
        corps.append('Membres', JSON.stringify(choisis));
        pieces.forEach((p) => {
          if (p.originFileObj) corps.append('pieces', p.originFileObj, p.name);
        });
        setLancement(true);
        try {
          setEtat(
            await appeler<EtatConvocation>(
              'POST',
              `/bureau/${mandat}/convocation`,
              corps,
            ),
          );
        } catch (e) {
          message.error(messageErreur(e));
        } finally {
          setLancement(false);
        }
      },
    });
  };

  const arreter = () =>
    appeler<EtatConvocation>('POST', `/bureau/${mandat}/convocation/arret`)
      .then(setEtat)
      .catch((e: unknown) => message.error(messageErreur(e)));

  return (
    <Modal
      open
      title="Convoquer par e-mail"
      width={900}
      onCancel={surFermeture}
      footer={
        <Flex justify="end" gap={8}>
          <Button onClick={surFermeture}>Fermer</Button>
          {enCours ? (
            <Button danger onClick={arreter}>
              Arrêter après ce message
            </Button>
          ) : (
            <Button
              type="primary"
              icon={ICONES.envoyer}
              loading={lancement}
              disabled={
                !prep?.MessagerieReglee ||
                !prep.EmailAssociation ||
                !adresses ||
                tropLourd
              }
              onClick={envoyer}
            >
              {messages > 1 ? `Envoyer ${messages} messages` : 'Envoyer'}
            </Button>
          )}
        </Flex>
      }
    >
      {prep && !prep.MessagerieReglee && (
        <Alert
          type="warning"
          showIcon
          title="La messagerie n'est pas réglée : rien ne peut partir. Remplissez d'abord Paramètres, Messagerie."
          style={{ marginBottom: 16 }}
        />
      )}
      {prep && prep.MessagerieReglee && !prep.EmailAssociation && (
        <Alert
          type="warning"
          showIcon
          title="L'adresse e-mail de l'association n'est pas renseignée : chaque message lui est adressé (les personnes sont en copie cachée). Remplissez d'abord Paramètres, Association."
          style={{ marginBottom: 16 }}
        />
      )}
      {etat && etat.Etape !== 'aucun' && (
        <Avancement etat={etat} maintenant={maintenant} />
      )}
      <Form<Saisie>
        form={form}
        layout="vertical"
        disabled={enCours}
        initialValues={{
          Genre: 'bureau',
          Population: 'bureau',
          Inactifs: false,
          Date: null,
          Heure: '',
          Lieu: '',
          OrdreDuJour: '',
          Objet: '',
          Texte: '',
        }}
        onValuesChange={(change: Partial<Saisie>) => {
          if ('Genre' in change) {
            form.setFieldValue(
              'Population',
              change.Genre === 'bureau' ? 'bureau' : 'assemblee',
            );
          }
          if ('Objet' in change || 'Texte' in change) {
            retouche.current = true;
          } else if (
            !retouche.current &&
            ['Genre', 'Date', 'Heure', 'Lieu', 'OrdreDuJour'].some(
              (c) => c in change,
            )
          ) {
            refaire();
          }
        }}
      >
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item name="Genre" label="Réunion">
              <Select
                options={(Object.keys(GENRES) as Genre[]).map((g) => ({
                  value: g,
                  label: GENRES[g][0].toUpperCase() + GENRES[g].slice(1),
                }))}
              />
            </Form.Item>
          </Col>
          <Col xs={12} md={5}>
            <ChampDate name="Date" label="Date" futurPermis />
          </Col>
          <Col xs={12} md={4}>
            <Form.Item name="Heure" label="Heure">
              <Input placeholder="18:30" maxLength={10} />
            </Form.Item>
          </Col>
          <Col xs={24} md={7}>
            <Form.Item name="Lieu" label="Lieu">
              <Input maxLength={200} />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item name="OrdreDuJour" label="Ordre du jour">
          <Input.TextArea
            autoSize={{ minRows: 2, maxRows: 8 }}
            maxLength={5000}
          />
        </Form.Item>
        <Divider titlePlacement="start">Message</Divider>
        <Form.Item
          name="Objet"
          label="Objet"
          rules={[
            {
              required: true,
              whitespace: true,
              message: "L'objet est obligatoire",
            },
          ]}
        >
          <Input maxLength={200} />
        </Form.Item>
        <Form.Item
          name="Texte"
          label={
            <Flex gap={8} align="center">
              Texte
              <Button
                size="small"
                type="link"
                onClick={() => {
                  retouche.current = false;
                  refaire();
                }}
              >
                Refaire d'après les informations
              </Button>
            </Flex>
          }
          rules={[
            {
              required: true,
              whitespace: true,
              message: 'Le message est obligatoire',
            },
          ]}
        >
          <Input.TextArea
            autoSize={{ minRows: 6, maxRows: 16 }}
            maxLength={10_000}
          />
        </Form.Item>
        <Form.Item
          label={`Pièces jointes (${PIECES_MAX} fichiers et 10 Mo au total au plus)`}
          validateStatus={tropLourd ? 'error' : undefined}
          help={
            tropLourd
              ? `Trop lourd : ${(taille / MO).toFixed(1)} Mo pour 10 Mo au plus`
              : undefined
          }
        >
          <Upload
            multiple
            fileList={pieces}
            maxCount={PIECES_MAX}
            beforeUpload={() => false}
            onChange={({ fileList }) => setPieces(fileList)}
          >
            <Button icon={ICONES.joindre}>Joindre des fichiers</Button>
          </Upload>
        </Form.Item>
        <Divider titlePlacement="start">Destinataires</Divider>
        <Flex gap={16} align="center" wrap>
          <Form.Item name="Population" noStyle>
            <Radio.Group
              options={[
                { value: 'bureau', label: 'Membres du bureau' },
                { value: 'assemblee', label: 'Tous les membres' },
              ]}
            />
          </Form.Item>
          {population === 'assemblee' && (
            <Form.Item name="Inactifs" valuePropName="checked" noStyle>
              <Checkbox>Avec les membres inactifs</Checkbox>
            </Form.Item>
          )}
        </Flex>
      </Form>
      {erreur && (
        <Alert type="error" showIcon title={erreur} style={{ marginTop: 16 }} />
      )}
      {sansAdresse.length > 0 && (
        <Alert
          type="warning"
          showIcon
          style={{ marginTop: 16 }}
          title={`${sansAdresse.length} personne${sansAdresse.length > 1 ? 's' : ''} sans adresse e-mail, à convoquer autrement`}
          description={sansAdresse.map((c) => c.Nom).join(', ')}
        />
      )}
      <Table<Convoque>
        rowKey="MembreUUID"
        size="small"
        style={{ marginTop: 16 }}
        loading={!prep && !erreur}
        dataSource={avecAdresse}
        pagination={avecAdresse.length > 20 ? { pageSize: 20 } : false}
        scroll={{ x: 'max-content' }}
        rowSelection={{
          selectedRowKeys: choisis,
          onChange: (cles) => setChoisis(cles as string[]),
          getCheckboxProps: () => ({ disabled: enCours }),
        }}
        columns={[
          { title: 'Nom', dataIndex: 'Nom' },
          { title: 'Fonction', dataIndex: 'Fonction' },
          {
            title: 'Adresse',
            render: (_, c) => (
              <>
                {c.Email}
                {c.EmailDe && (
                  <Typography.Text type="secondary">
                    {' '}
                    (adresse de {c.EmailDe})
                  </Typography.Text>
                )}
              </>
            ),
          },
        ]}
      />
      {prep && (
        <Typography.Paragraph type="secondary" style={{ marginTop: 8 }}>
          {messages} message{messages > 1 ? 's' : ''} adressé
          {messages > 1 ? 's' : ''} à l'association (
          {prep.EmailAssociation || 'adresse à renseigner'}), avec au plus{' '}
          {ADRESSES_PAR_MESSAGE} adresses en copie cachée : personne ne voit les
          adresses des autres, et une famille qui partage une adresse ne le
          reçoit qu'une fois. Un message toutes les 3 s.
        </Typography.Paragraph>
      )}
      {prep && prep.Historique.length > 0 && (
        <>
          <Divider titlePlacement="start">
            Convocations déjà envoyées pour ce mandat
          </Divider>
          <Table<ConvocationPassee>
            rowKey="PK_UUID"
            size="small"
            dataSource={prep.Historique}
            pagination={false}
            columns={[
              {
                title: 'Le',
                render: (_, h) => `${dateFr(h.Date)} à ${heure(h.Heure)}`,
              },
              { title: 'Objet', dataIndex: 'Objet' },
              { title: 'Pièces', dataIndex: 'PiecesJointes' },
              { title: 'Envoyés', dataIndex: 'Envoyes' },
              {
                title: 'Échecs',
                render: (_, h) =>
                  h.Echecs ? <Tag color="red">{h.Echecs}</Tag> : 0,
              },
            ]}
          />
        </>
      )}
    </Modal>
  );
}

/** Avancement et résultat d'un envoi en série (convocation, e-mail aux membres). */
export function Avancement({
  etat,
  maintenant,
}: {
  etat: Pick<
    EtatConvocation,
    'Etape' | 'Fait' | 'Total' | 'Reussis' | 'Echecs' | 'PauseJusqua'
  >;
  maintenant: number;
}) {
  const pause = etat.PauseJusqua
    ? Math.max(0, Math.ceil((Date.parse(etat.PauseJusqua) - maintenant) / 1000))
    : 0;
  const titre = {
    aucun: '',
    envoi: `Envoi en cours : ${etat.Fait} sur ${etat.Total}`,
    termine: `Envoi terminé : ${etat.Reussis} message${etat.Reussis > 1 ? 's' : ''} parti${etat.Reussis > 1 ? 's' : ''} sur ${etat.Total}`,
    arrete: `Envoi arrêté à votre demande : ${etat.Reussis} parti${etat.Reussis > 1 ? 's' : ''} sur ${etat.Total}`,
    interrompu: `Envoi interrompu après plusieurs échecs de suite : ${etat.Reussis} parti${etat.Reussis > 1 ? 's' : ''} sur ${etat.Total}. Vérifiez Paramètres, Messagerie.`,
  }[etat.Etape];
  const type =
    etat.Etape === 'envoi'
      ? 'info'
      : etat.Etape === 'termine' && !etat.Echecs.length
        ? 'success'
        : 'warning';
  return (
    <Alert
      type={type}
      showIcon
      role="status"
      style={{ marginBottom: 16 }}
      title={titre}
      description={
        <>
          {etat.Etape === 'envoi' && (
            <>
              <Progress
                percent={Math.round(
                  (etat.Fait / Math.max(etat.Total, 1)) * 100,
                )}
              />
              {pause > 0
                ? `Pause pour le serveur de messagerie : reprise dans ${pause} s.`
                : "L'envoi continue sur le serveur même si vous fermez cette fenêtre."}
            </>
          )}
          {etat.Echecs.length > 0 && (
            <ul style={{ margin: '8px 0 0', paddingLeft: 20 }}>
              {etat.Echecs.map((e) => (
                <li key={e.Adresse}>
                  {e.Noms} ({e.Adresse}) : {e.Message}
                </li>
              ))}
            </ul>
          )}
        </>
      }
    />
  );
}
