import { PlusOutlined } from '@ant-design/icons';
import {
  Alert,
  App,
  Button,
  Card,
  Flex,
  Form,
  Modal,
  Table,
  Typography,
} from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import type { Utilisateur } from '../types';
import { ChampsUtilisateur } from './ChampsUtilisateur';
import type { SaisieUtilisateur } from './ChampsUtilisateur';

/** Personnes qui peuvent se connecter ; sans lien avec les membres, comme dans 4D. */
export function ListeUtilisateurs() {
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string>();
  const [creation, setCreation] = useState(false);

  const charger = useCallback(async () => {
    setChargement(true);

    try {
      setUtilisateurs(await appeler<Utilisateur[]>('GET', '/utilisateurs'));
      setErreur(undefined);
    } catch (e) {
      setErreur(messageErreur(e));
    }

    setChargement(false);
  }, []);

  useEffect(() => void charger(), [charger]);

  return (
    <Card>
      <Flex align="center" justify="space-between" gap={16} wrap>
        <Typography.Title level={1} style={{ fontSize: 24, margin: 0 }}>
          Utilisateurs
        </Typography.Title>
        <Button
          type="primary"
          icon={<PlusOutlined aria-hidden />}
          onClick={() => setCreation(true)}
        >
          Nouvel utilisateur
        </Button>
      </Flex>
      <Typography.Paragraph type="secondary" style={{ marginBlock: 16 }}>
        Personnes qui peuvent se connecter à l'application. Un utilisateur n'est
        pas automatiquement un membre de l'association.
      </Typography.Paragraph>
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginBottom: 16 }}
        />
      )}
      <Table<Utilisateur>
        rowKey="PK_UUID"
        size="middle"
        loading={chargement}
        dataSource={utilisateurs}
        scroll={{ x: 600 }}
        pagination={false}
        columns={[
          { title: 'Initiales', dataIndex: 'Initiales', width: 120 },
          { title: 'Nom', dataIndex: 'Nom' },
          { title: 'Prénom', dataIndex: 'Prenom' },
          { title: 'Adresse e-mail', dataIndex: 'Email' },
        ]}
      />
      <NouvelUtilisateur
        ouvert={creation}
        surFermeture={() => setCreation(false)}
        surCreation={() => {
          setCreation(false);
          void charger();
        }}
      />
    </Card>
  );
}

function NouvelUtilisateur({
  ouvert,
  surFermeture,
  surCreation,
}: {
  ouvert: boolean;
  surFermeture: () => void;
  surCreation: () => void;
}) {
  const { message } = App.useApp();
  const [form] = Form.useForm<SaisieUtilisateur>();
  const [erreur, setErreur] = useState<string>();
  const [envoi, setEnvoi] = useState(false);

  const creer = async (saisie: SaisieUtilisateur) => {
    setEnvoi(true);
    setErreur(undefined);

    try {
      const { Prenom, Nom } = await appeler<Utilisateur>(
        'POST',
        '/utilisateurs',
        saisie,
      );
      message.success(`${Prenom} ${Nom} : utilisateur créé`);
      surCreation();
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Modal
      title="Nouvel utilisateur"
      open={ouvert}
      okText="Créer l'utilisateur"
      confirmLoading={envoi}
      onOk={() => form.submit()}
      onCancel={surFermeture}
      afterClose={() => setErreur(undefined)}
      mask={{ closable: false }}
      destroyOnHidden
    >
      <Form<SaisieUtilisateur>
        form={form}
        layout="vertical"
        requiredMark={false}
        preserve={false}
        onFinish={creer}
      >
        <ChampsUtilisateur />
        {/* Permet de valider avec la touche Entrée */}
        <button type="submit" hidden />
        {erreur && <Alert type="error" showIcon title={erreur} />}
      </Form>
    </Modal>
  );
}
