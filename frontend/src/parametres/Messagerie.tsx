import {
  Alert,
  Checkbox,
  App,
  Button,
  Col,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
} from 'antd';
import { useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ICONES } from '../icones';
import { Formulaire } from './Formulaire';

interface Reglages {
  Hote: string;
  Port: number;
  Utilisateur: string;
  Expediteur: string;
  NomExpediteur: string;
  MotDePasseDefini: boolean;
  /** Vide : « Cordialement, » et le nom de l'association. */
  Signature: string;
  /** Copie cachée à l'association cochée d'office à chaque envoi. */
  CopieAssociation: boolean;
}

/** MotDePasse n'est jamais renvoyé par le serveur : vide = inchangé. */
type Saisie = Reglages & { MotDePasse: string };

const PAR_DEFAUT: Reglages = {
  Hote: '',
  Port: 465,
  Utilisateur: '',
  Expediteur: '',
  NomExpediteur: '',
  MotDePasseDefini: false,
  Signature: '',
  CopieAssociation: false,
};

export function Messagerie({ email }: { email: string }) {
  return (
    <Formulaire<Saisie>
      chemin="/parametres/messagerie"
      lire={(reponse) => ({
        ...((reponse as { reglages: Reglages | null }).reglages ?? PAR_DEFAUT),
        MotDePasse: '',
      })}
      preparer={({ MotDePasse, ...reste }) => ({
        ...reste,
        Utilisateur: reste.Utilisateur ?? '',
        Signature: reste.Signature ?? '',
        CopieAssociation: reste.CopieAssociation ?? false,
        ...(MotDePasse ? { MotDePasse } : {}),
      })}
    >
      {({ enregistre, modifie, signaler }) => (
        <>
          <Alert
            type="info"
            showIcon
            title="Compte e-mail de l'association, utilisé pour les envois, dont le code de « Mot de passe oublié »."
            style={{ marginBottom: 16 }}
          />
          <ChoixFournisseur surChoix={signaler} />
          <Row gutter={16}>
            <Col xs={24} sm={16}>
              <Form.Item
                name="Hote"
                label="Serveur d'envoi (SMTP)"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "Indiquez le serveur d'envoi",
                  },
                ]}
              >
                <Input maxLength={255} placeholder="smtp.exemple.fr" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item
                name="Port"
                label="Port"
                extra="Souvent 465 ou 587."
                rules={[{ required: true, message: 'Indiquez le port' }]}
              >
                <InputNumber
                  min={1}
                  max={65535}
                  precision={0}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="Utilisateur"
                label="Identifiant"
                extra="Souvent l'adresse e-mail complète."
              >
                <Input maxLength={255} autoComplete="off" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="MotDePasse"
                label="Mot de passe du compte"
                extra="Gmail et d'autres fournisseurs exigent un « mot de passe d'application »."
              >
                <Input.Password
                  maxLength={1024}
                  autoComplete="new-password"
                  placeholder={
                    enregistre.MotDePasseDefini
                      ? 'Enregistré : laisser vide pour le garder'
                      : undefined
                  }
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="Expediteur"
                label="Adresse d'expédition"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "Indiquez l'adresse d'expédition",
                  },
                ]}
              >
                <Input maxLength={255} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="NomExpediteur" label="Nom affiché">
                <Input maxLength={255} placeholder="Nom de l'association" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="Signature"
            label="Signature des e-mails"
            extra={
              <>
                Placée à la fin des messages proposés pour les factures, les
                devis, les reçus fiscaux, les e-mails aux membres et les
                convocations (modifiable avant chaque envoi), et ajoutée après
                les lettres types : retirez-en alors leur propre formule de
                politesse. Vide : « Cordialement, » suivi du nom de
                l'association. Les messages techniques (code de mot de passe
                oublié, essai) n'en ont pas.
              </>
            }
          >
            <Input.TextArea
              rows={4}
              maxLength={2000}
              placeholder={'Cordialement,\nNom de l’association'}
            />
          </Form.Item>
          <Form.Item
            name="CopieAssociation"
            valuePropName="checked"
            extra="Copie cachée envoyée à l'adresse e-mail de l'association (Paramètres, Association) : le destinataire ne la voit pas. Cochée d'office sur les écrans d'envoi des factures, devis, reçus fiscaux et commande de licence, où elle peut être décochée. L'e-mail aux membres et les convocations sont, eux, toujours adressés à l'association (les personnes en copie cachée). Le code de mot de passe oublié et le message d'essai n'en ont jamais."
          >
            <Checkbox>
              Envoyer par défaut une copie de chaque e-mail à l'association
            </Checkbox>
          </Form.Item>
          <Conseils motDePasseEnregistre={enregistre.MotDePasseDefini} />
          <Essai email={email} possible={enregistre.Hote !== '' && !modifie} />
        </>
      )}
    </Formulaire>
  );
}

