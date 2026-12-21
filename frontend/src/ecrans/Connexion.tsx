import { Alert, Button, Form, Input } from 'antd';
import { useState } from 'react';
import { ICONES } from '../icones';
import { appeler, ErreurApi, messageErreur } from '../api';
import type { Utilisateur } from '../types';
import { MotDePasseOublie } from './MotDePasseOublie';
import { PageAccueil } from './PageAccueil';

interface Saisie {
  Initiales: string;
  MotDePasse: string;
}

function messageConnexion(erreur: unknown): string {
  if (erreur instanceof ErreurApi) {
    const { essaisRestants, secondesRestantes } = erreur.details;

    if (typeof essaisRestants === 'number') {
      return `Initiales ou mot de passe incorrects. Essais restants : ${essaisRestants}.`;
    }

    if (typeof secondesRestantes === 'number') {
      const minutes = Math.ceil(secondesRestantes / 60);
      return `Trop d'essais. Réessayez dans ${minutes} minute${minutes > 1 ? 's' : ''}, ou utilisez « Mot de passe oublié ».`;
    }
  }

  return messageErreur(erreur);
}

export function Connexion({
  avis,
  surConnexion,
}: {
  avis?: string;
  surConnexion: (utilisateur: Utilisateur) => void;
}) {
  const [form] = Form.useForm<Saisie>();
  const [erreur, setErreur] = useState<string>();
  const [info, setInfo] = useState(avis);
  const [envoi, setEnvoi] = useState(false);
  const [oublie, setOublie] = useState(false);

  const connecter = async (saisie: Saisie) => {
    setEnvoi(true);
    setErreur(undefined);
    setInfo(undefined);

    try {
      surConnexion(await appeler<Utilisateur>('POST', '/connexion', saisie));
    } catch (e) {
      setErreur(messageConnexion(e));
      setEnvoi(false);
      form.resetFields(['MotDePasse']);
      form.focusField('MotDePasse');
    }
  };

  if (oublie) {
    return (
      <MotDePasseOublie
        initiales={form.getFieldValue('Initiales')}
        surRetour={(message) => {
          setOublie(false);
          setErreur(undefined);
          setInfo(message);
        }}
      />
    );
  }

  return (
    <PageAccueil titre="Connexion">
      {info && (
        <Alert type="info" showIcon title={info} style={{ marginBottom: 16 }} />
      )}
      <Form
        data-gestionnaire-autorise
        form={form}
        layout="vertical"
        requiredMark={false}
        onFinish={connecter}
      >
        <Form.Item
          name="Initiales"
          label="Initiales"
          rules={[
            {
              required: true,
              whitespace: true,
              message: 'Saisissez vos initiales',
            },
          ]}
        >
          <Input maxLength={5} autoFocus autoComplete="username" />
        </Form.Item>
        <Form.Item
          name="MotDePasse"
          label="Mot de passe"
          rules={[{ required: true, message: 'Saisissez votre mot de passe' }]}
        >
          <Input.Password autoComplete="current-password" />
        </Form.Item>
        {erreur && (
          <Alert
            type="error"
            showIcon
            title={erreur}
            style={{ marginBottom: 16 }}
          />
        )}
        <Button
          icon={ICONES.connexion}
          type="primary"
          htmlType="submit"
          block
          loading={envoi}
        >
          Se connecter
        </Button>
        <Button
          icon={ICONES.motDePasse}
          type="link"
          block
          style={{ marginTop: 8 }}
          onClick={() => setOublie(true)}
        >
          Mot de passe oublié
        </Button>
      </Form>
    </PageAccueil>
  );
}
