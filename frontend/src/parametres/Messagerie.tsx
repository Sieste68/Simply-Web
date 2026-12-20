import { Alert, App, Button, Col, Form, Input, InputNumber, Row } from 'antd';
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
        ...(MotDePasse ? { MotDePasse } : {}),
      })}
    >
      {({ enregistre, modifie }) => (
        <>
          <Alert
            type="info"
            showIcon
            title="Compte e-mail de l'association, utilisé pour les envois, dont le code de « Mot de passe oublié »."
            style={{ marginBottom: 16 }}
          />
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
          <Essai email={email} possible={enregistre.Hote !== '' && !modifie} />
        </>
      )}
    </Formulaire>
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
        disabled={!possible}
        loading={envoi}
        onClick={envoyer}
      >
        Envoyer un message d'essai
      </Button>
      {erreur && (
        <Alert type="error" showIcon title={erreur} style={{ marginTop: 12 }} />
      )}
    </Form.Item>
  );
}
