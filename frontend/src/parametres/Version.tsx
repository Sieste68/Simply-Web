import { Alert, App, Button, Descriptions, Flex, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { useAdministrateur } from '../connecte';
import { ICONES } from '../icones';
import { libelleIdentifiant, useLicence } from '../licence/licence';
import { BoutonConditions } from '../licence/Conditions';
import { adresseGuide } from '../guide';
import { OUVRIR_ASSISTANT } from '../assistant/suivi';

export interface EtatVersion {
  Installee: string;
  Derniere: string | null;
  Nouvelle: boolean;
  ChangementMajeur: boolean;
  VerifieeLe: string | null;
  Coupee: boolean;
}

/** Marque de session : l'avis de nouvelle version n'apparaît qu'une fois par connexion. */
const AVIS_MONTRE = 'simplyasso-avis-version';

/** Ce qu'il faut faire pour installer la nouvelle version. */
export function ConsignesMiseAJour({ etat }: { etat: EtatVersion }) {
  if (etat.ChangementMajeur) {
    return (
      <Typography.Paragraph style={{ margin: 0 }}>
        Cette version change de série : elle demande un nouveau fichier{' '}
        <Typography.Text code>compose.yaml</Typography.Text>. Suivez sa note
        d’installation, ne mettez pas à jour comme d’habitude.
      </Typography.Paragraph>
    );
  }

  return (
    <ol style={{ margin: 0, paddingLeft: 20 }}>
      <li>
        Faites d’abord une sauvegarde (Paramètres, Sauvegardes, « Sauvegarder
        maintenant » ou « Télécharger »).
      </li>
      <li>
        Script de mise à jour préparé (voir le guide d’installation, « Mettre à
        jour ») : Synology, Planificateur de tâches, la tâche,{' '}
        <strong>Exécuter</strong>, puis Container Manager, Projet, Action,{' '}
        <strong>Arrêter</strong>, <strong>Nettoyer</strong> (données gardées),{' '}
        <strong>Créer</strong> ; PC Windows, double-clic sur{' '}
        <Typography.Text code>mettre-a-jour.bat</Typography.Text> ; Mac ou
        Linux, <Typography.Text code>sh mettre-a-jour.sh</Typography.Text> dans
        le dossier de l’installation. Sinon, à la main :
      </li>
      <li>
        NAS Synology : Container Manager, Projet, le projet de Simply Asso Web,
        Action, <strong>Arrêter</strong>, puis Action,{' '}
        <strong>Supprimer</strong>. Les données restent dans le dossier de
        l’installation.
      </li>
      <li>
        Projet, <strong>Créer</strong> : même nom, même dossier, en gardant le
        fichier docker-compose.yml qui s’y trouve. La nouvelle version est
        téléchargée et la base mise à jour au démarrage.
      </li>
      <li>
        Ordinateur ou serveur : dans le dossier,{' '}
        <Typography.Text code>docker compose pull</Typography.Text> puis{' '}
        <Typography.Text code>docker compose up -d</Typography.Text>.
      </li>
    </ol>
  );
}

/** Onglet Paramètres, Version : version installée ; administrateurs : recherche d'une nouvelle version. */
export function Version() {
  const administrateur = useAdministrateur();
  const { message } = App.useApp();
  const [etat, setEtat] = useState<EtatVersion>();
  const [recherche, setRecherche] = useState(false);
  const [erreur, setErreur] = useState<string>();
  const licence = useLicence();

  const lire = async (forcer: boolean) => {
    setErreur(undefined);

    try {
      setEtat(
        await appeler<EtatVersion>(
          'GET',
          administrateur
            ? `/version/nouvelle${forcer ? '?forcer=oui' : ''}`
            : '/version',
        ),
      );
    } catch (e) {
      setErreur(messageErreur(e));
    }
  };

  useEffect(() => {
    void lire(false);
    // Une lecture à l'ouverture de l'onglet
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!etat) {
    return erreur ? <Alert type="error" showIcon title={erreur} /> : null;
  }

  return (
    <Flex vertical gap={16} style={{ maxWidth: 720 }}>
      <Descriptions
        column={1}
        bordered
        size="small"
        items={[
          {
            key: 'installee',
            label: 'Version installée',
            children: (
              <Typography.Text strong>
                Simply Asso Web {etat.Installee}
              </Typography.Text>
            ),
          },
          ...(licence
            ? [
                {
                  key: 'licence',
                  label: 'Licence',
                  children: licence.Licence
                    ? `Accordée à ${licence.Licence.nom} (${libelleIdentifiant(licence.Licence)})`
                    : licence.Statut === 'essai'
                      ? `Version d'évaluation (encore ${licence.JoursRestants} jour${licence.JoursRestants > 1 ? 's' : ''})`
                      : "Période d'essai terminée : lecture seule",
                },
              ]
            : []),
          ...(administrateur
            ? [
                {
                  key: 'derniere',
                  label: 'Dernière version publiée',
                  children: etat.Coupee
                    ? 'Recherche coupée sur cette installation'
                    : (etat.Derniere ??
                      'Inconnue (pas de réponse du site de publication)'),
                },
                {
                  key: 'verifiee',
                  label: 'Recherchée le',
                  children: etat.VerifieeLe
                    ? new Date(etat.VerifieeLe).toLocaleString('fr-FR', {
                        dateStyle: 'long',
                        timeStyle: 'short',
                      })
                    : '—',
                },
              ]
            : []),
        ]}
      />
      {erreur && <Alert type="error" showIcon title={erreur} />}
      {administrateur && etat.Nouvelle && (
        <Alert
          type="info"
          showIcon
          title={`Nouvelle version disponible : ${etat.Derniere}`}
          description={<ConsignesMiseAJour etat={etat} />}
        />
      )}
      {administrateur && !etat.Nouvelle && etat.Derniere && (
        <Alert type="success" showIcon title="Simply Asso Web est à jour." />
      )}
      {administrateur && !etat.Coupee && (
        <div>
          <Button
            icon={ICONES.reessayer}
            loading={recherche}
            onClick={() => {
              setRecherche(true);
              void lire(true).finally(() => setRecherche(false));
            }}
          >
            Rechercher une nouvelle version
          </Button>
        </div>
      )}
      <Flex gap={8} wrap>
        <Button
          icon={ICONES.guide}
          href={adresseGuide(administrateur)}
          target="_blank"
          rel="noopener"
        >
          Guide d’utilisation
        </Button>
        <BoutonConditions />
        {administrateur && (
          <Button
            icon={ICONES.parametres}
            onClick={() => {
              appeler('PUT', '/assistant', { Etat: 'en-cours' })
                .then(() => window.dispatchEvent(new Event(OUVRIR_ASSISTANT)))
                .catch((e: unknown) => message.error(messageErreur(e)));
            }}
          >
            Relancer l’assistant
          </Button>
        )}
      </Flex>
      <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
        La recherche lit seulement la liste publique des versions sur le site de
        publication (GitHub), une fois par jour au plus : rien n’est envoyé.
      </Typography.Paragraph>
    </Flex>
  );
}

/** À la connexion d'un administrateur : avis si une nouvelle version est publiée (une fois par session du navigateur). */
export function useAvisVersion(administrateur: boolean, ouvrir: () => void) {
  const { notification } = App.useApp();

  useEffect(() => {
    if (!administrateur || sessionStorage.getItem(AVIS_MONTRE)) return;
    let actif = true;

    appeler<EtatVersion>('GET', '/version/nouvelle')
      .then((etat) => {
        if (!actif || !etat.Nouvelle) return;
        sessionStorage.setItem(AVIS_MONTRE, '1');
        notification.info({
          key: AVIS_MONTRE,
          title: `Nouvelle version de Simply Asso Web : ${etat.Derniere}`,
          description: (
            <Flex vertical gap={8}>
              <span>
                Version installée : {etat.Installee}. Pensez à l’installer
                (sauvegarde d’abord).
              </span>
              <div>
                <Button
                  size="small"
                  onClick={() => {
                    notification.destroy(AVIS_MONTRE);
                    ouvrir();
                  }}
                >
                  Voir comment faire
                </Button>
              </div>
            </Flex>
          ),
          duration: 0,
          placement: 'bottomRight',
        });
      })
      // Sans réponse : rien à signaler, l'onglet Version le dira
      .catch(() => undefined);

    return () => {
      actif = false;
    };
  }, [administrateur, notification, ouvrir]);
}
