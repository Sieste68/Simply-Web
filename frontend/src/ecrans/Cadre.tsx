import { Button, Flex, Grid, Layout, Menu, Typography } from 'antd';
import { useCallback, useState } from 'react';
import { ICONES } from '../icones';
import { useInactivite } from '../inactivite';
import { Parametres } from '../parametres/Parametres';
import type { Utilisateur } from '../types';
import { ListeMembres } from './ListeMembres';
import { ListeUtilisateurs } from './ListeUtilisateurs';

const MENU = [
  { key: 'membres', label: 'Membres', icon: ICONES.membres },
  { key: 'utilisateurs', label: 'Utilisateurs', icon: ICONES.utilisateurs },
  { key: 'parametres', label: 'Paramètres', icon: ICONES.parametres },
];

/** Cadre commun aux écrans, une fois connecté. */
export function Cadre({
  utilisateur,
  surSortie,
}: {
  utilisateur: Utilisateur;
  surSortie: (avis?: string) => void;
}) {
  // Sur téléphone, la place est gardée pour le menu
  const large = Grid.useBreakpoint().md;
  const [rubrique, setRubrique] = useState('membres');

  useInactivite(
    useCallback(
      () =>
        surSortie('Vous avez été déconnecté après une période d’inactivité.'),
      [surSortie],
    ),
  );

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Header
        style={{
          background: '#fff',
          borderBottom: '1px solid #f0f0f0',
          paddingInline: large ? 24 : 4,
        }}
      >
        <Flex
          align="center"
          justify="space-between"
          gap={large ? 16 : 0}
          style={{ height: '100%' }}
        >
          {large && (
            <Typography.Text
              strong
              style={{ fontSize: 18, whiteSpace: 'nowrap' }}
            >
              Simply Web
            </Typography.Text>
          )}
          <Menu
            mode="horizontal"
            items={
              large ? MENU : MENU.map(({ key, label }) => ({ key, label }))
            }
            selectedKeys={[rubrique]}
            onClick={({ key }) => setRubrique(key)}
            style={{ flex: 1, minWidth: 0, borderBottom: 'none' }}
          />
          <Flex align="center" gap={8} style={{ minWidth: 0 }}>
            {large && (
              <Typography.Text type="secondary" ellipsis>
                {utilisateur.Prenom} {utilisateur.Nom}
              </Typography.Text>
            )}
            <Button
              type="text"
              icon={ICONES.deconnexion}
              aria-label="Se déconnecter"
              title="Se déconnecter"
              onClick={() => surSortie()}
            >
              {large && 'Se déconnecter'}
            </Button>
          </Flex>
        </Flex>
      </Layout.Header>
      <Layout.Content style={{ padding: 24 }}>
        {rubrique === 'membres' && <ListeMembres />}
        {rubrique === 'utilisateurs' && <ListeUtilisateurs />}
        {rubrique === 'parametres' && <Parametres utilisateur={utilisateur} />}
      </Layout.Content>
    </Layout>
  );
}
