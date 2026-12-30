import {
  Alert,
  App,
  Button,
  Divider,
  Flex,
  Form,
  Input,
  Modal,
  Select,
  Table,
  Tag,
  Typography,
  Upload,
} from 'antd';
import type { UploadFile } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { appeler, messageErreur } from '../api';
import {
  ADRESSES_PAR_MESSAGE,
  Avancement,
  duree,
  heure,
} from '../bureau/Convocation';
import { dateFr } from '../dates';
import type { Groupe } from './Groupes';
import { ICONES } from '../icones';

interface Destinataire {
  MembreUUID: string;
  Nom: string;
  Email: string;
  EmailDe: string | null;
}

interface EtatEnvoi {
  Etape: 'aucun' | 'envoi' | 'termine' | 'arrete' | 'interrompu';
  Nature: 'convocation' | 'publipostage' | null;
  Objet: string;
  Total: number;
  Fait: number;
  Reussis: number;
  Echecs: { Adresse: string; Noms: string; Message: string }[];
  PauseJusqua: string | null;
}

interface MessagePasse {
  PK_UUID: string;
  Date: string | null;
  Heure: number | null;
  Objet: string;
  PiecesJointes: number;
  Envoye: boolean;
  Envoyes: number;
  Echecs: number;
}

interface DetailMessage extends MessagePasse {
  Texte: string;
  Destinataires: { Nom: string; Adresse: string | null; Echec: boolean }[];
}

interface Preparation {
  MessagerieReglee: boolean;
  Association: string;
  Signature: string;
  /** Lettre type « Information générale », signée ; vide si elle n'est pas écrite. */
  TexteInformation: string;
  EmailAssociation: string;
  Destinataires: Destinataire[];
  Messages: number;
  DureeSecondes: number;
  Historique: MessagePasse[];
  Etat: EtatEnvoi;
}

interface Saisie {
  Objet: string;
  Texte: string;
}

const MO = 1024 * 1024;
const TAILLE_MAX = 10 * MO;
const PIECES_MAX = 10;

/**
 * E-mail aux membres de la liste affichée (« Maileur » de 4D) : filtre, recherche et groupe de la liste.
 * Un message par adresse, envoyé en arrière-plan par le serveur : fermer la fenêtre n'arrête pas l'envoi.
 */
