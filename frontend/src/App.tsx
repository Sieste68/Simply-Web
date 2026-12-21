import { Button, Result, Spin } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { ICONES } from './icones';
import { appeler, definirSessionPerdue, ErreurApi, messageErreur } from './api';
import { Cadre } from './ecrans/Cadre';
import { Connexion } from './ecrans/Connexion';
import { PremierUtilisateur } from './ecrans/PremierUtilisateur';
import type { Utilisateur } from './types';

type Etat =
  | { ecran: 'chargement' }
  | { ecran: 'erreur'; message: string }
  | { ecran: 'premier' }
  | { ecran: 'connexion'; avis?: string }
  | { ecran: 'application'; utilisateur: Utilisateur };

/** Premier utilisateur à créer, sinon session en cours, sinon connexion. */
async function etatInitial(): Promise<Etat> {
  try {
    const { necessaire } = await appeler<{ necessaire: boolean }>(
      'GET',
      '/premier-utilisateur',
    );

    if (necessaire) return { ecran: 'premier' };

    return {
      ecran: 'application',
      utilisateur: await appeler<Utilisateur>('GET', '/utilisateur-courant'),
    };
  } catch (erreur) {
    return erreur instanceof ErreurApi && erreur.statut === 401
      ? { ecran: 'connexion' }
      : { ecran: 'erreur', message: messageErreur(erreur) };
  }
}

export function App() {
  const [etat, setEtat] = useState<Etat>({ ecran: 'chargement' });

  const demarrer = useCallback(() => {
    setEtat({ ecran: 'chargement' });
    void etatInitial().then(setEtat);
  }, []);

  useEffect(() => {
    definirSessionPerdue(() =>
      // Seulement depuis l'application : au démarrage, l'absence de session est normale
      setEtat((actuel) =>
        actuel.ecran === 'application'
          ? { ecran: 'connexion', avis: 'Votre session a expiré.' }
          : actuel,
      ),
    );
    demarrer();
  }, [demarrer]);

  const entrer = (utilisateur: Utilisateur) =>
    setEtat({ ecran: 'application', utilisateur });

  const sortir = useCallback((avis?: string) => {
    // L'écran est vidé tout de suite, même si le serveur ne répond pas
    setEtat({ ecran: 'connexion', avis });
    appeler('POST', '/deconnexion').catch(() => undefined);
  }, []);

  switch (etat.ecran) {
    case 'chargement':
      return <Spin fullscreen />;
    case 'erreur':
      return (
        <Result
          status="warning"
          title={etat.message}
          subTitle="Vérifiez que le serveur est démarré."
          extra={
            <Button icon={ICONES.reessayer} onClick={demarrer}>
              Réessayer
            </Button>
          }
        />
      );
    case 'premier':
      return <PremierUtilisateur surConnexion={entrer} surRefus={demarrer} />;
    case 'connexion':
      return <Connexion avis={etat.avis} surConnexion={entrer} />;
    case 'application':
      return (
        <Cadre
          utilisateur={etat.utilisateur}
          surModification={entrer}
          surSortie={sortir}
        />
      );
  }
}
