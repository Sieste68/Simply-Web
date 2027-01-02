import { App, Divider, Flex, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { dateFr } from '../dates';
import type { InteractionAvecDocuments } from '../types';
import { Documents } from './Documents';
import { ToutTelecharger } from '../ToutTelecharger';

/**
 * Point central de documentation de la fiche : ses propres documents (ajout, téléchargement, suppression),
 * puis le rappel des pièces jointes de ses interactions, à gérer dans l'onglet Suivi contact.
 */
export function OngletDocuments({
  idMembre,
  nbDocuments,
  surChangement,
}: {
  idMembre: string;
  /** Documents de la fiche (les pièces jointes des interactions sont comptées ici). */
  nbDocuments: number;
  /** Après un ajout ou une suppression (nombre affiché sur l'onglet). */
  surChangement?: () => void;
}) {
  const { message } = App.useApp();
  const [interactions, setInteractions] = useState<InteractionAvecDocuments[]>(
    [],
  );
  const chemin = `/membres/${idMembre}`;

  useEffect(() => {
    const annulation = new AbortController();
    appeler<InteractionAvecDocuments[]>(
      'GET',
      `${chemin}/documents-interactions`,
      undefined,
      annulation.signal,
    )
      .then(setInteractions)
      .catch((e: unknown) => {
        if (!annulation.signal.aborted) {
          message.error(messageErreur(e));
        }
      });
    return () => annulation.abort();
  }, [chemin, message]);

  return (
    <Flex vertical gap={12}>
      <Flex align="center" justify="space-between" gap={8} wrap>
        <Typography.Text type="secondary">
          Documents propres à cette fiche, à glisser dans la zone ou à choisir ;
          toujours téléchargés.
        </Typography.Text>
        {/* Un ZIP : documents de la fiche, et pièces jointes des interactions rangées par interaction */}
        {(nbDocuments > 0 || interactions.length > 0) && (
          <ToutTelecharger chemin={`${chemin}/documents`} />
        )}
      </Flex>
      <Documents
        chemin={`${chemin}/documents`}
        zone
        surChangement={surChangement}
      />
      {interactions.length > 0 && (
        <>
          <Divider titlePlacement="start" plain>
            Pièces jointes des interactions
          </Divider>
          <Typography.Text type="secondary">
            Rappel : elles se gèrent dans l’onglet Suivi contact.
          </Typography.Text>
          {interactions.map((i) => (
            <Flex key={i.PK_UUID} vertical align="start">
              <Typography.Text strong>
                {[dateFr(i.Quand), i.Nature, i.Sujet]
                  .filter(Boolean)
                  .join(' · ')}
              </Typography.Text>
              {i.Documents.map((d) => (
                <a
                  key={d.PK_UUID}
                  href={`/api${chemin}/interactions/${i.PK_UUID}/documents/${d.PK_UUID}`}
                  download
                >
                  {d.Nom + d.Extension}
                </a>
              ))}
            </Flex>
          ))}
        </>
      )}
    </Flex>
  );
}
