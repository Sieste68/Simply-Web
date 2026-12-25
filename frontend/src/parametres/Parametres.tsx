import { Card, Grid, Tabs, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { appeler } from '../api';
import { ICONES } from '../icones';
import type { Utilisateur } from '../types';
import { Association } from './Association';
import { ClotureExercices } from './Cloture';
import { Controles } from './Controles';
import { Facturation } from './Facturation';
import { ZoneAdministrateur } from './Formulaire';
import { Images } from './Images';
import { LettresTypes } from './LettresTypes';
import { Licence } from './Licence';
import { Messagerie } from './Messagerie';
import { Options } from './Options';
import { Plateforme } from './Plateforme';
import { RecusFiscaux } from './RecusFiscaux';
import { Reprise4D } from './Reprise4D';
import { Sauvegardes } from './Sauvegardes';
import { Securite } from './Securite';
import { Version } from './Version';

export function Parametres({
  utilisateur,
  onglet,
}: {
  utilisateur: Utilisateur;
  /** Onglet ouvert d'abord (par exemple « version », depuis l'avis de nouvelle version). */
  onglet?: string;
}) {
  const large = Grid.useBreakpoint().md;
  // Onglet Reprise 4D : seulement sur une base neuve (masqué aussi tant que la réponse n'est pas venue).
  const [reprisePossible, setReprisePossible] = useState(false);
  useEffect(() => {
    appeler<{ Possible: boolean }>('GET', '/reprise/possible')
      .then(({ Possible }) => setReprisePossible(Possible))
      .catch(() => setReprisePossible(false));
  }, []);

  return (
    <Card>
      <Typography.Title level={1} style={{ fontSize: 24, marginTop: 0 }}>
        Paramètres
      </Typography.Title>
      <Tabs
        tabPlacement={large ? 'start' : 'top'}
        defaultActiveKey={onglet}
        items={[
          {
            key: 'association',
            label: 'Association',
            icon: ICONES.association,
            children: <Association />,
          },
          {
            key: 'facturation',
            label: 'Facturation',
            icon: ICONES.facturation,
            children: <Facturation />,
          },
          {
            key: 'images',
            label: 'Logo et RIB',
            icon: ICONES.images,
            children: (
              <ZoneAdministrateur>
                <Images />
              </ZoneAdministrateur>
            ),
          },
          {
            key: 'textes',
            label: 'Lettres types',
            icon: ICONES.textes,
            children: <LettresTypes />,
          },
          {
            key: 'messagerie',
            label: 'Messagerie',
            icon: ICONES.messagerie,
            children: <Messagerie email={utilisateur.Email} />,
          },
          {
            key: 'plateforme',
            label: 'Plateforme agréée',
            icon: ICONES.envoyer,
            children: <Plateforme />,
          },
          {
            key: 'recus',
            label: 'Reçus fiscaux',
            icon: ICONES.organisme,
            children: <RecusFiscaux />,
          },
          {
            key: 'options',
            label: 'Options',
            icon: ICONES.options,
            children: <Options />,
          },
          {
            key: 'securite',
            label: 'Sécurité',
            icon: ICONES.securite,
            children: <Securite />,
          },
          {
            key: 'controle',
            label: 'Contrôle des sceaux',
            icon: ICONES.controle,
            children: <Controles />,
          },
          {
            key: 'cloture',
            label: 'Clôture',
            icon: ICONES.securite,
            children: <ClotureExercices />,
          },
          {
            key: 'sauvegardes',
            label: 'Sauvegardes',
            icon: ICONES.sauvegardes,
            children: (
              <ZoneAdministrateur>
                <Sauvegardes />
              </ZoneAdministrateur>
            ),
          },
          reprisePossible && {
            key: 'reprise',
            label: 'Reprise 4D',
            icon: ICONES.importer,
            children: (
              <ZoneAdministrateur>
                <Reprise4D />
              </ZoneAdministrateur>
            ),
          },
          {
            key: 'licence',
            label: 'Licence',
            icon: ICONES.licence,
            children: <Licence />,
          },
          {
            key: 'version',
            label: 'Version',
            icon: ICONES.version,
            children: <Version />,
          },
        ].filter((onglet) => !!onglet)}
      />
    </Card>
  );
}
