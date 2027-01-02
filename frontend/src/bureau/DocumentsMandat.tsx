import {
  Alert,
  App,
  Button,
  Empty,
  Flex,
  Popconfirm,
  Spin,
  Typography,
} from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { appeler, envoyerFichier, messageErreur } from '../api';
import { ZoneJustificatif } from '../caisse/ZoneJustificatif';
import { ICONES } from '../icones';
import { ToutTelecharger } from '../ToutTelecharger';
import type { DocumentJoint } from '../types';

/**
 * Documents d'un mandat (procès-verbal d'AG, récépissé, statuts…), à glisser ou à choisir.
 * PDF et images s'ouvrent dans le navigateur ; les autres fichiers se téléchargent.
 */
export function DocumentsMandat({ mandat }: { mandat: string }) {
  const { message } = App.useApp();
  const [documents, setDocuments] = useState<DocumentJoint[]>();
  const [erreur, setErreur] = useState<string>();
  const [envoi, setEnvoi] = useState(false);
  const chemin = `/bureau/${mandat}/documents`;

  const charger = useCallback(async () => {
    setDocuments(await appeler<DocumentJoint[]>('GET', chemin));
  }, [chemin]);

  useEffect(() => {
    charger().catch((e: unknown) => setErreur(messageErreur(e)));
  }, [charger]);

  const executer = async (action: () => Promise<unknown>) => {
    setEnvoi(true);

    try {
      await action();
    } catch (e) {
      message.error(messageErreur(e));
    }

    // Même après un échec : les premiers fichiers d'un envoi ont pu être enregistrés
    await charger().catch((e: unknown) => setErreur(messageErreur(e)));
    setEnvoi(false);
  };

  return (
    <>
      <Flex align="center" justify="space-between" gap={8} wrap>
        <Typography.Title level={2} style={{ fontSize: 18, marginBlock: 0 }}>
          {documents?.length ? `Documents (${documents.length})` : 'Documents'}
        </Typography.Title>
        {!!documents?.length && <ToutTelecharger chemin={chemin} />}
      </Flex>
      <Typography.Paragraph type="secondary" style={{ marginBlock: 8 }}>
        Procès-verbal de l'assemblée, récépissé de la déclaration, statuts…
      </Typography.Paragraph>
      {erreur && <Alert type="error" showIcon title={erreur} />}
      {!documents && !erreur && <Spin />}
      {documents?.length === 0 && (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Aucun document"
        />
      )}
      {documents?.map((d) => (
        <Flex key={d.PK_UUID} align="center" justify="space-between" gap={8}>
          <a
            href={`/api${chemin}/${d.PK_UUID}`}
            target="_blank"
            rel="noreferrer"
            style={{ overflowWrap: 'anywhere' }}
          >
            {d.Nom + d.Extension}
          </a>
          <Popconfirm
            title="Supprimer ce document ?"
            description="Le fichier sera effacé, sans retour possible."
            okText="Supprimer"
            onConfirm={() =>
              executer(() => appeler('DELETE', `${chemin}/${d.PK_UUID}`))
            }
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
      <div style={{ marginTop: 12 }}>
        <ZoneJustificatif
          multiple
          tousTypes
          envoi={envoi}
          surFichiers={(fichiers) =>
            void executer(async () => {
              for (const fichier of fichiers) {
                await envoyerFichier('POST', chemin, fichier);
              }
            })
          }
        />
      </div>
    </>
  );
}
