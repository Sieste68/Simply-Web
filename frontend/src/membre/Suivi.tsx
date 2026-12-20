import {
  App,
  AutoComplete,
  Button,
  Card,
  Empty,
  Flex,
  Form,
  Input,
  Popconfirm,
  Spin,
  Typography,
  Upload,
} from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { ICONES } from '../icones';
import { appeler, envoyerFichier, ErreurApi, messageErreur } from '../api';
import { aujourdhui, ChampDate, dateFr } from '../dates';
import type { DocumentJoint, Interaction } from '../types';
import { FenetreSaisie } from './FenetreSaisie';

/** Échanges avec le membre, et leurs pièces jointes. */
export function Suivi({ idMembre }: { idMembre: string }) {
  const { message } = App.useApp();
  const [interactions, setInteractions] = useState<Interaction[]>();
  const [natures, setNatures] = useState<string[]>([]);
  const [edition, setEdition] = useState<Partial<Interaction>>();
  const chemin = `/membres/${idMembre}/interactions`;

  const charger = useCallback(async () => {
    setInteractions(await appeler<Interaction[]>('GET', chemin));
  }, [chemin]);

  useEffect(() => {
    Promise.all([
      charger(),
      appeler<string[]>('GET', '/membres/natures-interaction').then(setNatures),
    ]).catch((e: unknown) => message.error(messageErreur(e)));
  }, [charger, message]);

  const supprimer = async (id: string) => {
    try {
      await appeler('DELETE', `${chemin}/${id}`);
      await charger();
    } catch (e) {
      message.error(messageErreur(e));
    }
  };

  return (
    <Flex vertical gap={12}>
      <Button
        icon={ICONES.ajouter}
        style={{ alignSelf: 'end' }}
        onClick={() => setEdition({})}
      >
        Ajouter une interaction
      </Button>
      {!interactions && <Spin />}
      {interactions?.length === 0 && (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Aucune interaction"
        />
      )}
      {interactions?.map((i) => (
        <Card
          key={i.PK_UUID}
          size="small"
          title={[dateFr(i.Quand), i.Nature].filter(Boolean).join(' · ')}
          extra={
            <>
              <Button
                icon={ICONES.modifier}
                type="link"
                size="small"
                onClick={() => setEdition(i)}
              >
                Modifier
              </Button>
              <Popconfirm
                title="Supprimer cette interaction et ses documents ?"
                okText="Supprimer"
                onConfirm={() => supprimer(i.PK_UUID)}
              >
                <Button icon={ICONES.supprimer} type="link" size="small" danger>
                  Supprimer
                </Button>
              </Popconfirm>
            </>
          }
        >
          {i.Sujet && <Typography.Text strong>{i.Sujet}</Typography.Text>}
          {i.Commentaire && (
            <Typography.Paragraph
              style={{ whiteSpace: 'pre-wrap', marginBottom: 8 }}
            >
              {i.Commentaire}
            </Typography.Paragraph>
          )}
          <Documents chemin={`${chemin}/${i.PK_UUID}/documents`} />
        </Card>
      ))}
      {edition && (
        <FenetreSaisie<Omit<Interaction, 'PK_UUID'>>
          titre={
            edition.PK_UUID ? "Modifier l'interaction" : 'Nouvelle interaction'
          }
          valeurs={{
            Nature: '',
            Sujet: '',
            ...edition,
            Quand: edition.Quand ?? aujourdhui(),
            Commentaire: edition.Commentaire ?? '',
          }}
          enregistrer={async (saisie) => {
            await (edition.PK_UUID
              ? appeler('PUT', `${chemin}/${edition.PK_UUID}`, saisie)
              : appeler('POST', chemin, saisie));
            await charger();
          }}
          surFermeture={() => setEdition(undefined)}
        >
          <ChampDate
            name="Quand"
            label="Date"
            rules={[{ required: true, message: 'La date est obligatoire' }]}
          />
          <Form.Item name="Nature" label="Nature">
            <AutoComplete
              options={natures.map((value) => ({ value }))}
              maxLength={255}
            />
          </Form.Item>
          <Form.Item name="Sujet" label="Sujet">
            <Input maxLength={255} />
          </Form.Item>
          <Form.Item name="Commentaire" label="Commentaire">
            <Input.TextArea
              autoSize={{ minRows: 4, maxRows: 12 }}
              maxLength={50000}
            />
          </Form.Item>
        </FenetreSaisie>
      )}
    </Flex>
  );
}

function Documents({ chemin }: { chemin: string }) {
  const { message, modal } = App.useApp();
  const [documents, setDocuments] = useState<DocumentJoint[]>([]);
  const [envoi, setEnvoi] = useState(false);

  const charger = useCallback(async () => {
    setDocuments(await appeler<DocumentJoint[]>('GET', chemin));
  }, [chemin]);

  useEffect(() => {
    charger().catch((e: unknown) => message.error(messageErreur(e)));
  }, [charger, message]);

  const ajouter = async (fichier: File, remplacer = false) => {
    setEnvoi(true);

    try {
      await envoyerFichier(
        'POST',
        remplacer ? `${chemin}?remplacer=true` : chemin,
        fichier,
      );
      await charger();
    } catch (e) {
      if (e instanceof ErreurApi && e.statut === 409 && !remplacer) {
        modal.confirm({
          title: e.message,
          content: 'Voulez-vous le remplacer ?',
          okText: 'Remplacer',
          onOk: () => ajouter(fichier, true),
        });
      } else {
        message.error(messageErreur(e));
      }
    }

    setEnvoi(false);
  };
  const supprimer = async (id: string) => {
    try {
      await appeler('DELETE', `${chemin}/${id}`);
      await charger();
    } catch (e) {
      message.error(messageErreur(e));
    }
  };

  return (
    <Flex vertical align="start">
      {documents.map((d) => (
        <Flex key={d.PK_UUID} align="center" gap={8}>
          <a href={`/api${chemin}/${d.PK_UUID}`} download>
            {d.Nom + d.Extension}
          </a>
          <Popconfirm
            title="Supprimer ce document ?"
            okText="Supprimer"
            onConfirm={() => supprimer(d.PK_UUID)}
          >
            <Button
              icon={ICONES.supprimer}
              type="link"
              size="small"
              danger
              aria-label={`Supprimer ${d.Nom}${d.Extension}`}
            >
              Supprimer
            </Button>
          </Popconfirm>
        </Flex>
      ))}
      <Upload
        showUploadList={false}
        beforeUpload={(fichier) => {
          void ajouter(fichier);
          return false;
        }}
      >
        <Button icon={ICONES.joindre} size="small" loading={envoi}>
          Joindre un document
        </Button>
      </Upload>
    </Flex>
  );
}
