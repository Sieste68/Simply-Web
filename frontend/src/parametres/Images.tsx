import {
  Alert,
  App,
  Button,
  Flex,
  Popconfirm,
  Spin,
  Typography,
  Upload,
} from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { appeler, envoyerFichier, messageErreur } from '../api';
import { ICONES } from '../icones';

export type Presentes = Record<'logo' | 'rib' | 'signature', boolean>;

/** Images de l'association, enregistrées dès qu'elles sont choisies. */
export function Images() {
  const [presentes, setPresentes] = useState<Presentes>();
  const [erreur, setErreur] = useState<string>();

  const charger = useCallback(async () => {
    try {
      setPresentes(await appeler<Presentes>('GET', '/parametres/images'));
      setErreur(undefined);
    } catch (e) {
      setErreur(messageErreur(e));
    }
  }, []);

  useEffect(() => void charger(), [charger]);

  if (!presentes) {
    return erreur ? <Alert type="error" showIcon title={erreur} /> : <Spin />;
  }

  return (
    <Flex vertical gap={32} style={{ maxWidth: 640 }}>
      <Typography.Text type="secondary">
        Images JPEG ou PNG, 5 Mo au plus. Elles sont enregistrées dès que vous
        les choisissez.
      </Typography.Text>
      <Image
        nom="logo"
        titre="Logo"
        article="le logo"
        aide="Imprimé sur les factures, les devis et les fiches des membres."
        presente={presentes.logo}
        surChangement={charger}
      />
      <Image
        nom="rib"
        titre="Image du RIB"
        article="l'image du RIB"
        aide="Ajoutée à la suite des factures imprimées."
        presente={presentes.rib}
        surChangement={charger}
      />
    </Flex>
  );
}

export function Image({
  nom,
  titre,
  article,
  aide,
  presente,
  surChangement,
}: {
  nom: keyof Presentes;
  titre: string;
  article: string;
  aide: string;
  presente: boolean;
  surChangement: () => Promise<void>;
}) {
  const { message } = App.useApp();
  // Change l'adresse de l'image pour que le navigateur la relise
  const [version, setVersion] = useState(() => Date.now());
  const [envoi, setEnvoi] = useState(false);
  const chemin = `/parametres/images/${nom}`;

  const agir = async (action: () => Promise<void>) => {
    setEnvoi(true);

    try {
      await action();
      await surChangement();
      setVersion(Date.now());
    } catch (e) {
      message.error(messageErreur(e));
    }

    setEnvoi(false);
  };

  return (
    <section aria-label={titre}>
      <Typography.Title level={2} style={{ fontSize: 16, marginTop: 0 }}>
        {titre}
      </Typography.Title>
      <Typography.Paragraph type="secondary">{aide}</Typography.Paragraph>
      {presente && (
        <img
          src={`/api${chemin}?v=${version}`}
          alt={titre}
          style={{
            display: 'block',
            maxWidth: '100%',
            maxHeight: 200,
            border: '1px solid #f0f0f0',
            marginBottom: 12,
          }}
        />
      )}
      <Flex gap={8} wrap>
        <Upload
          accept="image/jpeg,image/png"
          showUploadList={false}
          beforeUpload={(fichier) => {
            void agir(() => envoyerFichier('PUT', chemin, fichier));
            return false;
          }}
        >
          <Button
            icon={presente ? ICONES.remplacer : ICONES.ajouter}
            loading={envoi}
          >
            {presente ? `Remplacer ${article}` : `Ajouter ${article}`}
          </Button>
        </Upload>
        {presente && (
          <Popconfirm
            title={`Supprimer ${article} ?`}
            okText="Supprimer"
            onConfirm={() => agir(() => appeler('DELETE', chemin))}
          >
            <Button icon={ICONES.supprimer} danger>
              Supprimer {article}
            </Button>
          </Popconfirm>
        )}
      </Flex>
    </section>
  );
}
