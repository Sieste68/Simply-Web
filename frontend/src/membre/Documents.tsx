import { App, Button, Flex, Popconfirm, Upload } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { appeler, envoyerFichier, ErreurApi, messageErreur } from '../api';
import { ZoneJustificatif } from '../caisse/ZoneJustificatif';
import { ICONES } from '../icones';
import type { DocumentJoint } from '../types';
import { ToutTelecharger } from '../ToutTelecharger';

/**
 * Documents rangés sous `chemin` (liste, ajout, téléchargement, suppression) : pièces jointes d'une interaction,
 * documents de la fiche. Toujours téléchargés, jamais ouverts dans l'application. `surChangement` : après un ajout ou une suppression.
 * `zone` : zone où glisser un ou plusieurs fichiers, avec le bouton (onglet Documents) ; sinon, petit bouton seul (carte d'une interaction).
 * `archive` : bouton « Tout télécharger » (un ZIP) dès qu'il y a un document.
 */
export function Documents({
  chemin,
  surChangement,
  zone = false,
  archive = false,
}: {
  chemin: string;
  surChangement?: () => void;
  zone?: boolean;
  archive?: boolean;
}) {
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
      surChangement?.();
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
      surChangement?.();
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
      {zone ? (
        <div style={{ alignSelf: 'stretch' }}>
          <ZoneJustificatif
            multiple
            tousTypes
            envoi={envoi}
            surFichiers={(fichiers) =>
              void (async () => {
                // Un à la fois : un même nom demande s'il faut remplacer, fichier par fichier
                for (const fichier of fichiers) await ajouter(fichier);
              })()
            }
          />
        </div>
      ) : (
        <Flex gap={8} wrap>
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
          {archive && documents.length > 0 && (
            <ToutTelecharger chemin={chemin} petit />
          )}
        </Flex>
      )}
    </Flex>
  );
}
