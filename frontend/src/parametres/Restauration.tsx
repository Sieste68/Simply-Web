import {
  Alert,
  App,
  Button,
  Flex,
  Input,
  Modal,
  Progress,
  Result,
  Select,
  Typography,
  Upload,
} from 'antd';
import { useEffect, useState } from 'react';
import { appeler, envoyerFichier, messageErreur } from '../api';
import { ICONES } from '../icones';

const RACINE = '/parametres/sauvegardes/restauration';

interface Fichier {
  Nom: string;
  Taille: number;
  Date: string;
}

interface EtatRestauration {
  Etape:
    | 'aucune'
    | 'verification'
    | 'securite'
    | 'restauration'
    | 'terminee'
    | 'erreur';
  Fait: number;
  Total: number;
  Message: string | null;
  RienModifie: boolean | null;
  Resultat: {
    Lignes: number;
    Fichiers: number;
    Securite: string | null;
    CleRemplacee: boolean;
  } | null;
}

const ETAPES: Record<string, string> = {
  verification: 'Vérification complète du fichier (rien n’est encore modifié)…',
  securite: 'Sauvegarde de sécurité des données actuelles…',
  restauration: 'Remplacement des données…',
};

const dateHeure = (iso: string) =>
  new Date(iso).toLocaleString('fr-FR', {
    dateStyle: 'long',
    timeStyle: 'short',
  });

/**
 * Restauration d'une sauvegarde depuis l'écran (administrateurs). Le serveur met le logiciel en pause,
 * fait une sauvegarde de sécurité, remplace tout, puis chacun se reconnecte.
 */
export function Restauration({
  fichiers,
  surDepot,
}: {
  fichiers: Fichier[];
  surDepot: () => Promise<void>;
}) {
  const { message } = App.useApp();
  const [nom, setNom] = useState<string>();
  const [phrase, setPhrase] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [controle, setControle] = useState<{
    Date: string;
    Securite: boolean;
  }>();
  const [verification, setVerification] = useState(false);
  const [erreur, setErreur] = useState<string>();
  const [lancee, setLancee] = useState(false);

  const deposer = async (fichier: File) => {
    setEnvoi(true);
    setErreur(undefined);

    try {
      const { Nom } = await envoyerFichier<{ Nom: string }>(
        'POST',
        `${RACINE}/depot`,
        fichier,
      );
      await surDepot();
      setNom(Nom);
      message.success('Sauvegarde reçue : elle est choisie ci-dessous');
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setEnvoi(false);
    }
  };

  const controler = async () => {
    if (!nom) return;
    setVerification(true);
    setErreur(undefined);

    try {
      setControle(
        await appeler<{ Date: string; Securite: boolean }>(
          'POST',
          `${RACINE}/controle`,
          { Nom: nom, Phrase: phrase },
        ),
      );
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setVerification(false);
    }
  };

  return (
    <Flex vertical gap={12}>
      <Typography.Paragraph style={{ margin: 0 }}>
        Remplace <strong>toutes</strong> les données actuelles (base, photos,
        PDF) par celles d’une sauvegarde. Pendant l’opération, Simply Asso Web
        est en pause pour tout le monde ; ensuite, chacun se reconnecte avec les
        comptes et mots de passe <strong>de la sauvegarde</strong>.
      </Typography.Paragraph>
      <Flex gap={8} wrap align="center">
        <Select
          aria-label="Sauvegarde à restaurer"
          placeholder="Choisir une sauvegarde du dossier"
          style={{ minWidth: 340, flex: 1 }}
          value={nom}
          onChange={(v) => {
            setNom(v);
            setControle(undefined);
          }}
          options={fichiers.map((f) => ({
            value: f.Nom,
            label: `${f.Nom} (${new Date(f.Date).toLocaleDateString('fr-FR')})`,
          }))}
        />
        <Upload
          accept=".sauvegarde"
          showUploadList={false}
          beforeUpload={(fichier) => {
            void deposer(fichier);
            return false;
          }}
        >
          <Button icon={ICONES.importer} loading={envoi}>
            Envoyer une sauvegarde de l’ordinateur
          </Button>
        </Upload>
      </Flex>
      <Input.Password
        aria-label="Phrase secrète de la sauvegarde"
        placeholder="Phrase secrète de la sauvegarde"
        value={phrase}
        onChange={(e) => setPhrase(e.target.value)}
        autoComplete="off"
        style={{ maxWidth: 420 }}
      />
      {erreur && <Alert type="error" showIcon title={erreur} />}
      <div>
        <Button
          danger
          icon={ICONES.restaurer}
          disabled={!nom || !phrase || undefined}
          loading={verification}
          onClick={() => void controler()}
        >
          Restaurer cette sauvegarde…
        </Button>
      </div>
      {controle && nom && (
        <Confirmation
          nom={nom}
          phrase={phrase}
          controle={controle}
          surAbandon={() => setControle(undefined)}
          surLancement={() => {
            setControle(undefined);
            setLancee(true);
          }}
        />
      )}
      {lancee && <Avancement />}
    </Flex>
  );
}

