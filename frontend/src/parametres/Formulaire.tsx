import {
  Alert,
  App,
  Button,
  ConfigProvider,
  Flex,
  Form,
  Spin,
  Typography,
} from 'antd';
import { useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { appeler, messageErreur } from '../api';
import { useAdministrateur } from '../connecte';
import { ICONES } from '../icones';
import { SuiviSaisie } from '../assistant/suivi';

/** Page de réglages : lecture, saisie et enregistrement d'une fiche. */
export function Formulaire<T extends object>({
  chemin,
  lire = (reponse) => reponse as T,
  preparer = (saisie) => saisie,
  surEnregistrement,
  children,
}: {
  chemin: string;
  /** Réponse du serveur vers les zones de l'écran. */
  lire?: (reponse: unknown) => T;
  /** Zones de l'écran vers la demande envoyée au serveur. */
  preparer?: (saisie: T) => object;
  surEnregistrement?: () => void;
  children: (etat: {
    enregistre: T;
    modifie: boolean;
    /** À appeler quand une zone est remplie par programme. */
    signaler: () => void;
  }) => ReactNode;
}) {
  const { message } = App.useApp();
  const administrateur = useAdministrateur();
  const [form] = Form.useForm<T>();
  const [enregistre, setEnregistre] = useState<T>();
  const [modifie, setModifie] = useState(false);
  const [erreur, setErreur] = useState<string>();
  const [envoi, setEnvoi] = useState(false);
  // Dans l'assistant : une saisie non enregistrée fait demander confirmation avant de changer d'étape
  const suivi = useContext(SuiviSaisie);

  useEffect(() => {
    suivi?.(modifie);
  }, [suivi, modifie]);

  useEffect(() => {
    const annulation = new AbortController();
    appeler<unknown>('GET', chemin, undefined, annulation.signal)
      .then((reponse) => setEnregistre(lire(reponse)))
      .catch((e: unknown) => {
        if (!annulation.signal.aborted) setErreur(messageErreur(e));
      });
    return () => annulation.abort();
    // `lire` ne dépend que de la page : une seule lecture par fiche
  }, [chemin]);

  const signaler = () => {
    setModifie(true);
    setErreur(undefined);
  };

  const enregistrer = async (saisie: T) => {
    setEnvoi(true);
    setErreur(undefined);

    try {
      await appeler('PUT', chemin, preparer(saisie));
      // Relecture : le serveur met en forme et calcule certaines zones
      const nouveau = lire(await appeler<unknown>('GET', chemin));
      setEnregistre(nouveau);
      form.setFieldsValue(nouveau as Parameters<typeof form.setFieldsValue>[0]);
      setModifie(false);
      message.success({
        key: 'parametres',
        content: 'Paramètres enregistrés',
      });
      surEnregistrement?.();
    } catch (e) {
      setErreur(messageErreur(e));
    }

    setEnvoi(false);
  };

  if (!enregistre) {
    return erreur ? <Alert type="error" showIcon title={erreur} /> : <Spin />;
  }

  return (
    <Form<T>
      form={form}
      layout="vertical"
      requiredMark={false}
      initialValues={enregistre}
      onValuesChange={signaler}
      onFinish={enregistrer}
      disabled={!administrateur}
      style={{ maxWidth: 640 }}
    >
      {!administrateur && <ReserveAdministrateur />}
      {children({ enregistre, modifie, signaler })}
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginBottom: 16 }}
        />
      )}
      <Flex align="center" gap={12} hidden={!administrateur}>
        <Button
          type="primary"
          htmlType="submit"
          icon={ICONES.enregistrer}
          loading={envoi}
        >
          Enregistrer
        </Button>
        {modifie && (
          <Typography.Text type="warning">
            Modifications non enregistrées
          </Typography.Text>
        )}
      </Flex>
    </Form>
  );
}

/** Bandeau des écrans réservés : le non-administrateur consulte seulement. */
export function ReserveAdministrateur() {
  return (
    <Alert
      type="info"
      showIcon
      title="Réservé aux administrateurs : vous pouvez consulter, pas modifier."
      style={{ marginBottom: 16 }}
    />
  );
}

/** Écran réservé hors formulaire : tout y est grisé pour un non-administrateur. */
export function ZoneAdministrateur({
  children,
  avis = true,
}: {
  children: ReactNode;
  /** Faux : pas de bandeau (déjà affiché plus haut dans l'onglet). */
  avis?: boolean;
}) {
  const administrateur = useAdministrateur();

  if (administrateur) return children;

  return (
    <>
      {avis && <ReserveAdministrateur />}
      <ConfigProvider componentDisabled>{children}</ConfigProvider>
    </>
  );
}
