import {
  Alert,
  App,
  Button,
  DatePicker,
  Flex,
  Modal,
  Spin,
  Statistic,
  Table,
  Typography,
} from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import { echapper, imprimer } from '../impression';
import { formaterEuros } from '../montants';
import { useOptions } from '../options';
import { bornesSaison, libelleSaison, saisonCourante } from '../saisons';
import type { Recapitulatif as Recap } from '../types';

const PAGE_OFFICIELLE =
  'https://www.impots.gouv.fr/professionnel/declaration-des-dons-et-recus';

/** Ligne du tableau : particuliers, entreprises, total. */
interface Ligne {
  Libelle: string;
  Recus: number;
  Montant: number;
}

const lignes = (r: Recap): Ligne[] => [
  { Libelle: 'Reçus des particuliers', ...r.Particuliers },
  { Libelle: 'Reçus des entreprises', ...r.Entreprises },
  { Libelle: 'Total', Recus: r.Recus, Montant: r.Montant },
];

/** Euros entiers, comme sur la déclaration. */
const euros = (n: number) => `${n.toLocaleString('fr-FR')} €`;

/**
 * Chiffres de la déclaration annuelle des dons (article 222 bis du CGI) : montant des dons perçus qui ont un reçu,
 * et nombre de reçus. L'année dernière par défaut : la déclaration se fait au printemps suivant.
 */
export function Recapitulatif({ surFermeture }: { surFermeture: () => void }) {
  const { message } = App.useApp();
  const debut = useOptions()?.DebutSaison ?? 1;
  const an = dayjs().year() - 1;
  const [periode, setPeriode] = useState({
    du: `${an}-01-01`,
    au: `${an}-12-31`,
  });
  const [recap, setRecap] = useState<Recap>();
  const [erreur, setErreur] = useState<string>();

  useEffect(() => {
    const annulation = new AbortController();
    setRecap(undefined);
    appeler<Recap>(
      'GET',
      `/dons/recapitulatif?du=${periode.du}&au=${periode.au}`,
      undefined,
      annulation.signal,
    )
      .then((r) => {
        setRecap(r);
        setErreur(undefined);
      })
      .catch((e: unknown) => {
        if (!annulation.signal.aborted) setErreur(messageErreur(e));
      });
    return () => annulation.abort();
  }, [periode]);

  const saison = saisonCourante(debut);
  const presets = [
    {
      label: "L'année dernière",
      value: [
        dayjs().subtract(1, 'year').startOf('year'),
        dayjs().subtract(1, 'year').endOf('year'),
      ] as [dayjs.Dayjs, dayjs.Dayjs],
    },
    {
      label: 'Cette année',
      value: [dayjs().startOf('year'), dayjs().endOf('year')] as [
        dayjs.Dayjs,
        dayjs.Dayjs,
      ],
    },
    // Exercice différent de l'année civile : saisons de gestion
    ...(debut === 1
      ? []
      : [saison - 1, saison].map((a) => ({
          label: `Saison ${libelleSaison(a, debut)}`,
          value: bornesSaison(a, debut),
        }))),
  ];

  return (
    <Modal
      open
      width={760}
      title="Récapitulatif pour la déclaration des dons"
      footer={null}
      onCancel={surFermeture}
    >
      <Typography.Paragraph type="secondary" style={{ marginTop: 8 }}>
        Chaque année, l'association déclare le montant global des dons perçus
        pendant l'année civile (ou l'exercice clos) qui ont donné lieu à un reçu
        fiscal, et le nombre de reçus délivrés pour ces dons, sans aucun nom
        (article 222 bis du code général des impôts).
      </Typography.Paragraph>
      <Flex justify="space-between" align="center" gap={8} wrap>
        <DatePicker.RangePicker
          aria-label="Période des dons"
          allowClear={false}
          format={['DD/MM/YYYY', 'DDMMYYYY', 'D/M/YYYY']}
          style={{ width: 260 }}
          value={[dayjs(periode.du), dayjs(periode.au)]}
          presets={presets}
          onChange={(dates) => {
            if (dates?.[0] && dates[1]) {
              setPeriode({
                du: dates[0].format('YYYY-MM-DD'),
                au: dates[1].format('YYYY-MM-DD'),
              });
            }
          }}
        />
        <Button
          icon={ICONES.imprimer}
          disabled={!recap}
          onClick={() =>
            recap &&
            imprimerRecap(recap).catch((e: unknown) =>
              message.error(messageErreur(e)),
            )
          }
        >
          Imprimer
        </Button>
      </Flex>
      {erreur ? (
        <Alert type="error" showIcon title={erreur} style={{ marginTop: 16 }} />
      ) : !recap ? (
        <Flex justify="center" style={{ padding: 32 }}>
          <Spin />
        </Flex>
      ) : (
        <>
          <Flex
            gap={48}
            wrap
            role="group"
            aria-label="Chiffres à déclarer"
            style={{ marginBlock: 16 }}
          >
            <Statistic
              title="Montant à déclarer (arrondi à l'euro)"
              value={euros(recap.MontantDeclare)}
              styles={{ content: { fontSize: 24 } }}
            />
            <Statistic
              title="Nombre de reçus"
              value={recap.Recus}
              styles={{ content: { fontSize: 24 } }}
            />
          </Flex>
          <Table<Ligne>
            rowKey="Libelle"
            size="small"
            pagination={false}
            dataSource={lignes(recap)}
            columns={[
              {
                title: `Du ${dateFr(recap.Du)} au ${dateFr(recap.Au)}`,
                render: (_, l) =>
                  l.Libelle === 'Total' ? <strong>Total</strong> : l.Libelle,
              },
              { title: 'Reçus', align: 'right', width: 90, dataIndex: 'Recus' },
              {
                title: 'Dons perçus',
                align: 'right',
                width: 140,
                render: (_, l) => formaterEuros(l.Montant),
              },
            ]}
          />
          {recap.SansRecu.Dons > 0 && (
            <Alert
              type="warning"
              showIcon
              style={{ marginTop: 16 }}
              title={`${recap.SansRecu.Dons} don${recap.SansRecu.Dons > 1 ? 's' : ''} de la période (${formaterEuros(recap.SansRecu.Montant)}) sans reçu en vigueur : non compté${recap.SansRecu.Dons > 1 ? 's' : ''}.`}
              description={
                recap.SansRecu.Dons > 1
                  ? "S'ils y ont droit, délivrer d'abord leurs reçus (bouton « Reçus annuels »), puis revenir ici."
                  : "S'il y a droit, délivrer d'abord son reçu (bouton « Reçus annuels »), puis revenir ici."
              }
            />
          )}
          {recap.HorsPeriode.length > 0 && (
            <Alert
              type="info"
              showIcon
              style={{ marginTop: 16 }}
              title={`Reçu${recap.HorsPeriode.length > 1 ? 's' : ''} couvrant aussi des dons hors de la période : ${recap.HorsPeriode.join(', ')}.`}
              description="Chacun est compté une fois ; seuls ses dons de la période sont additionnés."
            />
          )}
          <Alert
            type="info"
            showIcon
            style={{ marginTop: 16 }}
            title="Délai : dans les trois mois de la clôture de l'exercice ; exercice clos le 31 décembre : au plus tard le deuxième jour ouvré suivant le 1er mai."
            description={
              <>
                Aucune déclaration si aucun reçu n'a été délivré. Où et comment
                déclarer selon la situation de l'association :{' '}
                <a href={PAGE_OFFICIELLE} target="_blank" rel="noreferrer">
                  page de l'administration fiscale
                </a>
                .
              </>
            }
          />
        </>
      )}
    </Modal>
  );
}

