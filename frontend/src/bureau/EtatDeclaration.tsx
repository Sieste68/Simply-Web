import { Tag } from 'antd';
import { dateFr } from '../dates';
import type { Mandat } from './types';

/** Où en est la déclaration du changement de dirigeants ; rien pour un ancien mandat non renseigné. */
export function EtatDeclaration({
  mandat: { EtatDeclaration: etat, DateDeclaration, DateRecepisse, Echeance },
}: {
  mandat: Mandat;
}) {
  switch (etat) {
    case 'recue':
      return <Tag color="green">Récépissé du {dateFr(DateRecepisse)}</Tag>;
    case 'declaree':
      return (
        <Tag color="blue" title="Récépissé pas encore reçu">
          Déclaré le {dateFr(DateDeclaration)}
        </Tag>
      );
    case 'sans-objet':
      return (
        <Tag title="Mêmes personnes et mêmes fonctions que le mandat précédent">
          Rien à déclarer
        </Tag>
      );
    case 'a-faire':
      return (
        <Tag color="orange">
          À déclarer{Echeance ? ` avant le ${dateFr(Echeance)}` : ''}
        </Tag>
      );
    case 'en-retard':
      return (
        <Tag color="red">
          Déclaration en retard
          {Echeance ? ` (délai : ${dateFr(Echeance)})` : ''}
        </Tag>
      );
    default:
      return null;
  }
}
