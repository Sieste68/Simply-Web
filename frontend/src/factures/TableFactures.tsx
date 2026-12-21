import { App, Button, Table, Typography } from 'antd';
import { appeler, messageErreur } from '../api';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import { formaterEuros } from '../montants';
import type { FactureListe } from '../types';
import { cheminPdf } from './emission';
import { Statut, STATUT_EMISE, TYPES } from './statuts';

/** Liste de factures, avec leurs totaux : écran Factures et fiche du membre. */
export function TableFactures({
  factures,
  chargement,
  sansClient = false,
  vide,
  surOuverture,
  surChangement,
}: {
  factures: FactureListe[];
  chargement: boolean;
  sansClient?: boolean;
  vide: string;
  surOuverture: (id: string) => void;
  surChangement: () => void;
}) {
  const { message, modal } = App.useApp();
  const total = (champ: 'HT' | 'TVA' | 'TTC') =>
    // Sommes en centimes : pas d'écart d'arrondi
    factures.reduce((s, f) => s + Math.round(f[champ] * 100), 0) / 100;

  const supprimer = (f: FactureListe) =>
    modal.confirm({
      title: 'Supprimer ce brouillon ?',
      content: `${f.NomClient}, ${formaterEuros(f.TTC)} TTC. Cette suppression est sans retour possible.`,
      okText: 'Supprimer',
      okButtonProps: { danger: true, icon: ICONES.supprimer },
      onOk: async () => {
        try {
          await appeler('DELETE', `/factures/${f.PK_UUID}`);
          message.success('Brouillon supprimé');
        } catch (e) {
          message.error(messageErreur(e));
        }

        surChangement();
      },
    });

  const montant = (champ: 'HT' | 'TVA' | 'TTC', title: string) => ({
    title,
    align: 'right' as const,
    width: 120,
    render: (_: unknown, f: FactureListe) => formaterEuros(f[champ]),
  });

  return (
    <Table<FactureListe>
      rowKey="PK_UUID"
      size={sansClient ? 'small' : 'middle'}
      loading={chargement}
      dataSource={factures}
      scroll={{ x: sansClient ? 700 : 1000 }}
      pagination={{
        defaultPageSize: 50,
        hideOnSinglePage: sansClient,
        showTotal: (nb) => `${nb} facture${nb > 1 ? 's' : ''}`,
      }}
      locale={{ emptyText: vide }}
      columns={[
        {
          title: 'Numéro',
          width: 130,
          // Le n° n'est donné qu'à l'émission
          render: (_, f) =>
            f.Statut < STATUT_EMISE ? (
              <Typography.Text type="secondary">à l'émission</Typography.Text>
            ) : (
              f.IDFacture
            ),
        },
        ...(sansClient
          ? []
          : [
              {
                title: 'Client',
                render: (_: unknown, f: FactureListe) =>
                  f.NomClient || (
                    <Typography.Text type="secondary">
                      Client supprimé
                    </Typography.Text>
                  ),
              },
            ]),
        {
          title: 'Date',
          width: 110,
          render: (_, f) => dateFr(f.DateEmission),
        },
        {
          title: 'État',
          width: 130,
          render: (_, f) => (
            <>
              <Statut statut={f.Statut} />
              {f.Type !== 380 && <div>{TYPES[f.Type]}</div>}
            </>
          ),
        },
        montant('HT', 'HT'),
        montant('TVA', 'TVA'),
        montant('TTC', 'TTC'),
        {
          title: 'Actions',
          align: 'right',
          width: 210,
          render: (_, f) =>
            f.Statut < STATUT_EMISE ? (
              <>
                <Button
                  type="link"
                  size="small"
                  icon={ICONES.modifier}
                  onClick={() => surOuverture(f.PK_UUID)}
                >
                  Modifier
                </Button>
                <Button
                  type="link"
                  size="small"
                  danger
                  icon={ICONES.supprimer}
                  onClick={() => supprimer(f)}
                >
                  Supprimer
                </Button>
              </>
            ) : (
              <>
                <Button
                  type="link"
                  size="small"
                  icon={ICONES.afficher}
                  onClick={() => surOuverture(f.PK_UUID)}
                >
                  Afficher
                </Button>
                <Button
                  type="link"
                  size="small"
                  icon={ICONES.pdf}
                  href={cheminPdf(f.PK_UUID)}
                  target="_blank"
                >
                  PDF
                </Button>
              </>
            ),
        },
      ]}
      summary={() =>
        factures.length > 1 && (
          <Table.Summary.Row>
            <Table.Summary.Cell index={0} colSpan={sansClient ? 3 : 4}>
              <strong>Total de la liste</strong>
            </Table.Summary.Cell>
            {(['HT', 'TVA', 'TTC'] as const).map((champ, i) => (
              <Table.Summary.Cell key={champ} index={i + 1} align="right">
                <strong>{formaterEuros(total(champ))}</strong>
              </Table.Summary.Cell>
            ))}
            <Table.Summary.Cell index={4} />
          </Table.Summary.Row>
        )
      }
    />
  );
}