/** Page imprimée : chiffres, tableau, avertissements. */
function imprimerRecap(r: Recap): Promise<void> {
  const corps = lignes(r)
    .map(
      (l) =>
        `<tr class="ligne"><td>${echapper(l.Libelle)}</td><td class="n">${l.Recus}</td><td class="n">${echapper(formaterEuros(l.Montant))}</td></tr>`,
    )
    .join('');
  const avertissements = [
    r.SansRecu.Dons > 0 &&
      `${r.SansRecu.Dons} don(s) de la période (${formaterEuros(r.SansRecu.Montant)}) sans reçu en vigueur, non compté(s).`,
    r.HorsPeriode.length > 0 &&
      `Reçus couvrant aussi des dons hors de la période (comptés une fois, dons de la période seuls additionnés) : ${r.HorsPeriode.join(', ')}.`,
  ]
    .filter(Boolean)
    .map((t) => `<p>${echapper(t as string)}</p>`)
    .join('');
  return imprimer({
    titre: `Déclaration des dons du ${dateFr(r.Du)} au ${dateFr(r.Au)}`,
    avant: `<p>Article 222 bis du code général des impôts : dons perçus pendant la période qui ont donné lieu à un reçu fiscal en vigueur.</p>
<p><strong>Montant à déclarer : ${echapper(euros(r.MontantDeclare))}</strong> (${echapper(formaterEuros(r.Montant))} avant arrondi)<br>
<strong>Nombre de reçus : ${r.Recus}</strong></p>${avertissements}`,
    tableau: `<thead><tr><th></th><th class="n">Reçus</th><th class="n">Dons perçus</th></tr></thead><tbody>${corps}</tbody>`,
    styles: '.n { text-align: right; width: 120px; }',
  });
}
