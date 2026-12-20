import { UserOutlined } from '@ant-design/icons';
import { App, Avatar, Button, Flex, Popconfirm, Upload } from 'antd';
import { useState } from 'react';
import { ICONES } from '../icones';
import { appeler, envoyerFichier, messageErreur } from '../api';
import type { FicheMembre } from '../types';

export function Photo({
  membre,
  surChangement,
}: {
  membre: FicheMembre;
  surChangement: () => Promise<void>;
}) {
  const { message } = App.useApp();
  // Change l'adresse de l'image pour que le navigateur la relise
  const [version, setVersion] = useState(0);
  const [envoi, setEnvoi] = useState(false);
  const chemin = `/membres/${membre.PK_UUID}/photo`;

  const agir = async (action: () => Promise<void>) => {
    setEnvoi(true);

    try {
      await action();
      setVersion((v) => v + 1);
      await surChangement();
    } catch (e) {
      message.error(messageErreur(e));
    }

    setEnvoi(false);
  };

  return (
    <Flex align="center" gap={12}>
      <Avatar
        size={88}
        shape="square"
        icon={<UserOutlined aria-hidden />}
        src={membre.PhotoEnregistree ? `/api${chemin}?v=${version}` : undefined}
        alt={`Photo de ${membre.NomComplet}`}
      />
      <Flex vertical align="start">
        <Upload
          accept="image/jpeg,image/png,image/webp"
          showUploadList={false}
          beforeUpload={(fichier) => {
            void agir(() => envoyerFichier('PUT', chemin, fichier));
            return false;
          }}
        >
          <Button icon={ICONES.photo} type="link" size="small" loading={envoi}>
            {membre.PhotoEnregistree ? 'Changer la photo' : 'Ajouter une photo'}
          </Button>
        </Upload>
        {membre.PhotoEnregistree && (
          <Popconfirm
            title="Supprimer la photo ?"
            okText="Supprimer"
            onConfirm={() => agir(() => appeler('DELETE', chemin))}
          >
            <Button icon={ICONES.supprimer} type="link" size="small" danger>
              Supprimer la photo
            </Button>
          </Popconfirm>
        )}
      </Flex>
    </Flex>
  );
}
