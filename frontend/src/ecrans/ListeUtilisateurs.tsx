import {
  Alert,
  App,
  Button,
  Card,
  Flex,
  Form,
  Input,
  Modal,
  Popconfirm,
  Switch,
  Table,
  Tag,
  Typography,
} from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { ICONES } from '../icones';
import { useColonnesEcran, type ColonneEcran } from '../ChoixColonnes';
import { appeler, messageErreur } from '../api';
import { FenetreSaisie } from '../membre/FenetreSaisie';
import type { Utilisateur } from '../types';
import { ChampsMotDePasse } from './ChampsMotDePasse';
import { ChampsIdentite, ChampsUtilisateur } from './ChampsUtilisateur';
import type { SaisieUtilisateur } from './ChampsUtilisateur';
import { trierPar } from '../tri';

/** Personnes qui peuvent se connecter ; sans lien avec les membres, comme dans 4D. */
export function ListeUtilisateurs({
  connecte,
  surModification,
}: {
  connecte: Utilisateur;
  surModification: (utilisateur: Utilisateur) => void;
}) {
  const { message } = App.useApp();
  const administrateur = connecte.Administrateur;
  /** Sa propre fiche, ou toutes pour un administrateur. */
  const gerable = (u: Utilisateur) =>
    administrateur || u.PK_UUID === connecte.PK_UUID;
  const [modifie, setModifie] = useState<Utilisateur>();
  const [motDePasse, setMotDePasse] = useState<Utilisateur>();
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string>();
  const [creation, setCreation] = useState(false);

  const charger = useCallback(async () => {
    setChargement(true);

    try {
      setUtilisateurs(await appeler<Utilisateur[]>('GET', '/utilisateurs'));
      setErreur(undefined);
    } catch (e) {
      setErreur(messageErreur(e));
    }

    setChargement(false);
  }, []);

  useEffect(() => void charger(), [charger]);

  const supprimer = async ({ PK_UUID, Prenom, Nom }: Utilisateur) => {
    try {
      await appeler('DELETE', `/utilisateurs/${PK_UUID}`);
      message.success(`${Prenom} ${Nom} : utilisateur supprimé`);
    } catch (e) {
      message.error(messageErreur(e));
    }

    await charger();
  };

  /** Colonnes au choix ; la première colonne et les actions restent affichées. */
  const catalogue: ColonneEcran<Utilisateur>[] = [
    {
      cle: 'Nom',
      titre: 'Nom',
      colonne: {
        sorter: trierPar<Utilisateur>((l) => l.Nom),
        dataIndex: 'Nom',
      },
    },
    {
      cle: 'Prenom',
      titre: 'Prénom',
      colonne: {
        sorter: trierPar<Utilisateur>((l) => l.Prenom),
        dataIndex: 'Prenom',
      },
    },
    {
      cle: 'Email',
      titre: 'Adresse e-mail',
      colonne: {
        sorter: trierPar<Utilisateur>((l) => l.Email),
        dataIndex: 'Email',
      },
    },
    {
      cle: 'Role',
      titre: 'Rôle',
      colonne: {
        sorter: trierPar<Utilisateur>((l) =>
          l.Administrateur
            ? 'Administrateur'
            : l.Corrections
              ? 'Corrections'
              : '',
        ),
        width: 150,
        render: (_, u) => (
          <>
            {u.Administrateur && <Tag color="blue">Administrateur</Tag>}
            {u.Corrections && !u.Administrateur && (
              <Tag>Corrections caisse</Tag>
            )}
          </>
        ),
      },
    },
  ];
  const ecran = useColonnesEcran('ecranUtilisateurs', catalogue);

  return (
    <Card>
      <Flex align="center" justify="space-between" gap={16} wrap>
        <Typography.Title level={1} style={{ fontSize: 24, margin: 0 }}>
          Utilisateurs
        </Typography.Title>
        <Flex gap={8} wrap>
          {ecran.bouton}
          {administrateur && (
            <Button
              type="primary"
              icon={ICONES.ajouter}
              onClick={() => setCreation(true)}
            >
              Nouvel utilisateur
            </Button>
          )}
        </Flex>
      </Flex>
      <Typography.Paragraph type="secondary" style={{ marginBlock: 16 }}>
        Personnes qui peuvent se connecter à l'application. Un utilisateur n'est
        pas automatiquement un membre de l'association. Les administrateurs
        gèrent les utilisateurs et les réglages sensibles (association,
        messagerie, sauvegardes, reçus fiscaux, clé des sceaux) ; les autres
        consultent les réglages et ne modifient que leur propre fiche.
      </Typography.Paragraph>
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginBottom: 16 }}
        />
      )}
      <Table<Utilisateur>
        rowKey="PK_UUID"
        size="middle"
        loading={chargement}
        dataSource={utilisateurs}
        scroll={{ x: 1000 }}
        pagination={false}
        columns={[
          {
            title: 'Initiales',
            dataIndex: 'Initiales',
            width: 120,
            sorter: trierPar<Utilisateur>((l) => l.Initiales),
          },
          ...ecran.colonnes,
          {
            title: 'Actions',
            align: 'right',
            width: 370,
            render: (_, u) => (
              <>
                {gerable(u) && (
                  <>
                    <Button
                      type="link"
                      size="small"
                      icon={ICONES.modifier}
                      onClick={() => setModifie(u)}
                    >
                      Modifier
                    </Button>
                    <Button
                      type="link"
                      size="small"
                      icon={ICONES.motDePasse}
                      onClick={() => setMotDePasse(u)}
                    >
                      Mot de passe
                    </Button>
                  </>
                )}
                {administrateur && (
                  <Popconfirm
                    title={`Supprimer ${u.Prenom} ${u.Nom} ?`}
                    description="Cette personne ne pourra plus se connecter."
                    okText="Supprimer"
                    onConfirm={() => supprimer(u)}
                  >
                    <Button
                      type="link"
                      size="small"
                      danger
                      icon={ICONES.supprimer}
                      disabled={u.PK_UUID === connecte.PK_UUID}
                      title={
                        u.PK_UUID === connecte.PK_UUID
                          ? 'Vous ne pouvez pas supprimer votre propre compte'
                          : undefined
                      }
                    >
                      Supprimer
                    </Button>
                  </Popconfirm>
                )}
              </>
            ),
          },
        ]}
      />
      <NouvelUtilisateur
        ouvert={creation}
        surFermeture={() => setCreation(false)}
        surCreation={() => {
          setCreation(false);
          void charger();
        }}
      />
      {modifie && (
        <FenetreSaisie<
          Pick<
            Utilisateur,
            'Nom' | 'Prenom' | 'Email' | 'Administrateur' | 'Corrections'
          >
        >
          titre="Modifier l'utilisateur"
          valeurs={{
            Nom: modifie.Nom,
            Prenom: modifie.Prenom,
            Email: modifie.Email,
            Administrateur: modifie.Administrateur,
            Corrections: modifie.Corrections,
          }}
          enregistrer={async (saisie) => {
            const nouveau = await appeler<Utilisateur>(
              'PATCH',
              `/utilisateurs/${modifie.PK_UUID}`,
              saisie,
            );
            if (nouveau.PK_UUID === connecte.PK_UUID) surModification(nouveau);
            void charger();
          }}
          surFermeture={() => setModifie(undefined)}
        >
          <Form.Item
            label="Initiales"
            extra="Elles servent à se connecter et ne peuvent pas être modifiées."
          >
            <Input disabled value={modifie.Initiales} aria-label="Initiales" />
          </Form.Item>
          <ChampsIdentite />
          {administrateur && (
            <>
              <ChampAdministrateur />
              <ChampCorrections />
            </>
          )}
        </FenetreSaisie>
      )}
      {motDePasse && (
        <FenetreSaisie<Pick<SaisieUtilisateur, 'MotDePasse' | 'Confirmation'>>
          titre={`Mot de passe de ${motDePasse.Prenom} ${motDePasse.Nom}`}
          valeurs={{}}
          enregistrer={async (saisie) => {
            await appeler(
              'PATCH',
              `/utilisateurs/${motDePasse.PK_UUID}/mot-de-passe`,
              saisie,
            );
            message.success('Mot de passe changé');
          }}
          surFermeture={() => setMotDePasse(undefined)}
        >
          <Alert
            type="info"
            showIcon
            title={
              motDePasse.PK_UUID === connecte.PK_UUID
                ? 'Vos connexions sur les autres postes seront fermées.'
                : 'Cette personne sera déconnectée de tous ses postes.'
            }
            style={{ marginBottom: 16 }}
          />
          {motDePasse.PK_UUID === connecte.PK_UUID ? (
            // Son propre mot de passe : le gestionnaire peut l'enregistrer
            <div data-gestionnaire-autorise>
              <ChampsMotDePasse />
            </div>
          ) : (
            <ChampsMotDePasse />
          )}
        </FenetreSaisie>
      )}
      {ecran.fenetre}
    </Card>
  );
}

