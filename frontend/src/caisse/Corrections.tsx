import { Alert, App, Button, Flex, Modal, Table } from 'antd';
import { useState } from 'react';
import { messageErreur } from '../api';
import { enEuros, telechargerCsv } from '../csv';
import type { ValeurCsv } from '../csv';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import { echapper, imprimer } from '../impression';
import { formaterEuros } from '../montants';
import type { CorrectionCaisse } from '../types';
import { useListe } from '../useListe';
import { ChampPeriode } from './ChampPeriode';
import type { Periode } from './ChampPeriode';

const decrire = (v: CorrectionCaisse['Avant']) =>
  [
    v.Recette ? 'Recette' : 'Dépense',
    dateFr(v.DateEmission),
    v.Description,
    `${formaterEuros(v.MontantTTC)}${v.MontantTVA === null ? '' : ` dont TVA ${formaterEuros(v.MontantTVA)}`}`,
    [v.TypePaiement, v.NumeroCheque, v.Banque].filter(Boolean).join(' '),
    v.CodeImputation && `imputation ${v.CodeImputation}`,
    v.PieceNumero && `pièce ${v.PieceNumero}`,
    v.CotisationSociale && 'soumis à cotisation',
  ]
    .filter(Boolean)
    .join(', ');

/** Justificatif supprimé : le mouvement lui-même n'a pas changé. */
const inchange = (c: CorrectionCaisse) =>
  JSON.stringify(c.Avant) === JSON.stringify(c.Apres);

const apres = (c: CorrectionCaisse) =>
  !c.Apres
    ? `Retiré : ${c.Motif}`
    : inchange(c)
      ? c.Motif
      : [decrire(c.Apres), c.Motif && `Motif : ${c.Motif}`]
          .filter(Boolean)
          .join('. ');

/** Ce qui a été modifié ou retiré en caisse ou dans les règlements d'une facture, par qui et quand. */
export function Corrections({ surFermeture }: { surFermeture: () => void }) {
  const { message } = App.useApp();
  const [periode, setPeriode] = useState<Periode>({ du: '', au: '' });
  const { lignes, chargement, erreur } = useListe<CorrectionCaisse>(
    '/caisse/corrections',
    // Une date vide n'est pas envoyée
    Object.fromEntries(Object.entries(periode).filter(([, v]) => v)),
  );

  return (
    <Modal
      open
      width={900}
      title="Corrections de la caisse"
      footer={null}
      onCancel={surFermeture}
    >
      <Flex justify="space-between" gap={8} wrap style={{ marginBlock: 16 }}>
        <ChampPeriode surChoix={setPeriode} />
        <Flex gap={8} wrap>
          <Button
            icon={ICONES.imprimer}
            disabled={chargement || !lignes.length}
            onClick={() =>
              imprimerCorrections(lignes, periode).catch((e: unknown) =>
                message.error(messageErreur(e)),
              )
            }
          >
            Imprimer
          </Button>
          <Button
            icon={ICONES.exporter}
            disabled={chargement || !lignes.length}
            onClick={() => exporter(lignes)}
          >
            Exporter
          </Button>
        </Flex>
      </Flex>
      {erreur ? (
        <Alert type="error" showIcon title={erreur} />
      ) : (
        <Table<CorrectionCaisse>
          rowKey="PK_UUID"
          size="small"
          loading={chargement}
          dataSource={lignes}
          scroll={{ x: 700 }}
          pagination={{
            defaultPageSize: 10,
            showTotal: (nb) => `${nb} correction${nb > 1 ? 's' : ''}`,
          }}
          locale={{
            emptyText:
              periode.du || periode.au
                ? 'Aucune correction pendant cette période'
                : 'Aucun mouvement ni règlement modifié ou retiré',
          }}
          columns={[
            { title: 'Date', width: 105, render: (_, c) => dateFr(c.Date) },
            { title: 'Par', width: 60, dataIndex: 'Par' },
            { title: 'Avant', render: (_, c) => decrire(c.Avant) },
            { title: 'Après', render: (_, c) => apres(c) },
          ]}
        />
      )}
    </Modal>
  );
}

/** Imprime toute la liste de la période, pas seulement la page affichée. */
function imprimerCorrections(
  corrections: CorrectionCaisse[],
  { du, au }: Periode,
): Promise<void> {
  const titre = [
    'Corrections de la caisse',
    du && au
      ? `du ${dateFr(du)} au ${dateFr(au)}`
      : du
        ? `depuis le ${dateFr(du)}`
        : au && `jusqu'au ${dateFr(au)}`,
  ]
    .filter(Boolean)
    .join(' ');
  const lignes = corrections
    .map(
      (c) =>
        `<tr class="ligne">${[dateFr(c.Date), c.Par, decrire(c.Avant), apres(c)]
          .map((texte) => `<td>${echapper(texte)}</td>`)
          .join('')}</tr>`,
    )
    .join('');
  return imprimer({
    titre: `${titre} (${corrections.length})`,
    tableau: `<thead><tr><th style="width:75px">Date</th><th style="width:40px">Par</th><th>Avant</th><th>Après</th></tr></thead><tbody>${lignes}</tbody>`,
    styles: 'th, td { font-size: 12px; vertical-align: top; }',
    paysage: true,
  });
}

/** Une colonne par valeur, avant et après, pour trier et filtrer dans un tableur. */
function exporter(corrections: CorrectionCaisse[]): void {
  const montant = (v: number | null) => (v === null ? '' : enEuros(v));
  const champs: [string, (v: CorrectionCaisse['Avant']) => ValeurCsv][] = [
    ['Sens', (v) => (v.Recette ? 'Recette' : 'Dépense')],
    ['Date', (v) => dateFr(v.DateEmission)],
    ['Description', (v) => v.Description],
    ['Total HT', (v) => montant(v.MontantHT)],
    ['TVA', (v) => montant(v.MontantTVA)],
    ['Total TTC', (v) => enEuros(v.MontantTTC)],
    ['Paiement', (v) => v.TypePaiement],
    ['N° de chèque', (v) => v.NumeroCheque],
    ['Banque', (v) => v.Banque],
    ['Imputation', (v) => v.CodeImputation],
    ['N° de pièce', (v) => v.PieceNumero],
    ['Soumis à cotisation', (v) => v.CotisationSociale],
  ];
  telechargerCsv(
    'Corrections de la caisse',
    [
      'Corrigé le',
      'Par',
      'Correction',
      'Motif',
      ...champs.map(([titre]) => `${titre} (avant)`),
      ...champs.map(([titre]) => `${titre} (après)`),
    ],
    corrections.map((c) => [
      dateFr(c.Date),
      c.Par,
      !c.Apres ? 'Retrait' : inchange(c) ? 'Justificatif' : 'Modification',
      c.Motif,
      ...champs.map(([, lire]) => lire(c.Avant)),
      ...champs.map(([, lire]) => (c.Apres ? lire(c.Apres) : '')),
    ]),
  );
}
