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
} from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { ICONES } from '../icones';
import { appeler, messageErreur } from '../api';
import { aujourdhui, ChampDate, dateFr } from '../dates';
import type { Interaction } from '../types';
import { Documents } from './Documents';
import { EmailsMembre } from './EmailsMembre';
import { EnvoiInteraction } from './EnvoiInteraction';
import { FenetreSaisie } from './FenetreSaisie';

/** Échanges avec le membre, leurs pièces jointes, et les e-mails qui lui ont été envoyés. */
export function Suivi({ idMembre }: { idMembre: string }) {
  const { message } = App.useApp();
  const [interactions, setInteractions] = useState<Interaction[]>();
  const [natures, setNatures] = useState<string[]>([]);
  const [edition, setEdition] = useState<Partial<Interaction>>();
  // Changée après un envoi : les pièces jointes sont relues (fichiers déposés enregistrés)
  const [version, setVersion] = useState(0);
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
              <EnvoiInteraction
                chemin={`${chemin}/${i.PK_UUID}`}
                surEnvoi={() => {
                  setVersion((v) => v + 1);
                  void charger().catch((e: unknown) =>
                    message.error(messageErreur(e)),
                  );
                }}
              />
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
          <Documents
            key={version}
            chemin={`${chemin}/${i.PK_UUID}/documents`}
            archive
          />
        </Card>
      ))}
      <EmailsMembre idMembre={idMembre} version={version} />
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