function NouvelUtilisateur({
  ouvert,
  surFermeture,
  surCreation,
}: {
  ouvert: boolean;
  surFermeture: () => void;
  surCreation: () => void;
}) {
  const { message } = App.useApp();
  const [form] = Form.useForm<SaisieUtilisateur>();
  const [erreur, setErreur] = useState<string>();
  const [envoi, setEnvoi] = useState(false);

  const creer = async (saisie: SaisieUtilisateur) => {
    setEnvoi(true);
    setErreur(undefined);

    try {
      const { Prenom, Nom } = await appeler<Utilisateur>(
        'POST',
        '/utilisateurs',
        saisie,
      );
      message.success(`${Prenom} ${Nom} : utilisateur créé`);
      surCreation();
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Modal
      title="Nouvel utilisateur"
      open={ouvert}
      okText="Créer l'utilisateur"
      confirmLoading={envoi}
      onOk={() => form.submit()}
      onCancel={surFermeture}
      afterClose={() => setErreur(undefined)}
      mask={{ closable: false }}
      destroyOnHidden
    >
      <Form<SaisieUtilisateur>
        form={form}
        layout="vertical"
        requiredMark={false}
        preserve={false}
        onFinish={creer}
      >
        <ChampsUtilisateur />
        <ChampAdministrateur />
        <ChampCorrections />
        {/* Permet de valider avec la touche Entrée */}
        <button type="submit" hidden />
        {erreur && <Alert type="error" showIcon title={erreur} />}
      </Form>
    </Modal>
  );
}

/** Droit de corriger la caisse, visible des seuls administrateurs ; utile si l'option le réserve. */
function ChampCorrections() {
  return (
    <Form.Item
      name="Corrections"
      label="Corrections de la caisse"
      valuePropName="checked"
      extra="Modifier, retirer ou inverser un mouvement de caisse, quand l'option « Réserver les corrections de la caisse » est activée (Paramètres, Contrôle des sceaux). Les administrateurs ont toujours ce droit."
    >
      <Switch />
    </Form.Item>
  );
}

/** Rôle, visible des seuls administrateurs ; il reste toujours au moins un administrateur. */
function ChampAdministrateur() {
  return (
    <Form.Item
      name="Administrateur"
      label="Administrateur"
      valuePropName="checked"
      extra="Gère les utilisateurs et les réglages sensibles. Il reste toujours au moins un administrateur."
    >
      <Switch />
    </Form.Item>
  );
}
