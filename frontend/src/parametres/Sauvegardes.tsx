import {
  Alert,
  App,
  Button,
  Checkbox,
  Divider,
  Flex,
  Form,
  Input,
  Table,
  Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { dateFr } from '../dates';
import { ICONES } from '../icones';

interface EtatSauvegardes {
  Cle: { Active: boolean; Date: string | null; Par: string; Empreinte: string };
  Dossier: string;
  Auto: boolean;
  Regle: { Jours: number; Semaines: number; Mois: number };
  Derniere: string | null;
  Modifiee: boolean;
  Erreur: { Date: string; Message: string } | null;
  Fichiers: { Nom: string; Taille: number; Date: string }[];
}

type ResultatAuto =
  'faite' | 'sans-cle' | 'deja-faite' | 'inchangee' | 'en-cours' | 'erreur';

const MIN = 12;
const RACINE = '/api/parametres/sauvegardes';

const dateHeure = (iso: string) =>
  new Date(iso).toLocaleString('fr-FR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });

const taille = (octets: number) =>
  octets < 1024 * 1024
    ? `${Math.max(1, Math.round(octets / 1024))} Ko`
    : `${(octets / 1024 / 1024).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`;

const Titre = ({ children }: { children: string }) => (
  <Typography.Title level={2} style={{ fontSize: 18, margin: 0 }}>
    {children}
  </Typography.Title>
);

/**
 * Sauvegardes chiffrées : base, CLE_CHIFFREMENT et fichiers, compressés puis chiffrés.
 * Le serveur ne garde que ce qui chiffre ; la phrase secrète, seule, permet de restaurer (sur le serveur).
 */
export function Sauvegardes() {
  const { message } = App.useApp();
  const [etat, setEtat] = useState<EtatSauvegardes>();
  const [erreur, setErreur] = useState<string>();
  const [enCours, setEnCours] = useState(false);

  const lire = async () => {
    try {
      setEtat(await appeler<EtatSauvegardes>('GET', '/parametres/sauvegardes'));
      setErreur(undefined);
    } catch (e) {
      setErreur(messageErreur(e));
    }
  };

  useEffect(() => {
    void lire();
  }, []);

  const maintenant = async () => {
    setEnCours(true);

    try {
      const { Resultat, Etat } = await appeler<{
        Resultat: ResultatAuto;
        Etat: EtatSauvegardes;
      }>('POST', '/parametres/sauvegardes/maintenant');
      setEtat(Etat);
      if (Resultat === 'faite')
        message.success('Sauvegarde déposée dans le dossier');
      else if (Resultat === 'en-cours')
        message.info('Une sauvegarde est déjà en cours');
      else if (Resultat === 'erreur')
        message.error('Sauvegarde impossible : voir le message affiché');
    } catch (e) {
      message.error(messageErreur(e));
    } finally {
      setEnCours(false);
    }
  };

  if (!etat) {
    return erreur ? <Alert type="error" showIcon title={erreur} /> : null;
  }

  const { Regle } = etat;

  return (
    <Flex vertical gap={16} align="stretch" style={{ maxWidth: 760 }}>
      <Typography.Paragraph style={{ margin: 0 }}>
        Une sauvegarde contient toute la base, la clé de chiffrement de
        l’installation (CLE_CHIFFREMENT) et les fichiers (photos, PDF, pièces
        jointes), compressés puis chiffrés. Volée, elle reste illisible sans la
        phrase secrète de l’association.
      </Typography.Paragraph>
      {erreur && <Alert type="error" showIcon title={erreur} />}

      <Titre>Phrase secrète</Titre>
      {etat.Cle.Active ? (
        <>
          <Alert
            type="success"
            showIcon
            title={`Phrase choisie le ${dateFr(etat.Cle.Date)}${etat.Cle.Par ? ` par ${etat.Cle.Par}` : ''}`}
            description={`Elle n’est pas gardée par le logiciel. Clé des sauvegardes : ${etat.Cle.Empreinte}.`}
          />
          <VerifierPhrase />
        </>
      ) : (
        <>
          <Alert
            type="warning"
            showIcon
            title="Aucune sauvegarde tant que la phrase secrète n’est pas choisie"
            description={`Choisissez une phrase d’au moins ${MIN} caractères, facile à retenir pour vous et difficile à deviner (plusieurs mots, par exemple). Notez-la sur papier, rangée hors des locaux où se trouve le serveur. Elle ne se change pas, et personne ne peut la retrouver : perdue, les sauvegardes sont illisibles.`}
          />
          <ChoixPhrase surChoix={lire} />
        </>
      )}

      <Divider style={{ margin: '8px 0' }} />
      <Titre>Télécharger une sauvegarde</Titre>
      <Typography.Paragraph style={{ margin: 0 }}>
        Crée une sauvegarde complète, à garder sur une clé USB ou un disque
        rangé ailleurs. Rien n’en reste sur le serveur.
      </Typography.Paragraph>
      <div>
        <Button
          icon={ICONES.exporter}
          disabled={!etat.Cle.Active}
          href={etat.Cle.Active ? `${RACINE}/telechargement` : undefined}
          download
          onClick={() => message.info('Préparation de la sauvegarde…')}
        >
          Télécharger une sauvegarde
        </Button>
      </div>

      <Divider style={{ margin: '8px 0' }} />
      <Titre>Sauvegardes automatiques</Titre>
      {etat.Auto ? (
        <Typography.Paragraph style={{ margin: 0 }}>
          Au plus une par jour, seulement si des données ont été modifiées
          depuis la précédente, dans le dossier{' '}
          <Typography.Text code copyable>
            {etat.Dossier}
          </Typography.Text>{' '}
          (réglé sur le serveur par DOSSIER_SAUVEGARDES : un dossier partagé
          peut y être monté). Sont gardées la plus récente de chacun des{' '}
          {Regle.Jours} derniers jours, des {Regle.Semaines} dernières semaines
          et des {Regle.Mois} derniers mois ; les autres sont effacées.
        </Typography.Paragraph>
      ) : (
        <Alert
          type="info"
          showIcon
          title="Sauvegardes automatiques coupées sur ce serveur (SAUVEGARDE_AUTO=non)"
        />
      )}
      {etat.Erreur && (
        <Alert
          type="error"
          showIcon
          title={`Dernière sauvegarde automatique impossible (${dateHeure(etat.Erreur.Date)})`}
          description={etat.Erreur.Message}
        />
      )}
      {etat.Cle.Active && (
        <Typography.Text>
          {etat.Derniere
            ? `Dernière : ${dateHeure(etat.Derniere)}.`
            : 'Aucune sauvegarde automatique pour le moment.'}{' '}
          {etat.Derniere &&
            (etat.Modifiee
              ? 'Des modifications ont été faites depuis : la prochaine les prendra.'
              : 'Aucune modification depuis.')}
        </Typography.Text>
      )}
      <div>
        <Button
          icon={ICONES.enregistrer}
          disabled={!etat.Cle.Active}
          loading={enCours}
          onClick={() => void maintenant()}
          style={{ maxWidth: '100%', height: 'auto', whiteSpace: 'normal' }}
        >
          Sauvegarder maintenant dans le dossier
        </Button>
      </div>
      {etat.Fichiers.length > 0 && (
        <Table
          size="small"
          rowKey="Nom"
          scroll={{ x: 'max-content' }}
          pagination={etat.Fichiers.length > 10 ? { pageSize: 10 } : false}
          dataSource={etat.Fichiers}
          columns={[
            { title: 'Sauvegarde', dataIndex: 'Nom' },
            {
              title: 'Date',
              dataIndex: 'Date',
              render: (d: string) => dateHeure(d),
            },
            {
              title: 'Taille',
              dataIndex: 'Taille',
              align: 'right',
              render: (t: number) => taille(t),
            },
            {
              title: '',
              key: 'telecharger',
              render: (_, f) => (
                <Typography.Link
                  href={`${RACINE}/fichiers/${encodeURIComponent(f.Nom)}`}
                  download
                >
                  Télécharger
                </Typography.Link>
              ),
            },
          ]}
        />
      )}

      <Divider style={{ margin: '8px 0' }} />
      <Titre>Restaurer</Titre>
      <Typography.Paragraph style={{ margin: 0 }}>
        La restauration se fait sur le serveur, par la personne qui l’administre
        : serveur arrêté, dans le dossier backend,{' '}
        <Typography.Text code>
          npm run restaurer -- chemin/de/la/sauvegarde
        </Typography.Text>
        . La commande demande la phrase secrète, vérifie tout le fichier avant
        de modifier quoi que ce soit, et ne remplace une base qui contient des
        données qu’avec --remplacer et une confirmation.
      </Typography.Paragraph>
    </Flex>
  );
}

/** Choix de la phrase, une seule fois, confirmé. */
function ChoixPhrase({ surChoix }: { surChoix: () => Promise<void> }) {
  const { message, modal } = App.useApp();
  const [choix] = Form.useForm<{
    Phrase: string;
    Confirmation: string;
    Notee: boolean;
  }>();

  const choisir = (valeurs: { Phrase: string; Confirmation: string }) =>
    modal.confirm({
      title: 'Choisir cette phrase secrète ?',
      content:
        'Elle ne pourra plus être changée. Sans elle, aucune sauvegarde ne pourra être restaurée : ni vous, ni l’éditeur ne pourrez la retrouver.',
      okText: 'Choisir la phrase',
      okButtonProps: { icon: ICONES.securite },
      onOk: async () => {
        try {
          await appeler('POST', '/parametres/sauvegardes/cle', {
            Phrase: valeurs.Phrase,
            Confirmation: valeurs.Confirmation,
          });
          choix.resetFields();
          message.success('Phrase secrète choisie');
          await surChoix();
        } catch (e) {
          message.error(messageErreur(e));
        }
      },
    });

  return (
    <Form
      form={choix}
      layout="vertical"
      onFinish={choisir}
      style={{ maxWidth: 420 }}
    >
      <Form.Item
        name="Phrase"
        label="Phrase secrète"
        rules={[
          { required: true, message: 'Saisissez une phrase' },
          {
            validator: (_, v: string | undefined) =>
              !v || v.trim().length >= MIN
                ? Promise.resolve()
                : Promise.reject(new Error(`Au moins ${MIN} caractères`)),
          },
        ]}
      >
        <Input.Password autoComplete="new-password" />
      </Form.Item>
      <Form.Item
        name="Confirmation"
        label="La même phrase, une seconde fois"
        dependencies={['Phrase']}
        rules={[
          { required: true, message: 'Saisissez la phrase de nouveau' },
          ({ getFieldValue }) => ({
            validator: (_, v: string | undefined) =>
              !v || v === getFieldValue('Phrase')
                ? Promise.resolve()
                : Promise.reject(new Error('Les deux phrases diffèrent')),
          }),
        ]}
      >
        <Input.Password autoComplete="new-password" />
      </Form.Item>
      <Form.Item
        name="Notee"
        valuePropName="checked"
        rules={[
          {
            validator: (_, v: boolean | undefined) =>
              v
                ? Promise.resolve()
                : Promise.reject(new Error('Notez d’abord la phrase')),
          },
        ]}
      >
        <Checkbox>J’ai noté la phrase et je la range en lieu sûr</Checkbox>
      </Form.Item>
      <Button type="primary" htmlType="submit" icon={ICONES.securite}>
        Choisir la phrase
      </Button>
    </Form>
  );
}

/** S'assurer qu'on se souvient de la phrase ; rien n'est modifié. */
function VerifierPhrase() {
  const { message } = App.useApp();
  const [enCours, setEnCours] = useState(false);
  const [verification] = Form.useForm<{ Phrase: string }>();

  const verifier = async ({ Phrase }: { Phrase: string }) => {
    setEnCours(true);

    try {
      const { Correcte } = await appeler<{ Correcte: boolean }>(
        'POST',
        '/parametres/sauvegardes/cle/verification',
        { Phrase },
      );
      verification.resetFields();
      if (Correcte) message.success('C’est la bonne phrase');
      else message.error('Ce n’est pas la phrase choisie');
    } catch (e) {
      message.error(messageErreur(e));
    } finally {
      setEnCours(false);
    }
  };

  return (
    <Form
      form={verification}
      layout="vertical"
      onFinish={verifier}
      style={{ maxWidth: 420 }}
    >
      <Form.Item
        name="Phrase"
        label="Vérifier que je m’en souviens"
        rules={[{ required: true, message: 'Saisissez la phrase' }]}
      >
        <Input.Password autoComplete="off" />
      </Form.Item>
      <Button htmlType="submit" loading={enCours}>
        Vérifier
      </Button>
    </Form>
  );
}
