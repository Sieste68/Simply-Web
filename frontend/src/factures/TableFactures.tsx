import { App, Button, Table, Typography } from 'antd';
import { useState } from 'react';
import { appeler, messageErreur } from '../api';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import { formaterEuros } from '../montants';
import type { FactureListe } from '../types';
import { cheminPdf } from './emission';
import { BoutonEnvoi } from './Envoi';
import { FenetreReglement } from './Reglements';
import {
  Statut,
  STATUT_EMISE,
  STATUT_PAYEE,
  TYPE_AVOIR,
  TYPES,
} from './statuts';

export type Champ = 'HT' | 'TVA' | 'TTC' | 'Reste';

/** Négatif pour un avoir : il se déduit des totaux de la liste. */
export const valeur = (f: FactureListe, champ: Champ) =>
  f.Type === TYPE_AVOIR && f[champ] ? -f[champ] : f[champ];

/** Total d'une liste, en centimes pour éviter les écarts d'arrondi ; un brouillon n'est pas encore à payer. */
export const totalFactures = (factures: FactureListe[], champ: Champ) =>
  factures
    .filter((f) => champ !== 'Reste' || f.Statut >= STATUT_EMISE)
    .reduce((s, f) => s + Math.round(valeur(f, champ) * 100), 0) / 100;

/** Liste de factures, avec leurs totaux : écran Factures et fiche du membre. */
export function TableFactures({
  factures,
  chargement,
  sansClient = false,
  totalEnBas = true,
  vide,
  surOuverture,
  surChangement,
}: {
  factures: FactureListe[];
  chargement: boolean;
  sansClient?: boolean;
  /** Faux : les totaux sont affichés au-dessus, par l'écran. */
  totalEnBas?: boolean;
  vide: string;
  surOuverture: (id: string) => void;
  surChangement: () => void;
}) {
  const { message, modal } = App.useApp();
  /** Facture dont on ajoute un règlement, sans l'ouvrir. */
  const [aRegler, setARegler] = useState<FactureListe>();
  const total = (champ: Champ) => totalFactures(factures, champ);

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

  const montant = (champ: Champ, title: string) => ({
    title,
    align: 'right' as const,
    width: 105,
    render: (_: unknown, f: FactureListe) => formaterEuros(valeur(f, champ)),
  });

  return (
    <>
      <Table<FactureListe>
        rowKey="PK_UUID"
        size={sansClient ? 'small' : 'middle'}
        loading={chargement}
        dataSource={factures}
        scroll={{ x: sansClient ? 700 : 1130 }}
        style={totalEnBas ? undefined : { marginTop: 16 }}
        pagination={{
          defaultPageSize: 50,
          hideOnSinglePage: sansClient,
          showTotal: (nb) => `${nb} facture${nb > 1 ? 's' : ''}`,
        }}
        locale={{ emptyText: vide }}
        columns={[
          {
            title: 'Numéro',
            width: 110,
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
                <Statut statut={f.Statut} type={f.Type} />
                {f.Type !== 380 && <div>{TYPES[f.Type]}</div>}
              </>
            ),
          },
          // Fiche du membre, plus étroite : HT et TVA se lisent dans la facture
          ...(sansClient ? [] : [montant('HT', 'HT'), montant('TVA', 'TVA')]),
          montant('TTC', 'TTC'),
          {
            title: 'Reste à payer',
            align: 'right',
            width: 115,
            render: (_, f) =>
              f.Statut < STATUT_EMISE ? '-' : formaterEuros(valeur(f, 'Reste')),
          },
          {
            title: 'Actions',
            align: 'right',
            width: sansClient ? 240 : 265,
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
                  {f.Statut < STATUT_PAYEE && (
                    <Button
                      type="link"
                      size="small"
                      icon={ICONES.reglement}
                      onClick={() => setARegler(f)}
                    >
                      {f.Type === TYPE_AVOIR ? 'Rembourser' : 'Régler'}
                    </Button>
                  )}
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
                  {f.NomClient && (
                    <BoutonEnvoi
                      dansListe
                      genre="factures"
                      id={f.PK_UUID}
                      titre={`${TYPES[f.Type] ?? 'Facture'} ${f.IDFacture}`}
                    />
                  )}
                </>
              ),
          },
        ]}
        summary={() =>
          totalEnBas &&
          factures.length > 1 && (
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={sansClient ? 3 : 4}>
                <strong>Total de la liste</strong>
              </Table.Summary.Cell>
              {(sansClient
                ? (['TTC', 'Reste'] as const)
                : (['HT', 'TVA', 'TTC', 'Reste'] as const)
              ).map((champ, i) => (
                <Table.Summary.Cell key={champ} index={i + 1} align="right">
                  <strong>{formaterEuros(total(champ))}</strong>
                </Table.Summary.Cell>
              ))}
              <Table.Summary.Cell index={5} />
            </Table.Summary.Row>
          )
        }
      />
      {aRegler && (
        <FenetreReglement
          facture={aRegler}
          surFermeture={() => setARegler(undefined)}
          surChangement={({ Statut: statut, Type, IDFacture }) => {
            message.success(
              Type === TYPE_AVOIR
                ? 'Remboursement enregistré'
                : statut === STATUT_PAYEE
                  ? `Facture ${IDFacture} entièrement payée`
                  : 'Règlement enregistré',
            );
            surChangement();
          }}
        />
      )}
    </>
  );
}
