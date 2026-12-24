import { Alert, Button } from 'antd';
import { useState } from 'react';
import { ICONES } from '../icones';
import { dateLongue, type EtatLicence } from './licence';

/** Marque de session : le bandeau d'essai fermé ne revient qu'à la connexion suivante. */
const BANDEAU_FERME = 'simplyasso-bandeau-essai';

/** À partir de ce nombre de jours restants, le bandeau d'essai devient un avertissement. */
const JOURS_ALERTE = 10;

/**
 * Bandeau en haut de chaque écran : jours d'essai restants, lecture seule, ou clé refusée.
 * Rien une fois la licence en règle.
 */
export function BandeauLicence({
  etat,
  ouvrir,
}: {
  etat?: EtatLicence;
  /** Ouvre Paramètres, Licence. */
  ouvrir: () => void;
}) {
  const [ferme, setFerme] = useState(
    () => sessionStorage.getItem(BANDEAU_FERME) === '1',
  );

  if (!etat || etat.Statut === 'licencie') return null;

  const bouton = (
    <Button size="small" icon={ICONES.licence} onClick={ouvrir}>
      Licence
    </Button>
  );

  if (etat.Statut === 'lecture-seule') {
    return (
      <Alert
        type="error"
        showIcon
        style={{ marginBottom: 16 }}
        title={
          etat.Probleme ||
          "Période d'essai terminée : Simply Asso Web est en lecture seule."
        }
        description="Les données restent consultables, imprimables et sauvegardables. Pour les modifier à nouveau, un administrateur saisit la clé de licence (Paramètres, Licence)."
        action={bouton}
      />
    );
  }

  if (ferme && etat.JoursRestants > JOURS_ALERTE) return null;

  return (
    <Alert
      type={etat.JoursRestants > JOURS_ALERTE ? 'info' : 'warning'}
      showIcon
      style={{ marginBottom: 16 }}
      title={`Version d'évaluation : ${etat.JoursRestants} jour${etat.JoursRestants > 1 ? 's' : ''} restant${etat.JoursRestants > 1 ? 's' : ''} (lecture seule à partir du ${dateLongue(etat.FinEssai)}).`}
      action={bouton}
      closable={
        etat.JoursRestants > JOURS_ALERTE
          ? {
              'aria-label': 'Masquer jusqu’à la prochaine connexion',
              onClose: () => {
                sessionStorage.setItem(BANDEAU_FERME, '1');
                setFerme(true);
              },
            }
          : false
      }
    />
  );
}
