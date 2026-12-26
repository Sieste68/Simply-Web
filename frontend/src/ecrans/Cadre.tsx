import {
  Button,
  ConfigProvider,
  Dropdown,
  Flex,
  Grid,
  Layout,
  Menu,
  Spin,
  Typography,
} from 'antd';
import { Suspense, useCallback, useState } from 'react';
import { ICONES } from '../icones';
import { useInactivite } from '../inactivite';
import { useOptions } from '../options';
import { PostIt } from '../postit/PostIt';
import { useAvisVersion } from '../parametres/Version';
import { Assistant } from '../assistant/Assistant';
import { BandeauLicence } from '../licence/BandeauLicence';
import { useLicence } from '../licence/licence';
import { Connecte } from '../connecte';
import type { Utilisateur } from '../types';
import { differe } from '../differe';
import { adresseAide } from '../guide';

// Rubriques chargées à leur première ouverture : la page d'accueil se charge plus vite
const ListeActivites = differe(() =>
  import('../activites/ListeActivites').then((m) => m.ListeActivites),
);
const ListeBureau = differe(() =>
  import('../bureau/ListeBureau').then((m) => m.ListeBureau),
);
const ListeCaisse = differe(() =>
  import('../caisse/ListeCaisse').then((m) => m.ListeCaisse),
);
const ListeDons = differe(() =>
  import('../dons/ListeDons').then((m) => m.ListeDons),
);
const ListeDevis = differe(() =>
  import('../devis/ListeDevis').then((m) => m.ListeDevis),
);
const ListeFactures = differe(() =>
  import('../factures/ListeFactures').then((m) => m.ListeFactures),
);
const Parametres = differe(() =>
  import('../parametres/Parametres').then((m) => m.Parametres),
);
const ListeMembres = differe(() =>
  import('./ListeMembres').then((m) => m.ListeMembres),
);
const ListeUtilisateurs = differe(() =>
  import('./ListeUtilisateurs').then((m) => m.ListeUtilisateurs),
);

const MENU = [
  { key: 'membres', label: 'Membres', icon: ICONES.membres },
  { key: 'activites', label: 'Activités', icon: ICONES.activites },
  { key: 'devis', label: 'Devis', icon: ICONES.devis },
  { key: 'factures', label: 'Factures', icon: ICONES.factures },
  { key: 'caisse', label: 'Caisse', icon: ICONES.caisse },
  { key: 'dons', label: 'Dons', icon: ICONES.dons },
  { key: 'bureau', label: 'Bureau', icon: ICONES.bureau },
  { key: 'utilisateurs', label: 'Utilisateurs', icon: ICONES.utilisateurs },
  { key: 'parametres', label: 'Paramètres', icon: ICONES.parametres },
];

