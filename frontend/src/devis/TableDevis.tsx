import { App, Button, Table, Typography } from 'antd';
import type { ColumnType } from 'antd/es/table';
import type { ColonneEcran } from '../ChoixColonnes';
import { appeler, messageErreur } from '../api';
import { dateFr } from '../dates';
import { BoutonEnvoi } from '../factures/Envoi';
import { ICONES } from '../icones';
import { formaterEuros } from '../montants';
import type { DevisListe } from '../types';
import { cheminPdf, STATUT_EMIS, StatutDevis, useReponse } from './devis';
import { trierPar } from '../tri';

/** Colonnes au choix de l'écran Devis ; le numéro et les actions restent affichés. */
export const COLONNES_ECRAN_DEVIS: ColonneEcran<DevisListe>[] = [
  { cle: 'Client', titre: 'Client' },
  { cle: 'Date', titre: 'Date' },
  { cle: 'Validite', titre: "Valable jusqu'au" },
  { cle: 'Etat', titre: 'État' },
  { cle: 'TTC', titre: 'TTC' },
];

/** Liste de devis : écran Devis et fiche du membre. */
export function TableDevis({
  devis,
  chargement,
  sansClient = false,
  vide,
  cles,
  surOuverture,
  surChangement,
}: {
  devis: DevisListe[];
  chargement: boolean;
  sansClient?: boolean;
  vide: string;
  /** Colonnes choisies (`COLONNES_ECRAN_DEVIS`), dans leur ordre ; à défaut, toutes. */
  cles?: string[];
  surOuverture: (id: string) => void;
  surChangement: () => void;
}) {
  const { message, modal } = App.useApp();
  const { accepter, refuser, fenetre } = useReponse(surChangement);

  const supprimer = (d: DevisListe) =>
    modal.confirm({
      title: 'Supprimer ce brouillon ?',
      content: `${d.NomClient}, ${formaterEuros(d.TTC)} TTC. Cette suppression est sans retour possible.`,
      okText: 'Supprimer',
      okButtonProps: { danger: true, icon: ICONES.supprimer },
      onOk: async () => {
        try {
          await appeler('DELETE', `/devis/${d.PK_UUID}`);
          message.success('Brouillon supprimé');
        } catch (e) {
          message.error(messageErreur(e));
        }

        surChangement();
      },
    });

  /** Colonnes au choix, par clé. */
  const choix: Record<string, ColumnType<DevisListe>> = {
    Client: {
      sorter: trierPar<DevisListe>((l) => l.NomClient),
      title: 'Client',
      render: (_, d) =>
        d.NomClient || (
          <Typography.Text type="secondary">Client supprimé</Typography.Text>
        ),
    },
    Date: {
      sorter: trierPar<DevisListe>((l) => l.DateEmission),
      title: 'Date',
      width: 110,
      render: (_, d) => dateFr(d.DateEmission),
    },
    Validite: {
      sorter: trierPar<DevisListe>((l) => l.ValidTo),
      title: "Valable jusqu'au",
      width: 110,
      render: (_, d) => dateFr(d.ValidTo),
    },
    Etat: {
      sorter: trierPar<DevisListe>((l) => l.Statut),
      title: 'État',
      width: 100,
      render: (_, d) => <StatutDevis devis={d} />,
    },
    TTC: {
      sorter: trierPar<DevisListe>((l) => l.TTC),
      title: 'TTC',
      align: 'right',
      width: 105,
      render: (_, d) => formaterEuros(d.TTC),
    },
  };
  const ordre = (
    cles ??
    (sansClient
      ? ['Validite', 'Etat', 'TTC']
      : COLONNES_ECRAN_DEVIS.map((c) => c.cle))
  ).filter((cle) => choix[cle]);

  return (
    <>
      <Table<DevisListe>
        rowKey="PK_UUID"
        size={sansClient ? 'small' : 'middle'}
        loading={chargement}
        dataSource={devis}
        scroll={{ x: sansClient ? 700 : 1080 }}
        pagination={{
          defaultPageSize: 50,
          hideOnSinglePage: sansClient,
          showTotal: (nb) => `${nb} devis`,
        }}
        locale={{ emptyText: vide }}
        columns={[
          {
            title: 'Numéro',
            sorter: trierPar<DevisListe>((l) => l.IDDevis),
            width: 120,
            // Le n° n'est donné qu'à l'émission
            render: (_, d) =>
              d.Statut < STATUT_EMIS ? (
                <Typography.Text type="secondary">à l'émission</Typography.Text>
              ) : (
                d.IDDevis
              ),
          },
          ...ordre.map((cle) => ({ ...choix[cle], key: cle })),
          {
            title: 'Actions',
            align: 'right',
            width: sansClient ? 210 : 350,
            render: (_, d) =>
              d.Statut < STATUT_EMIS ? (
                <>
                  <Button
                    type="link"
                    size="small"
                    icon={ICONES.modifier}
                    onClick={() => surOuverture(d.PK_UUID)}
                  >
                    Modifier
                  </Button>
                  <Button
                    type="link"
                    size="small"
                    danger
                    icon={ICONES.supprimer}
                    onClick={() => supprimer(d)}
                  >
                    Supprimer
                  </Button>
                </>
              ) : (
                <>
                  {d.Statut === STATUT_EMIS && (
                    <>
                      {d.NomClient && (
                        <Button
                          type="link"
                          size="small"
                          icon={ICONES.present}
                          onClick={() => accepter(d)}
                        >
                          Accepté
                        </Button>
                      )}
                      <Button
                        type="link"
                        size="small"
                        danger
                        icon={ICONES.absent}
                        onClick={() => refuser(d)}
                      >
                        Refusé
                      </Button>
                    </>
                  )}
                  <Button
                    type="link"
                    size="small"
                    icon={ICONES.afficher}
                    onClick={() => surOuverture(d.PK_UUID)}
                  >
                    Afficher
                  </Button>
                  <Button
                    type="link"
                    size="small"
                    icon={ICONES.pdf}
                    href={cheminPdf(d.PK_UUID)}
                    target="_blank"
                  >
                    PDF
                  </Button>
                  {d.NomClient && (
                    <BoutonEnvoi
                      dansListe
                      genre="devis"
                      id={d.PK_UUID}
                      titre={`Devis ${d.IDDevis}`}
                    />
                  )}
                </>
              ),
          },
        ]}
      />
      {fenetre}
    </>
  );
}
