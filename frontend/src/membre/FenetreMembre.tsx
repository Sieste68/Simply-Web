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
import { useOptions } from '../options';
import { useFicheVerrouillee } from '../verrou';
import type { FicheMembre } from '../types';
import { Coordonnees } from './Coordonnees';
import { Identite } from './Identite';
import { OngletActivites } from './OngletActivites';
import { OngletBureau } from './OngletBureau';
import { OngletDevis } from './OngletDevis';
import { OngletDocuments } from './OngletDocuments';
import { OngletFactures } from './OngletFactures';
import { OngletRib } from './OngletRib';
import { Photo } from './Photo';
import { Suivi } from './Suivi';

/** Fiche complète d'un membre ; sans `id`, création d'un nouveau membre. */
/** Libellé d'onglet suivi d'un nombre, s'il n'est pas nul : « Documents (3) ». */
function avecNombre(libelle: string, nombre: number) {
  return nombre > 0 ? `${libelle} (${nombre})` : libelle;
}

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
  // Changée à chaque rechargement : les onglets repartent de la fiche relue
  const [version, setVersion] = useState(0);
  // Fiche ouverte ailleurs : consultable, pas modifiable
  const verrou = useFicheVerrouillee('Membres', id, async () => {
    setMembre(await appeler<FicheMembre>('GET', `/membres/${id}`));
    modifie.current = false;
    setVersion((v) => v + 1);
  });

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
      {membre && verrou.bandeau}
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
              // Prospects toujours ; membres selon l'option, ou s'ils ont déjà des documents
              ...(membre.EstUnProspect ||
              options?.DocumentsMembres ||
              membre.NbDocuments > 0
                ? [
                    {
                      key: 'documents',
                      label: avecNombre('Documents', membre.NbDocuments),
                      icon: ICONES.documents,
                      children: (
                        <OngletDocuments
                          idMembre={membre.PK_UUID}
                          nbDocuments={membre.NbDocuments}
                          surChangement={recharger}
                        />
                      ),
                    },
                  ]
                : []),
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
                // Nombre de factures restant à payer, pas le total
                label: avecNombre('Factures', membre.NbFacturesAPayer),
                icon: ICONES.factures,
                children: (
                  <OngletFactures membre={membre} surChangement={recharger} />
                ),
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