/** Réglages courants, avec chiffrement direct ; l'identifiant est l'adresse complète. */
const FOURNISSEURS = [
  {
    value: 'smtp.gmail.com',
    label: 'Gmail',
    domaines: ['gmail.com', 'googlemail.com'],
    aide: "Le mot de passe habituel est refusé : créez un « mot de passe d'application » sur myaccount.google.com/apppasswords. La validation en deux étapes doit être active sur le compte.",
  },
  {
    value: 'smtp.free.fr',
    label: 'Free',
    domaines: ['free.fr'],
    aide: "Activez d'abord le « SMTP authentifié » sur subscribe.free.fr/login, en vous connectant avec l'adresse e-mail (sans @free.fr) et son mot de passe, pas avec l'identifiant Freebox.",
  },
  {
    value: 'smtp.orange.fr',
    label: 'Orange',
    domaines: ['orange.fr', 'wanadoo.fr'],
    aide: "Utilisez l'adresse complète et le mot de passe de cette boîte.",
  },
];

/** Microsoft n'accepte plus l'envoi par identifiant et mot de passe. */
const DOMAINES_MICROSOFT = /@(outlook|hotmail|live|msn)\./i;

const domaine = (adresse = '') =>
  adresse.trim().toLowerCase().split('@')[1] ?? '';

/** Remplit le serveur et le port d'un fournisseur connu. */
function ChoixFournisseur({ surChoix }: { surChoix: () => void }) {
  const form = Form.useFormInstance<Saisie>();
  const hote = Form.useWatch('Hote', form);
  const connu = FOURNISSEURS.find((f) => f.value === hote);

  return (
    <Form.Item
      label="Fournisseur de l'adresse e-mail"
      htmlFor="fournisseur"
      extra={
        connu?.aide ??
        'Absent de la liste : demandez à votre fournisseur le serveur SMTP et le port.'
      }
    >
      <Select
        id="fournisseur"
        value={connu?.value ?? null}
        placeholder="Autre fournisseur"
        options={FOURNISSEURS}
        style={{ maxWidth: 300 }}
        onChange={(Hote: string) => {
          form.setFieldsValue({ Hote, Port: 465 });
          surChoix();
        }}
      />
    </Form.Item>
  );
}

/** Incohérences qui font presque toujours échouer l'envoi ; rien n'est bloqué. */
function Conseils({ motDePasseEnregistre }: { motDePasseEnregistre: boolean }) {
  const form = Form.useFormInstance<Saisie>();
  const {
    Hote = '',
    Utilisateur,
    Expediteur,
    MotDePasse,
  } = (Form.useWatch([], form) as Partial<Saisie> | undefined) ?? {};

  if (!Hote || !Expediteur) return null;

  const attendu = FOURNISSEURS.find((f) =>
    f.domaines.includes(domaine(Expediteur)),
  );
  const conseils = [
    DOMAINES_MICROSOFT.test(Expediteur) &&
      "Les adresses Outlook, Hotmail et Live n'acceptent plus ce type d'envoi : utilisez une autre adresse.",
    attendu &&
      attendu.value !== Hote &&
      `L'adresse d'expédition est chez ${attendu.label}, mais le serveur est ${Hote} : choisissez ${attendu.label} comme fournisseur.`,
    !Utilisateur &&
      "Aucun identifiant : presque tous les serveurs en exigent un, avec son mot de passe. C'est en général l'adresse e-mail complète.",
    Utilisateur &&
      !MotDePasse &&
      !motDePasseEnregistre &&
      'Le mot de passe du compte est à saisir.',
  ].filter((texte): texte is string => !!texte);

  return (
    conseils.length > 0 && (
      <Alert
        type="warning"
        showIcon
        title="Réglages à vérifier"
        description={conseils.map((texte) => (
          <div key={texte}>{texte}</div>
        ))}
        style={{ marginBottom: 16 }}
      />
    )
  );
}

function Essai({ email, possible }: { email: string; possible: boolean }) {
  const { message } = App.useApp();
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string>();

  const envoyer = async () => {
    setEnvoi(true);
    setErreur(undefined);

    try {
      await appeler('POST', '/parametres/messagerie/test');
      message.success(`Message d'essai envoyé à ${email}`);
    } catch (e) {
      setErreur(messageErreur(e));
    }

    setEnvoi(false);
  };

  return (
    <Form.Item
      extra={
        possible
          ? `Le message sera envoyé à votre adresse : ${email}`
          : "Enregistrez d'abord les réglages."
      }
    >
      <Button
        icon={ICONES.envoyer}
        disabled={!possible || undefined}
        loading={envoi}
        onClick={envoyer}
      >
        Envoyer un message d'essai
      </Button>
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginTop: 12, whiteSpace: 'pre-line' }}
        />
      )}
    </Form.Item>
  );
}