export function FenetrePublipostage({
  selection,
  description,
  groupes,
  surFermeture,
}: {
  /** filtre, recherche et groupe de la liste affichée. */
  selection: Record<string, string>;
  /** Liste affichée, en clair (« Membres, groupe Chorale »). */
  description: string;
  /** Groupes proposés : cochés, ils remplacent la liste affichée. */
  groupes: Groupe[];
  surFermeture: () => void;
}) {
  const { modal, message } = App.useApp();
  const [form] = Form.useForm<Saisie>();
  const [prep, setPrep] = useState<Preparation>();
  const [erreur, setErreur] = useState<string>();
  const [choisis, setChoisis] = useState<string[]>([]);
  const [pieces, setPieces] = useState<UploadFile[]>([]);
  const [etat, setEtat] = useState<EtatEnvoi>();
  const [lancement, setLancement] = useState(false);
  const [maintenant, setMaintenant] = useState(Date.now());
  const [detail, setDetail] = useState<DetailMessage>();
  const [coches, setCoches] = useState<string[]>([]);
  // Groupes cochés : leurs membres ; sinon la liste affichée
  const source: Record<string, string> = coches.length
    ? { groupes: coches.join(',') }
    : selection;
  const requete = new URLSearchParams(source).toString();
  const nomsCoches = groupes
    .filter((g) => coches.includes(g.PK_UUID))
    .map((g) => `« ${g.Nom} »`)
    .join(', ');

  const charger = (signal?: AbortSignal) =>
    appeler<Preparation>(
      'GET',
      `/publipostage?${requete}`,
      undefined,
      signal,
    ).then((lue) => {
      setPrep(lue);
      setErreur(undefined);
      if (lue.Etat.Etape !== 'aucun' && lue.Etat.Nature === 'publipostage')
        setEtat(lue.Etat);
      return lue;
    });

  useEffect(() => {
    const annulation = new AbortController();
    charger(annulation.signal)
      .then((lue) => {
        setChoisis(
          lue.Destinataires.filter((d) => d.Email).map((d) => d.MembreUUID),
        );
        form.setFieldsValue({
          Objet: '',
          Texte: lue.TexteInformation || `Bonjour,\n\n\n\n${lue.Signature}`,
        });
      })
      .catch((e: unknown) => {
        if (!annulation.signal.aborted) setErreur(messageErreur(e));
      });
    return () => annulation.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Autres groupes cochés : destinataires relus, tous retenus ; objet et texte gardés
  const premiere = useRef(true);
  useEffect(() => {
    if (premiere.current) {
      premiere.current = false;
      return;
    }
    const annulation = new AbortController();
    charger(annulation.signal)
      .then((lue) =>
        setChoisis(
          lue.Destinataires.filter((d) => d.Email).map((d) => d.MembreUUID),
        ),
      )
      .catch((e: unknown) => {
        if (!annulation.signal.aborted) setErreur(messageErreur(e));
      });
    return () => annulation.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requete]);

  const enCours = etat?.Etape === 'envoi';
  useEffect(() => {
    if (!enCours) return;
    const minuterie = setInterval(() => {
      setMaintenant(Date.now());
      appeler<EtatEnvoi>('GET', '/publipostage/etat')
        .then((lu) => {
          setEtat(lu);
          if (lu.Etape !== 'envoi') void charger();
        })
        .catch(() => undefined);
    }, 1000);
    return () => clearInterval(minuterie);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enCours]);

  const destinataires = prep?.Destinataires ?? [];
  const sansAdresse = destinataires.filter((d) => !d.Email);
  // Sans adresse e-mail : signalés au-dessus de la liste, pas proposés
  const avecAdresse = destinataires.filter((d) => d.Email);
  const adresses = new Set(
    destinataires
      .filter((d) => d.Email && choisis.includes(d.MembreUUID))
      .map((d) => d.Email.toLowerCase()),
  ).size;
  const taille = pieces.reduce((t, p) => t + (p.size ?? 0), 0);
  const tropLourd = taille > TAILLE_MAX;
  // 50 adresses au plus par message ; durée annoncée : 3 s entre deux, 30 s tous les 30
  const messages = Math.ceil(adresses / ADRESSES_PAR_MESSAGE);
  const secondes =
    messages > 1
      ? (messages - 1) * 3 + Math.floor((messages - 1) / 30) * 27
      : 0;

  const envoyer = async () => {
    try {
      await form.validateFields();
    } catch {
      return;
    }
    const saisie = form.getFieldsValue();
    modal.confirm({
      title: `Envoyer ${messages} message${messages > 1 ? 's' : ''} ?`,
      content: `« ${saisie.Objet} », ${pieces.length ? `avec ${pieces.length} pièce${pieces.length > 1 ? 's' : ''} jointe${pieces.length > 1 ? 's' : ''}, ` : ''}${messages} message${messages > 1 ? 's' : ''} à l'association, les personnes en copie cachée (chacune ne voit que son adresse). Durée : ${duree(secondes)}. L'envoi continue sur le serveur même si vous fermez cette fenêtre.`,
      okText: 'Envoyer',
      cancelText: 'Annuler',
      onOk: async () => {
        const corps = new FormData();
        for (const [cle, valeur] of Object.entries(source))
          corps.append(cle, valeur);
        corps.append('Objet', saisie.Objet);
        corps.append('Texte', saisie.Texte);
        corps.append('Membres', JSON.stringify(choisis));
        pieces.forEach((p) => {
          if (p.originFileObj) corps.append('pieces', p.originFileObj, p.name);
        });
        setLancement(true);
        try {
          setEtat(await appeler<EtatEnvoi>('POST', '/publipostage', corps));
        } catch (e) {
          message.error(messageErreur(e));
        } finally {
          setLancement(false);
        }
      },
    });
  };

  const arreter = () =>
    appeler<EtatEnvoi>('POST', '/publipostage/arret')
      .then(setEtat)
      .catch((e: unknown) => message.error(messageErreur(e)));

  const ouvrir = (id: string) =>
    appeler<DetailMessage>('GET', `/publipostage/${id}`)
      .then(setDetail)
      .catch((e: unknown) => message.error(messageErreur(e)));

  return (
    <Modal
      open
      title="Envoyer un e-mail aux membres"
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
      <Form<Saisie> form={form} layout="vertical" disabled={enCours}>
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
          label="Texte"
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
      </Form>
      <Divider titlePlacement="start">
        Destinataires :{' '}
        {coches.length
          ? `groupe${coches.length > 1 ? 's' : ''} ${nomsCoches}`
          : description}
      </Divider>
      {groupes.length > 0 && (
        <Select
          mode="multiple"
          allowClear
          aria-label="Groupes"
          placeholder="Groupes : cochez-en un ou plusieurs (sinon, la liste affichée)"
          style={{ width: '100%', marginBottom: 16 }}
          disabled={enCours}
          value={coches}
          onChange={setCoches}
          options={groupes.map((g) => ({ value: g.PK_UUID, label: g.Nom }))}
          optionFilterProp="label"
        />
      )}
      {erreur && <Alert type="error" showIcon title={erreur} />}
      {sansAdresse.length > 0 && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          title={`${sansAdresse.length} membre${sansAdresse.length > 1 ? 's' : ''} sans adresse e-mail, à joindre autrement`}
          description={sansAdresse.map((d) => d.Nom).join(', ')}
        />
      )}
      <Table<Destinataire>
        rowKey="MembreUUID"
        size="small"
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
          {
            title: 'Adresse',
            render: (_, d) => (
              <>
                {d.Email}
                {d.EmailDe && (
                  <Typography.Text type="secondary">
                    {' '}
                    (adresse de {d.EmailDe})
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
          <Divider titlePlacement="start">Messages déjà envoyés</Divider>
          <Table<MessagePasse>
            rowKey="PK_UUID"
            size="small"
            dataSource={prep.Historique}
            pagination={prep.Historique.length > 10 ? { pageSize: 10 } : false}
            columns={[
              {
                title: 'Le',
                render: (_, h) =>
                  h.Date
                    ? `${dateFr(h.Date)}${h.Heure !== null ? ` à ${heure(h.Heure)}` : ''}`
                    : '',
              },
              {
                title: 'Objet',
                render: (_, h) => (
                  <>
                    {h.Objet}
                    {!h.Envoye && (
                      <Tag style={{ marginLeft: 8 }}>Non envoyé</Tag>
                    )}
                  </>
                ),
              },
              { title: 'Pièces', dataIndex: 'PiecesJointes' },
              { title: 'Envoyés', dataIndex: 'Envoyes' },
              {
                title: 'Échecs',
                render: (_, h) =>
                  h.Echecs ? <Tag color="red">{h.Echecs}</Tag> : 0,
              },
              {
                title: '',
                render: (_, h) => (
                  <Button
                    size="small"
                    type="link"
                    onClick={() => void ouvrir(h.PK_UUID)}
                  >
                    Voir
                  </Button>
                ),
              },
            ]}
          />
        </>
      )}
      {detail && (
        <Modal
          open
          title={detail.Objet || '(sans objet)'}
          width={700}
          onCancel={() => setDetail(undefined)}
          footer={
            <Flex justify="end" gap={8}>
              <Button onClick={() => setDetail(undefined)}>Fermer</Button>
              <Button
                type="primary"
                disabled={enCours}
                onClick={() => {
                  form.setFieldsValue({
                    Objet: detail.Objet,
                    Texte: detail.Texte,
                  });
                  setDetail(undefined);
                  message.info(
                    'Objet et texte repris : vérifiez-les avant d\u2019envoyer',
                  );
                }}
              >
                Reprendre l'objet et le texte
              </Button>
            </Flex>
          }
        >
          <Typography.Paragraph style={{ whiteSpace: 'pre-wrap' }}>
            {detail.Texte}
          </Typography.Paragraph>
          <Divider titlePlacement="start">
            {detail.Destinataires.length} destinataire
            {detail.Destinataires.length > 1 ? 's' : ''}
          </Divider>
          <Table
            rowKey={(d) => `${d.Nom}-${d.Adresse}`}
            size="small"
            dataSource={detail.Destinataires}
            pagination={
              detail.Destinataires.length > 20 ? { pageSize: 20 } : false
            }
            columns={[
              { title: 'Nom', dataIndex: 'Nom' },
              { title: 'Adresse', dataIndex: 'Adresse' },
              {
                title: '',
                render: (_, d) => d.Echec && <Tag color="red">Échec</Tag>,
              },
            ]}
          />
        </Modal>
      )}
    </Modal>
  );
}
