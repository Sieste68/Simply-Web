import { Alert, Button, Checkbox, Form, Typography } from 'antd';
import { useState } from 'react';
import { ICONES } from '../icones';
import { appeler, ErreurApi, messageErreur } from '../api';
import type { Utilisateur } from '../types';
import { ChampsUtilisateur } from './ChampsUtilisateur';
import type { SaisieUtilisateur } from './ChampsUtilisateur';
import { PageAccueil } from './PageAccueil';
import { TexteConditions, useConditions } from '../licence/Conditions';

export function PremierUtilisateur({
  surConnexion,
  surRefus,
}: {
  surConnexion: (utilisateur: Utilisateur) => void;
  /** Un utilisateur existe déjà : repartir de l'écran de connexion. */
  surRefus: () => void;
}) {
  const [erreur, setErreur] = useState<string>();
  const [envoi, setEnvoi] = useState(false);
  const { conditions, erreur: erreurConditions } = useConditions();

  const creer = async (
    saisie: SaisieUtilisateur & { ConditionsAcceptees: boolean },
  ) => {
    setEnvoi(true);
    setErreur(undefined);

    try {
      await appeler('POST', '/premier-utilisateur', saisie);
      surConnexion(
        await appeler<Utilisateur>('POST', '/connexion', {
          Initiales: saisie.Initiales,
          MotDePasse: saisie.MotDePasse,
        }),
      );
    } catch (e) {
      if (e instanceof ErreurApi && e.statut === 409) {
        surRefus();
        return;
      }

      setErreur(messageErreur(e));
      setEnvoi(false);
    }
  };

  return (
    <PageAccueil titre="Premier utilisateur">
      <Typography.Paragraph>
        Aucun utilisateur n'existe encore. Créez le vôtre pour commencer.
      </Typography.Paragraph>
      <Form<SaisieUtilisateur & { ConditionsAcceptees: boolean }>
        data-gestionnaire-autorise
        layout="vertical"
        requiredMark={false}
        onFinish={creer}
      >
        <ChampsUtilisateur />
        <Typography.Text strong>Conditions d’utilisation</Typography.Text>
        <div
          role="region"
          aria-label="Conditions d’utilisation"
          tabIndex={0}
          style={{
            maxHeight: 220,
            overflowY: 'auto',
            border: '1px solid #d9d9d9',
            borderRadius: 6,
            padding: '0 12px',
            margin: '8px 0 12px',
            fontSize: 13,
          }}
        >
          {conditions && <TexteConditions conditions={conditions} />}
          {erreurConditions && (
            <Alert type="error" showIcon title={erreurConditions} />
          )}
        </div>
        <Form.Item
          name="ConditionsAcceptees"
          valuePropName="checked"
          rules={[
            {
              validator: (_regle, valeur: boolean) =>
                valeur
                  ? Promise.resolve()
                  : Promise.reject(
                      new Error(
                        'Acceptez les conditions d’utilisation pour continuer',
                      ),
                    ),
            },
          ]}
        >
          <Checkbox>
            J’ai lu et j’accepte les conditions d’utilisation au nom de
            l’association
          </Checkbox>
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
          icon={ICONES.utilisateur}
          type="primary"
          htmlType="submit"
          block
          loading={envoi}
        >
          Créer l'utilisateur
        </Button>
      </Form>
    </PageAccueil>
  );
}
