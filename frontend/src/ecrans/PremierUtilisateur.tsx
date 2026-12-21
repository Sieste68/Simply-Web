import { Alert, Button, Form, Typography } from 'antd';
import { useState } from 'react';
import { ICONES } from '../icones';
import { appeler, ErreurApi, messageErreur } from '../api';
import type { Utilisateur } from '../types';
import { ChampsUtilisateur } from './ChampsUtilisateur';
import type { SaisieUtilisateur } from './ChampsUtilisateur';
import { PageAccueil } from './PageAccueil';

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

  const creer = async (saisie: SaisieUtilisateur) => {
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
      <Form<SaisieUtilisateur>
        data-gestionnaire-autorise
        layout="vertical"
        requiredMark={false}
        onFinish={creer}
      >
        <ChampsUtilisateur />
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