/** Dernier avertissement : la saisie de REMPLACER est exigée (aussi par le serveur). */
function Confirmation({
  nom,
  phrase,
  controle,
  surAbandon,
  surLancement,
}: {
  nom: string;
  phrase: string;
  controle: { Date: string; Securite: boolean };
  surAbandon: () => void;
  surLancement: () => void;
}) {
  const [saisie, setSaisie] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string>();

  const lancer = async () => {
    setEnvoi(true);
    setErreur(undefined);

    try {
      await appeler('POST', RACINE, {
        Nom: nom,
        Phrase: phrase,
        Confirmation: saisie,
      });
      surLancement();
    } catch (e) {
      setErreur(messageErreur(e));
      setEnvoi(false);
    }
  };

  return (
    <Modal
      open
      title="Remplacer toutes les données ?"
      okText="Restaurer"
      okButtonProps={{ danger: true, disabled: saisie !== 'REMPLACER' }}
      confirmLoading={envoi}
      onOk={() => void lancer()}
      onCancel={surAbandon}
      mask={{ closable: false }}
    >
      <Typography.Paragraph>
        Sauvegarde du <strong>{dateHeure(controle.Date)}</strong>.
      </Typography.Paragraph>
      <ul style={{ paddingLeft: 20 }}>
        <li>
          Tout ce qui a été saisi après cette date sera <strong>perdu</strong>.
        </li>
        <li>
          Tout le monde sera déconnecté ; on se reconnecte avec les comptes et
          mots de passe de la sauvegarde. Un compte créé après cette date
          n’existera plus.
        </li>
        <li>
          Si la sauvegarde vient d’une autre installation, sa clé de chiffrement
          et sa phrase secrète remplacent celles d’ici.
        </li>
        <li>
          {controle.Securite
            ? 'Une sauvegarde de sécurité des données actuelles sera faite juste avant, dans le dossier des sauvegardes.'
            : 'Aucune sauvegarde de sécurité possible : la phrase secrète des sauvegardes n’est pas choisie ici. Les données actuelles seront définitivement perdues.'}
        </li>
      </ul>
      <Typography.Paragraph>
        Pour confirmer, tapez <Typography.Text code>REMPLACER</Typography.Text>{' '}
        :
      </Typography.Paragraph>
      <Input
        aria-label="Confirmation"
        value={saisie}
        onChange={(e) => setSaisie(e.target.value)}
        autoComplete="off"
      />
      {erreur && (
        <Alert type="error" showIcon title={erreur} style={{ marginTop: 12 }} />
      )}
    </Modal>
  );
}

/** Suivi de la restauration, lu sans connexion : les sessions sont effacées à la fin. */
function Avancement() {
  const [etat, setEtat] = useState<EtatRestauration>();
  const [perdu, setPerdu] = useState(false);
  const fini = etat?.Etape === 'terminee' || etat?.Etape === 'erreur';

  useEffect(() => {
    if (fini) return;
    const minuterie = window.setInterval(() => {
      appeler<EtatRestauration>('GET', RACINE)
        .then((e) => {
          setEtat(e);
          setPerdu(false);
        })
        .catch(() => setPerdu(true));
    }, 1000);
    return () => window.clearInterval(minuterie);
  }, [fini]);

  // Rechargement : écran de connexion si les sessions ont été effacées, sinon retour au logiciel
  const reconnecter = () => window.location.reload();

  return (
    <Modal
      open
      title="Restauration"
      closable={false}
      mask={{ closable: false }}
      keyboard={false}
      footer={
        fini ? (
          <Button type="primary" onClick={reconnecter}>
            {etat?.Etape === 'erreur' && etat.RienModifie
              ? 'Fermer'
              : 'Se reconnecter'}
          </Button>
        ) : null
      }
    >
      {etat?.Etape === 'terminee' && etat.Resultat && (
        <Result
          status="success"
          title="Sauvegarde restaurée"
          subTitle={`${etat.Resultat.Lignes} lignes et ${etat.Resultat.Fichiers} fichiers. Reconnectez-vous avec un compte de la sauvegarde.`}
          extra={
            <Flex vertical gap={8} style={{ textAlign: 'left' }}>
              {etat.Resultat.Securite && (
                <Typography.Text>
                  Données d’avant gardées dans la sauvegarde{' '}
                  <Typography.Text code>
                    {etat.Resultat.Securite}
                  </Typography.Text>
                  .
                </Typography.Text>
              )}
              {etat.Resultat.CleRemplacee && (
                <Alert
                  type="warning"
                  showIcon
                  title="La clé de chiffrement de l’installation a été remplacée par celle de la sauvegarde."
                  description="Copiez de nouveau le fichier de réglages (config/app/simplyasso.env) en lieu sûr : l’ancien est gardé à côté."
                />
              )}
            </Flex>
          }
        />
      )}
      {etat?.Etape === 'erreur' && (
        <Alert
          type="error"
          showIcon
          title="Restauration impossible"
          description={
            <>
              {etat.Message}
              <br />
              {etat.RienModifie
                ? 'Rien n’a été modifié : les données actuelles sont intactes.'
                : 'Contactez la personne qui administre le serveur.'}
            </>
          }
        />
      )}
      {!fini && (
        <Flex vertical gap={12}>
          <Typography.Text>
            {ETAPES[etat?.Etape ?? 'verification']}
          </Typography.Text>
          <Progress
            percent={
              etat?.Etape === 'restauration' && etat.Total
                ? Math.floor((etat.Fait / etat.Total) * 100)
                : 0
            }
            status="active"
          />
          <Typography.Text type="secondary">
            Ne fermez pas cette page. Les autres utilisateurs voient un message
            « restauration en cours ».
          </Typography.Text>
          {perdu && (
            <Typography.Text type="warning">
              Serveur momentanément injoignable, nouvel essai…
            </Typography.Text>
          )}
        </Flex>
      )}
    </Modal>
  );
}