/** Cadre commun aux écrans, une fois connecté. */
export function Cadre({
  utilisateur,
  surModification,
  surSortie,
}: {
  utilisateur: Utilisateur;
  /** L'utilisateur connecté a modifié sa propre fiche. */
  surModification: (utilisateur: Utilisateur) => void;
  surSortie: (avis?: string) => void;
}) {
  // Sur téléphone, la place est gardée pour le menu
  const ecran = Grid.useBreakpoint();
  const large = ecran.md;
  const [rubrique, setRubrique] = useState('membres');
  // Onglet des paramètres à ouvrir ; `ouverture` remonte l'écran pour l'appliquer
  const [onglet, setOnglet] = useState<{ cle: string; ouverture: number }>();
  useAvisVersion(
    utilisateur.Administrateur,
    useCallback(() => {
      setOnglet({ cle: 'version', ouverture: Date.now() });
      setRubrique('parametres');
    }, []),
  );
  // Relu à chaque rubrique (et après l'assistant) : l'option a pu changer dans les paramètres
  const [relecture, setRelecture] = useState(0);
  const options = useOptions(`${rubrique}-${relecture}`);
  const relireOptions = useCallback(() => setRelecture((n) => n + 1), []);
  const licence = useLicence(rubrique);
  const ouvrirLicence = useCallback(() => {
    setOnglet({ cle: 'licence', ouverture: Date.now() });
    setRubrique('parametres');
  }, []);
  const menu = MENU.filter(
    ({ key }) =>
      (key !== 'devis' || options?.DevisActif) &&
      (key !== 'dons' || options?.DonActif) &&
      (key !== 'bureau' || options?.BureauActif),
  );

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
              Simply Asso Web
            </Typography.Text>
          )}
          {large ? (
            // Écran moyen : rubriques resserrées pour qu'elles tiennent toutes dès 1 200 px
            <ConfigProvider
              theme={{
                components: {
                  Menu: { itemPaddingInline: ecran.xxl ? 20 : 8 },
                },
              }}
            >
              <Menu
                mode="horizontal"
                items={menu}
                selectedKeys={[rubrique]}
                onClick={({ key }) => setRubrique(key)}
                style={{ flex: 1, minWidth: 0, borderBottom: 'none' }}
              />
            </ConfigProvider>
          ) : (
            <Dropdown
              trigger={['click']}
              menu={{
                items: menu,
                selectedKeys: [rubrique],
                onClick: ({ key }) => setRubrique(key),
              }}
            >
              <Button type="text" size="large" icon={ICONES.menu}>
                Menu
              </Button>
            </Dropdown>
          )}
          <Flex align="center" gap={8} style={{ minWidth: 0 }}>
            {options?.PostItActifs && (
              <PostIt auDemarrage={options.PostItAuDemarrage} />
            )}
            {/* Sur un écran moyen, la place va au menu : le nom reste dans l'infobulle */}
            {ecran.xxl && (
              <Typography.Text type="secondary" ellipsis>
                {utilisateur.Prenom} {utilisateur.Nom}
              </Typography.Text>
            )}
            {/* Aide : page du guide d'utilisation de la rubrique affichée */}
            <Button
              type="text"
              icon={ICONES.aide}
              href={adresseAide(rubrique, utilisateur.Administrateur)}
              target="_blank"
              rel="noopener"
              aria-label="Aide sur cette rubrique"
              title="Aide sur cette rubrique (guide d’utilisation)"
            />
            <Button
              type="text"
              icon={ICONES.deconnexion}
              aria-label="Se déconnecter"
              title={`Se déconnecter (${utilisateur.Prenom} ${utilisateur.Nom})`}
              onClick={() => surSortie()}
            >
              {/* Écran moyen : l'icône seule, la place va aux rubriques */}
              {ecran.xxl && 'Se déconnecter'}
            </Button>
          </Flex>
        </Flex>
      </Layout.Header>
      <Layout.Content style={{ padding: 24 }}>
        <BandeauLicence etat={licence} ouvrir={ouvrirLicence} />
        <Connecte.Provider value={utilisateur}>
          <Assistant utilisateur={utilisateur} surFermeture={relireOptions} />
          <Suspense
            fallback={
              <Flex justify="center" style={{ padding: 48 }}>
                <Spin />
              </Flex>
            }
          >
            {rubrique === 'membres' && <ListeMembres />}
            {rubrique === 'activites' && <ListeActivites />}
            {rubrique === 'devis' && <ListeDevis />}
            {rubrique === 'factures' && <ListeFactures />}
            {rubrique === 'caisse' && <ListeCaisse />}
            {rubrique === 'dons' && <ListeDons />}
            {rubrique === 'bureau' && <ListeBureau />}
            {rubrique === 'utilisateurs' && (
              <ListeUtilisateurs
                connecte={utilisateur}
                surModification={surModification}
              />
            )}
            {rubrique === 'parametres' && (
              <Parametres
                key={onglet?.ouverture}
                utilisateur={utilisateur}
                onglet={onglet?.cle}
              />
            )}
          </Suspense>
        </Connecte.Provider>
      </Layout.Content>
    </Layout>
  );
}
