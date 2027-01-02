import {
  Alert,
  App,
  Button,
  Card,
  Checkbox,
  Flex,
  Form,
  Table,
  Tag,
  Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { aujourdhui, ChampDate, dateFr } from '../dates';
import { ICONES } from '../icones';
import { useColonnesEcran, type ColonneEcran } from '../ChoixColonnes';
import { FenetreSaisie } from '../membre/FenetreSaisie';
import { EtatDeclaration } from './EtatDeclaration';
import { FicheMandatFenetre } from './FicheMandat';
import type { FicheMandat, Mandat } from './types';
import { periodeMandat } from './types';
import { trierPar } from '../tri';

/** Mandats du bureau ou du comité de direction (liste « comité » de 4D). */
export function ListeBureau() {
  const { message, modal } = App.useApp();
  const [version, setVersion] = useState(0);
  const [mandats, setMandats] = useState<Mandat[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string>();
  /** Fiche ouverte : identifiant, ou '' pour un mandat vide à créer. */
  const [ouverte, setOuverte] = useState<string>();
  const [recopie, setRecopie] = useState(false);

  useEffect(() => {
    const annulation = new AbortController();
    setChargement(true);
    appeler<Mandat[]>('GET', '/bureau', undefined, annulation.signal)
      .then((lignes) => {
        setMandats(lignes);
        setErreur(undefined);
        setChargement(false);
      })
      .catch((e: unknown) => {
        if (annulation.signal.aborted) return;
        setMandats([]);
        setErreur(messageErreur(e));
        setChargement(false);
      });
    return () => annulation.abort();
  }, [version]);

  const recharger = () => setVersion((v) => v + 1);
  // Le plus récent : celui que « Nouveau mandat » recopie
  const dernier = mandats.find((m) => m.DateDebut);
  const aDeclarer = mandats.find(
    (m) => m.EtatDeclaration === 'a-faire' || m.EtatDeclaration === 'en-retard',
  );

  const supprimer = (m: Mandat) =>
    modal.confirm({
      title: `Supprimer le mandat ${periodeMandat(m, dateFr)} ?`,
      content:
        m.NbPersonnes > 0
          ? `Les ${m.NbPersonnes} personne(s) de ce mandat en seront retirées. Cette suppression est sans retour possible.`
          : 'Cette suppression est sans retour possible.',
      okText: 'Supprimer',
      okButtonProps: { danger: true, icon: ICONES.supprimer },
      onOk: async () => {
        try {
          await appeler('DELETE', `/bureau/${m.PK_UUID}`);
          message.success('Mandat supprimé');
        } catch (e) {
          message.error(messageErreur(e));
        }

        recharger();
      },
    });

  /** Colonnes au choix ; la première colonne et les actions restent affichées. */
  const catalogue: ColonneEcran<Mandat>[] = [
    {
      cle: 'Declaration',
      titre: 'Déclaration',
      colonne: {
        sorter: trierPar<Mandat>((l) => l.EtatDeclaration),
        render: (_, m) => <EtatDeclaration mandat={m} />,
      },
    },
    {
      cle: 'AG',
      titre: 'AG',
      colonne: {
        sorter: trierPar<Mandat>((l) => l.DateAG),
        dataIndex: 'DateAG',
        width: 120,
        render: (d: string | null) => dateFr(d),
      },
    },
    {
      cle: 'Description',
      titre: 'Description',
      colonne: {
        sorter: trierPar<Mandat>((l) => l.Description),
        dataIndex: 'Description',
      },
    },
    {
      cle: 'Personnes',
      titre: 'Dirigeants',
      colonne: {
        sorter: trierPar<Mandat>((l) => l.NbPersonnes),
        dataIndex: 'NbPersonnes',
        align: 'right',
        width: 100,
      },
    },
  ];
  const ecran = useColonnesEcran('ecranBureau', catalogue);

  return (
    <Card>
      <Flex align="center" justify="space-between" gap={16} wrap>
        <Typography.Title level={1} style={{ fontSize: 24, margin: 0 }}>
          Bureau et comité de direction
        </Typography.Title>
        <Flex gap={8} wrap>
          {ecran.bouton}
          <Button icon={ICONES.ajouter} onClick={() => setOuverte('')}>
            Mandat vide
          </Button>
          <Button
            type="primary"
            icon={ICONES.dupliquer}
            disabled={!dernier}
            title={
              dernier
                ? 'Reprend la description et les personnes du mandat le plus récent'
                : 'Aucun mandat à recopier'
            }
            onClick={() => setRecopie(true)}
          >
            Nouveau mandat
          </Button>
        </Flex>
      </Flex>
      <Typography.Paragraph type="secondary" style={{ marginBlock: 16 }}>
        Un mandat va d'une élection à la suivante. « Nouveau mandat » reprend
        les personnes du plus récent : il reste à modifier ce qui a changé.
      </Typography.Paragraph>
      {aDeclarer && (
        <Alert
          type={aDeclarer.EtatDeclaration === 'en-retard' ? 'error' : 'warning'}
          showIcon
          style={{ marginBottom: 16 }}
          title={
            aDeclarer.EtatDeclaration === 'en-retard'
              ? `Le changement de dirigeants du mandat ${periodeMandat(aDeclarer, dateFr)} n'est pas déclaré : le délai de 3 mois est passé${aDeclarer.Echeance ? ` (${dateFr(aDeclarer.Echeance)})` : ''}.`
              : `Le changement de dirigeants du mandat ${periodeMandat(aDeclarer, dateFr)} est à déclarer${aDeclarer.Echeance ? ` avant le ${dateFr(aDeclarer.Echeance)}` : ''}.`
          }
          description="Une fois la déclaration faite, indiquez sa date dans la fiche du mandat, puis celle du récépissé. Le bouton « Liste des dirigeants » de la fiche prépare la liste à joindre."
          action={
            <Button size="small" onClick={() => setOuverte(aDeclarer.PK_UUID)}>
              Ouvrir le mandat
            </Button>
          }
        />
      )}
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginBottom: 16 }}
        />
      )}
      <Table<Mandat>
        rowKey="PK_UUID"
        size="middle"
        loading={chargement}
        dataSource={mandats}
        scroll={{ x: 'max-content' }}
        pagination={false}
        locale={{ emptyText: 'Aucun mandat enregistré' }}
        onRow={(m) => ({
          onDoubleClick: () => setOuverte(m.PK_UUID),
        })}
        columns={[
          {
            title: 'Période',
            sorter: trierPar<Mandat>((l) => l.DateDebut),
            render: (_, m) => (
              <Flex gap={8} wrap align="center">
                {periodeMandat(m, dateFr)}
                {m.EnCours && <Tag color="green">En cours</Tag>}
                {m.Chevauchements.length > 0 && (
                  <Tag
                    color="orange"
                    title="Ses dates chevauchent celles d'un autre mandat"
                  >
                    Chevauchement
                  </Tag>
                )}
              </Flex>
            ),
          },
          ...ecran.colonnes,
          {
            title: 'Actions',
            align: 'right',
            width: 230,
            render: (_, m) => (
              <>
                <Button
                  type="link"
                  size="small"
                  icon={ICONES.modifier}
                  onClick={() => setOuverte(m.PK_UUID)}
                >
                  Ouvrir
                </Button>
                <Button
                  type="link"
                  size="small"
                  danger
                  icon={ICONES.supprimer}
                  onClick={() => supprimer(m)}
                >
                  Supprimer
                </Button>
              </>
            ),
          },
        ]}
      />
      {recopie && dernier && (
        <FenetreSaisie<{ DateAG: string; ClorePrecedent: boolean }>
          titre="Nouveau mandat"
          valeurs={{
            // Le nouveau mandat commence le jour de l'AG qui l'élit (décision du 24/12/2026)
            DateAG: aujourdhui(),
            ClorePrecedent: !dernier.DateFin,
          }}
          action={{ texte: 'Créer le mandat', icone: ICONES.dupliquer }}
          enregistrer={async (saisie) => {
            const fiche = await appeler<FicheMandat>(
              'POST',
              '/bureau/nouveau',
              // Case absente quand le mandat précédent a déjà une fin
              {
                DateAG: saisie.DateAG,
                ClorePrecedent: !dernier.DateFin && !!saisie.ClorePrecedent,
              },
            );
            recharger();
            setOuverte(fiche.PK_UUID);
          }}
          surFermeture={() => setRecopie(false)}
        >
          <Typography.Paragraph>
            Recopie du mandat {periodeMandat(dernier, dateFr)} :{' '}
            {dernier.NbPersonnes} personne(s) reprise(s), description comprise.
          </Typography.Paragraph>
          <ChampDate
            name="DateAG"
            label="Date de l'AG qui élit le nouveau bureau"
            extra="Le nouveau mandat commence ce jour-là."
            futurPermis
            rules={[{ required: true, message: "Indiquez la date de l'AG" }]}
          />
          {!dernier.DateFin && (
            <Form.Item name="ClorePrecedent" valuePropName="checked">
              <Checkbox>
                Terminer le mandat précédent ce même jour (passation de pouvoir)
              </Checkbox>
            </Form.Item>
          )}
        </FenetreSaisie>
      )}
      {ouverte !== undefined && (
        <FicheMandatFenetre
          id={ouverte || undefined}
          surFermeture={() => setOuverte(undefined)}
          surChangement={recharger}
        />
      )}
      {ecran.fenetre}
    </Card>
  );
}
