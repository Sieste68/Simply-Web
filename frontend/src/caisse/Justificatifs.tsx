import { Alert, App, Button, Empty, Flex, Modal, Popconfirm, Spin } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { appeler, envoyerFichier, messageErreur } from '../api';
import { ICONES } from '../icones';
import type { DocumentJoint, Mouvement } from '../types';
import { ZoneJustificatif } from './ZoneJustificatif';

/** Factures reçues, tickets et relevés joints à un mouvement. */
export function Justificatifs({
  mouvement,
  surFermeture,
  surChangement,
}: {
  mouvement: Mouvement;
  surFermeture: () => void;
  surChangement: () => void;
}) {
  const { message } = App.useApp();
  const [documents, setDocuments] = useState<DocumentJoint[]>();
  const [erreur, setErreur] = useState<string>();
  const [envoi, setEnvoi] = useState(false);
  const chemin = `/caisse/${mouvement.PK_UUID}/justificatifs`;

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
    surChangement();

    setEnvoi(false);
  };

  return (
    <Modal
      open
      title="Justificatifs"
      onCancel={surFermeture}
      footer={<Button onClick={surFermeture}>Fermer</Button>}
    >
      <p>{mouvement.Description}</p>
      {erreur && <Alert type="error" showIcon title={erreur} />}
      {!documents && !erreur && <Spin />}
      {documents?.length === 0 && (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Aucun justificatif"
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
          {!mouvement.Verifie && (
            <Popconfirm
              title="Supprimer ce justificatif ?"
              description="Le fichier sera effacé ; son nom restera dans les corrections."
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
          )}
        </Flex>
      ))}
      <div style={{ marginTop: 16 }}>
        <ZoneJustificatif
          multiple
          envoi={envoi}
          surFichiers={(fichiers) =>
            void executer(async () => {
              for (const fichier of fichiers) {
                await envoyerFichier('POST', chemin, fichier);
              }
            })
          }
        />
        {mouvement.Verifie && (
          <small>
            Mouvement vérifié : un justificatif joint ne pourra plus être
            supprimé.
          </small>
        )}
      </div>
    </Modal>
  );
}
