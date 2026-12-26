import { Alert, Button, Result, Spin } from 'antd';
import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { ICONES } from './icones';
import {
  appeler,
  definirAutreVersion,
  definirSessionPerdue,
  ErreurApi,
  messageErreur,
} from './api';
import { Connexion } from './ecrans/Connexion';
import { PremierUtilisateur } from './ecrans/PremierUtilisateur';
import type { Utilisateur } from './types';
import { differe } from './differe';

// Cadre de l'application chargé après la connexion : l'écran de connexion se charge plus vite
const Cadre = differe(() => import('./ecrans/Cadre').then((m) => m.Cadre));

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

/** Avis en bas à gauche : l'interface affichée est plus ancienne (ou plus récente) que le serveur. */
function AvisAutreVersion({ version }: { version: string }) {
  return (
    <Alert
      type="warning"
      showIcon
      role="alert"
      style={{
        position: 'fixed',
        left: 16,
        bottom: 16,
        zIndex: 1100,
        maxWidth: 420,
        boxShadow: '0 6px 16px rgba(0, 0, 0, 0.12)',
      }}
      title={`Nouvelle version installée (${version})`}
      description="Cette page affiche encore l'ancienne. Enregistrez votre saisie en cours, puis rechargez la page."
      action={
        <Button
          size="small"
          type="primary"
          icon={ICONES.reessayer}
          onClick={() => window.location.reload()}
        >
          Recharger
        </Button>
      }
    />
  );
}

export function App() {
  const [etat, setEtat] = useState<Etat>({ ecran: 'chargement' });
  const [autreVersion, setAutreVersion] = useState<string>();

  useEffect(() => definirAutreVersion(setAutreVersion), []);

  return (
    <>
      <Ecrans etat={etat} setEtat={setEtat} />
      {autreVersion && <AvisAutreVersion version={autreVersion} />}
    </>
  );
}

function Ecrans({
  etat,
  setEtat,
}: {
  etat: Etat;
  setEtat: Dispatch<SetStateAction<Etat>>;
}) {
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
        <Suspense fallback={<Spin fullscreen />}>
          <Cadre
            utilisateur={etat.utilisateur}
            surModification={entrer}
            surSortie={sortir}
          />
        </Suspense>
      );
  }
}
