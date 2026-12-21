import { Alert, Form, Modal } from 'antd';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { ICONES } from '../icones';
import { messageErreur } from '../api';

/**
 * Petite fenêtre de saisie (adresse, contact, RIB, interaction).
 * À monter seulement quand elle est ouverte : elle part toujours de `valeurs`.
 */
export function FenetreSaisie<T extends object>({
  titre,
  valeurs,
  enregistrer,
  surFermeture,
  retrait = false,
  children,
}: {
  titre: string;
  valeurs: Partial<T>;
  /** La fenêtre reste ouverte, avec le message, si l'enregistrement échoue. */
  enregistrer: (saisie: T) => Promise<unknown>;
  surFermeture: () => void;
  /** Fenêtre de confirmation d'un retrait, avec son motif. */
  retrait?: boolean;
  children: ReactNode;
}) {
  const [form] = Form.useForm<T>();
  const [erreur, setErreur] = useState<string>();
  const [envoi, setEnvoi] = useState(false);

  const valider = async (saisie: T) => {
    setEnvoi(true);
    setErreur(undefined);

    try {
      await enregistrer(saisie);
      surFermeture();
    } catch (e) {
      setErreur(messageErreur(e));
      setEnvoi(false);
    }
  };

  return (
    <Modal
      open
      title={titre}
      okText={retrait ? 'Retirer' : 'Enregistrer'}
      okButtonProps={{
        danger: retrait,
        icon: retrait ? ICONES.supprimer : ICONES.enregistrer,
      }}
      confirmLoading={envoi}
      onOk={() => form.submit()}
      onCancel={surFermeture}
      mask={{ closable: false }}
    >
      <Form<T>
        form={form}
        layout="vertical"
        requiredMark={false}
        initialValues={valeurs}
        onFinish={valider}
      >
        {children}
        {/* Permet de valider avec la touche Entrée */}
        <button type="submit" hidden />
        {erreur && <Alert type="error" showIcon title={erreur} />}
      </Form>
    </Modal>
  );
}
