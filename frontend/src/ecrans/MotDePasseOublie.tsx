import { Alert, Button, Form, Input, Typography } from 'antd';
import { useState } from 'react';
import { ICONES } from '../icones';
import { appeler, messageErreur } from '../api';
import { ChampsMotDePasse } from './ChampsMotDePasse';
import { PageAccueil } from './PageAccueil';

interface Saisie {
  Initiales: string;
  Code: string;
  MotDePasse: string;
  Confirmation: string;
}

/** Demande d'un code par e-mail, puis choix d'un nouveau mot de passe. */
export function MotDePasseOublie({
  initiales,
  surRetour,
}: {
  initiales?: string;
  surRetour: (message?: string) => void;
}) {
  const [codeDemande, setCodeDemande] = useState(false);
  const [erreur, setErreur] = useState<string>();
  const [envoi, setEnvoi] = useState(false);

  const valider = async (saisie: Saisie) => {
    setEnvoi(true);
    setErreur(undefined);

    try {
      if (codeDemande) {
        await appeler('POST', '/mot-de-passe-oublie/valider', saisie);
        surRetour('Mot de passe modifié. Connectez-vous.');
        return;
      }

      await appeler('POST', '/mot-de-passe-oublie', saisie);
      setCodeDemande(true);
    } catch (e) {
      setErreur(messageErreur(e));
    }

    setEnvoi(false);
  };

  return (
    <PageAccueil titre="Mot de passe oublié">
      <Typography.Paragraph>
        {codeDemande
          ? 'Si ces initiales existent, un code à 6 chiffres vient d’être envoyé par e-mail. Il est valable 10 minutes.'
          : 'Un code sera envoyé à l’adresse e-mail de votre compte.'}
      </Typography.Paragraph>
      <Form<Saisie>
        data-gestionnaire-autorise
        layout="vertical"
        requiredMark={false}
        initialValues={{ Initiales: initiales }}
        onFinish={valider}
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
          <Input
            maxLength={5}
            autoFocus
            disabled={codeDemande}
            autoComplete="username"
          />
        </Form.Item>
        {codeDemande && (
          <>
            <Form.Item
              name="Code"
              label="Code reçu"
              rules={[
                {
                  required: true,
                  pattern: /^\d{6}$/,
                  message: 'Le code contient 6 chiffres',
                },
              ]}
            >
              <Input
                maxLength={6}
                autoFocus
                inputMode="numeric"
                autoComplete="one-time-code"
              />
            </Form.Item>
            <ChampsMotDePasse />
          </>
        )}
        {erreur && (
          <Alert
            type="error"
            showIcon
            title={erreur}
            style={{ marginBottom: 16 }}
          />
        )}
        <Button
          icon={codeDemande ? ICONES.motDePasse : ICONES.messagerie}
          type="primary"
          htmlType="submit"
          block
          loading={envoi}
        >
          {codeDemande ? 'Changer le mot de passe' : 'Recevoir un code'}
        </Button>
        <Button
          icon={ICONES.retour}
          type="link"
          block
          style={{ marginTop: 8 }}
          onClick={() => surRetour()}
        >
          Retour à la connexion
        </Button>
      </Form>
    </PageAccueil>
  );
}
