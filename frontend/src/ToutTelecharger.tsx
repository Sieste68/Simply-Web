import { Button } from 'antd';
import { ICONES } from './icones';

/**
 * Lien « Tout télécharger » : un seul fichier ZIP fait par le serveur (`chemin` : route de la liste des documents,
 * la route de l'archive est `chemin-archive`).
 */
export function ToutTelecharger({
  chemin,
  petit = false,
}: {
  chemin: string;
  petit?: boolean;
}) {
  return (
    <Button
      href={`/api${chemin}-archive`}
      download
      icon={ICONES.toutTelecharger}
      size={petit ? 'small' : undefined}
    >
      Tout télécharger
    </Button>
  );
}
