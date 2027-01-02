import { App, Button, Flex, Typography, Upload } from 'antd';
import { useEffect, useRef } from 'react';
import { ICONES } from '../icones';

/** Formats acceptés par le serveur ; un téléphone propose aussi son appareil photo. */
const TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

/** Bouton de choix et zone où glisser un ou plusieurs fichiers. */
export function ZoneJustificatif({
  multiple = false,
  envoi = false,
  tousTypes = false,
  limite = '20 Mo au plus',
  surFichiers,
}: {
  multiple?: boolean;
  envoi?: boolean;
  /** Vrai : tout type de fichier (documents d'un mandat) ; faux : PDF et images seulement. */
  tousTypes?: boolean;
  /** Taille permise, dite à l'écran : « 20 Mo au plus » par défaut. */
  limite?: string;
  /** Fichiers d'un format accepté, jamais une liste vide. */
  surFichiers: (fichiers: File[]) => void;
}) {
  const { message } = App.useApp();
  // Fichiers déjà reçus : un dépôt sur le bouton est vu par le bouton ET par la zone qui l'entoure
  const recus = useRef(new WeakSet<File>());

  // Un fichier lâché à côté de la zone remplacerait la page, et la saisie en cours serait perdue
  useEffect(() => {
    const retenir = (e: DragEvent) => {
      if (e.dataTransfer?.types.includes('Files')) e.preventDefault();
    };
    window.addEventListener('dragover', retenir);
    window.addEventListener('drop', retenir);
    return () => {
      window.removeEventListener('dragover', retenir);
      window.removeEventListener('drop', retenir);
    };
  }, []);

  const recevoir = (fichiers: File[]) => {
    const acceptes = tousTypes
      ? fichiers
      : fichiers.filter((f) => TYPES.includes(f.type));

    if (acceptes.length < fichiers.length) {
      message.error(
        'Seuls les PDF et les images JPEG, PNG ou WebP sont acceptés',
      );
    }

    if (!multiple && acceptes.length > 1) {
      message.error(
        "Un seul fichier ici ; les autres s'ajoutent dans la liste",
      );
    } else if (acceptes.length > 0) {
      surFichiers(acceptes);
    }
  };
  const commun = {
    multiple,
    disabled: envoi,
    showUploadList: false,
    // Appelé pour chaque fichier, avec la liste entière : traitée une seule fois
    beforeUpload: (fichier: File, liste: File[]) => {
      if (fichier === liste[0] && !recus.current.has(fichier)) {
        liste.forEach((f) => recus.current.add(f));
        recevoir(liste);
      }
      return false;
    },
  };

  return (
    <Upload.Dragger {...commun} openFileDialogOnClick={false}>
      <Flex vertical align="center" gap={8} style={{ paddingInline: 16 }}>
        <Upload {...commun} accept={tousTypes ? undefined : TYPES.join(',')}>
          <Button icon={ICONES.joindre} loading={envoi}>
            {multiple
              ? 'Choisir des fichiers'
              : tousTypes
                ? 'Choisir un fichier'
                : 'Choisir un justificatif'}
          </Button>
        </Upload>
        <Typography.Text type="secondary">
          ou {multiple ? 'glissez-les' : 'glissez-le'} ici.{' '}
          {tousTypes ? 'Tout type de fichier' : 'PDF, JPEG, PNG ou WebP'},{' '}
          {limite}.
        </Typography.Text>
      </Flex>
    </Upload.Dragger>
  );
}
