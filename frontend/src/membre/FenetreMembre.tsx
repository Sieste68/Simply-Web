import {
  Alert,
  App,
  Button,
  ConfigProvider,
  Drawer,
  Flex,
  Spin,
  Tabs,
  Tag,
} from 'antd';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ICONES } from '../icones';
import { appeler, messageErreur } from '../api';
import { useAdministrateur } from '../connecte';
import { useOptions } from '../options';
import { useVerrou, type Detenteur } from '../verrou';
import type { FicheMembre } from '../types';
import { Coordonnees } from './Coordonnees';
import { Identite } from './Identite';
import { OngletActivites } from './OngletActivites';
import { OngletBureau } from './OngletBureau';
import { OngletDevis } from './OngletDevis';
import { OngletFactures } from './OngletFactures';
import { OngletRib } from './OngletRib';
import { Photo } from './Photo';
import { Suivi } from './Suivi';

/** Fiche complète d'un membre ; sans `id`, création d'un nouveau membre. */
export function FenetreMembre({
  id,
  prospect,
  surFermeture,
  surChangement,
  surCreation,
}: {
  id?: string;
  /** Nouvelle fiche : type prospect proposé d'office. */
  prospect?: boolean;
  surFermeture: () => void;
  surChangement: () => void;
  surCreation: (membre: FicheMembre) => void;
}) {
  const { message, modal } = App.useApp();
  const [membre, setMembre] = useState<FicheMembre>();
  const [erreur, setErreur] = useState<string>();
  // Nouvelle fiche : le titre suit le type choisi
  const [nouveauProspect, setNouveauProspect] = useState(prospect ?? false);
  const modifie = useRef(false);
  const options = useOptions();
  const devisActif = options?.DevisActif;
  const noterModification = useCallback((valeur: boolean) => {
    modifie.current = valeur;
  }, []);
  // Fiche ouverte ailleurs : consultable, pas modifiable
  const verrou = useVerrou('Membres', id);
  const administrateur = useAdministrateur();
  // Changée à chaque rechargement : les onglets repartent de la fiche relue
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!id) return;
    const annulation = new AbortController();
    appeler<FicheMembre>('GET', `/membres/${id}`, undefined, annulation.signal)
      .then(setMembre)
      .catch((e: unknown) => {
        if (!annulation.signal.aborted) setErreur(messageErreur(e));
      });
    return () => annulation.abort();
  }, [id]);

  /** Relit la fiche après un changement hors du formulaire principal. */
  const recharger = async () => {
    surChangement();
    setMembre(await appeler<FicheMembre>('GET', `/membres/${id}`));
  };

  /** Relit la fiche et tente de reprendre le verrou (bouton « Recharger » du bandeau). */
  const rechargerFiche = async () => {
    try {
      const libre = await verrou.reprendre();
      setMembre(await appeler<FicheMembre>('GET', `/membres/${id}`));
      modifie.current = false;
      setVersion((v) => v + 1);
      if (libre) message.success('Fiche rechargée : vous pouvez la modifier');
    } catch (e) {
      setErreur(messageErreur(e));
    }
  };

  const forcer = () =>
    modal.confirm({
      title: 'Libérer cette fiche ?',
      content: `${verrou.par?.Nom || verrou.par?.Initiales} ne pourra plus enregistrer ce qu'il ou elle était en train de saisir.`,
      okText: 'Libérer et modifier',
      onOk: async () => {
        try {
          await verrou.forcer();
          await rechargerFiche();
        } catch (e) {
          modal.error({
            title: 'Fiche non libérée',
            content: messageErreur(e),
          });
        }
      },
    });

  const fermer = () => {
    if (!modifie.current) {
      surFermeture();
      return;
    }

    modal.confirm({
      title: 'Abandonner les modifications ?',
      content: 'Ce que vous avez saisi ne sera pas enregistré.',
      okText: 'Abandonner',
      cancelText: 'Continuer la saisie',
      onOk: surFermeture,
    });
  };

  const supprimer = () => {
    if (!membre) return;
    modal.confirm({
      title: `Supprimer ${membre.NomComplet} ?`,
      content:
        'Ses informations, contacts, RIB, interactions, documents, participations et brouillons de devis et de facture seront effacés définitivement. ' +
        'Ses factures et devis émis seront conservés avec leur PDF.',
      okText: 'Supprimer définitivement',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await appeler('DELETE', `/membres/${membre.PK_UUID}`);
          message.success(`${membre.NomComplet} : fiche supprimée`);
          surChangement();
          surFermeture();
        } catch (e) {
          modal.error({
            title: 'La fiche n’a pas été supprimée',
            content: messageErreur(e),
          });
        }
      },
    });
  };

  const identite = (
    <Identite
      membre={membre}
      prospect={prospect}
      surType={setNouveauProspect}
      surModification={noterModification}
      surEnregistrement={(enregistre) => {
        message.success(
          `${enregistre.NomComplet} : fiche ${membre ? 'enregistrée' : 'créée'}`,
        );

        if (membre) {
          setMembre(enregistre);
          surChangement();
        } else {
          surCreation(enregistre);
        }
      }}
    />
  );

  return (
    <Drawer
      open
      size={880}
      title={
        id
          ? (membre?.NomComplet ?? 'Membre')
          : nouveauProspect
            ? 'Nouveau prospect'
            : 'Nouveau membre'
      }
      onClose={fermer}
      extra={
        membre &&
        verrou.libre && (
          <Button
            icon={ICONES.supprimer}
            danger
            type="text"
            onClick={supprimer}
          >
            Supprimer
          </Button>
        )
      }
    >
      {erreur && <Alert type="error" showIcon title={erreur} />}
      {!id && identite}
      {id && !membre && !erreur && <Spin />}
      {membre && !verrou.libre && (
        <BandeauVerrou
          par={verrou.par}
          administrateur={administrateur}
          surRecharger={() => void rechargerFiche()}
          surForcer={forcer}
        />
      )}
      {membre && (
        <ConfigProvider componentDisabled={!verrou.libre}>
          <Flex align="center" gap={16} style={{ marginBottom: 8 }}>
            <Photo membre={membre} surChangement={recharger} />
            <div>
              {membre.EstUnProspect && <Tag color="blue">Prospect</Tag>}
              <Tag color={membre.Actif ? 'green' : 'orange'}>
                {membre.Actif ? 'Actif' : 'Inactif'}
              </Tag>
              {membre.NbFamille > 1 && (
                <Tag>Famille : {membre.NbFamille} personnes</Tag>
              )}
            </div>
          </Flex>
          <Tabs
            key={version}
            // Onglets Activités, Devis et Factures relus à chaque ouverture (inscriptions faites ailleurs)
            destroyOnHidden
            items={[
              {
                key: 'identite',
                label: 'Fiche',
                icon: ICONES.fiche,
                children: identite,
              },
              {
                key: 'coordonnees',
                label: 'Coordonnées',
                icon: ICONES.adresse,
                children: (
                  <Coordonnees membre={membre} surChangement={recharger} />
                ),
              },
              // Activités : membres seulement (pas de prospect)
              ...(membre.EstUnProspect
                ? []
                : [
                    {
                      key: 'activites',
                      label: 'Activités',
                      icon: ICONES.activites,
                      children: <OngletActivites idMembre={membre.PK_UUID} />,
                    },
                  ]),
              ...(devisActif
                ? [
                    {
                      key: 'devis',
                      label: 'Devis',
                      icon: ICONES.devis,
                      children: <OngletDevis membre={membre} />,
                    },
                  ]
                : []),
              {
                key: 'factures',
                label: 'Factures',
                icon: ICONES.factures,
                children: <OngletFactures membre={membre} />,
              },
              ...(options?.BureauActif
                ? [
                    {
                      key: 'bureau',
                      label: 'Bureau',
                      icon: ICONES.bureau,
                      children: <OngletBureau idMembre={membre.PK_UUID} />,
                    },
                  ]
                : []),
              {
                key: 'suivi',
                label: 'Suivi contact',
                icon: ICONES.suivi,
                children: <Suivi idMembre={membre.PK_UUID} />,
              },
              {
                key: 'rib',
                label: 'RIB',
                icon: ICONES.rib,
                children: (
                  <OngletRib membre={membre} surChangement={recharger} />
                ),
              },
            ]}
          />
        </ConfigProvider>
      )}
    </Drawer>
  );
}

/** Fiche tenue par un autre onglet : qui, depuis quand, et que faire. */
function BandeauVerrou({
  par,
  administrateur,
  surRecharger,
  surForcer,
}: {
  par: Detenteur | null;
  administrateur: boolean;
  surRecharger: () => void;
  surForcer: () => void;
}) {
  const depuis = par
    ? new Date(par.Depuis).toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';
  return (
    <Alert
      type="warning"
      showIcon
      style={{ marginBottom: 16 }}
      title={
        par
          ? `Fiche en cours de modification par ${par.Nom || par.Initiales} depuis ${depuis}`
          : 'Fiche en cours de modification ailleurs'
      }
      description="Vous pouvez la consulter, pas la modifier. Rechargez-la quand elle sera libre : vous verrez la dernière version enregistrée."
      action={
        <Flex vertical gap={8}>
          <Button size="small" type="primary" onClick={surRecharger}>
            Recharger
          </Button>
          {administrateur && (
            <Button size="small" danger onClick={surForcer}>
              Forcer
            </Button>
          )}
        </Flex>
      }
    />
  );
}
