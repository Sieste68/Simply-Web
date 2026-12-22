import {
  Alert,
  App,
  Button,
  DatePicker,
  Flex,
  Modal,
  Spin,
  Statistic,
  Typography,
} from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { enEuros, telechargerCsv } from '../csv';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import { blocEmpreinte, lireEmpreintes } from '../empreinte';
import { echapper, imprimer } from '../impression';
import { formaterEuros } from '../montants';
import { useOptions } from '../options';
import { bornesSaison, libelleSaison, saisonCourante } from '../saisons';
import type { Don, LigneRegistre } from '../types';
import { libelleNature, nomDonateur } from './libelles';

/** Dons et reçus de la période, lus ensemble. */
interface Donnees {
  dons: Don[];
  recus: LigneRegistre[];
}

const somme = (montants: number[]) =>
  montants.reduce((t, m) => t + Math.round(m * 100), 0) / 100;

/** Numéros absents de la suite des reçus, année par année (« 2026-00004 »). */
function trous(recus: LigneRegistre[]): string[] {
  const parAnnee = new Map<string, number[]>();

  for (const r of recus) {
    const [annee, rang] = r.Numero.split('-');
    parAnnee.set(annee, [...(parAnnee.get(annee) ?? []), Number(rang)]);
  }

  const manquants: string[] = [];

  for (const [annee, rangs] of parAnnee) {
    const tries = [...rangs].sort((a, b) => a - b);

    for (let i = 1; i < tries.length; i++) {
      for (let n = tries[i - 1] + 1; n < tries[i]; n++) {
        manquants.push(`${annee}-${String(n).padStart(5, '0')}`);
      }
    }
  }

  return manquants;
}

/**
 * Registre des dons et registre des reçus d'une période, à imprimer et garder six ans
 * (article L. 102 E du livre des procédures fiscales).
 */
export function Registre({
  annee,
  surFermeture,
}: {
  annee?: number;
  surFermeture: () => void;
}) {
  const { message } = App.useApp();
  const debut = useOptions()?.DebutSaison ?? 1;
  const an = annee ?? dayjs().year();
  const [periode, setPeriode] = useState({
    du: `${an}-01-01`,
    au: `${an}-12-31`,
  });
  const [donnees, setDonnees] = useState<Donnees>();
  const [erreur, setErreur] = useState<string>();

  useEffect(() => {
    const annulation = new AbortController();
    setDonnees(undefined);
    Promise.all([
      appeler<Don[]>('GET', '/dons', undefined, annulation.signal),
      appeler<LigneRegistre[]>(
        'GET',
        `/dons/registre-recus?du=${periode.du}&au=${periode.au}`,
        undefined,
        annulation.signal,
      ),
    ])
      .then(([tous, recus]) => {
        // Du plus ancien au plus récent, comme un registre
        const dons = tous
          .filter(
            (d) =>
              d.DateDuDon &&
              d.DateDuDon >= periode.du &&
              d.DateDuDon <= periode.au,
          )
          .reverse();
        setDonnees({ dons, recus });
        setErreur(undefined);
      })
      .catch((e: unknown) => {
        if (!annulation.signal.aborted) setErreur(messageErreur(e));
      });
    return () => annulation.abort();
  }, [periode]);

  const saison = saisonCourante(debut);
  const echec = (e: unknown) => message.error(messageErreur(e));
  const valides = donnees?.dons.filter((d) => !d.Annule) ?? [];
  const recusValides = donnees?.recus.filter((r) => !r.Annulation) ?? [];
  const manquants = donnees ? trous(donnees.recus) : [];

  return (
    <Modal
      open
      width={760}
      title="Registre des dons et des reçus"
      footer={null}
      onCancel={surFermeture}
    >
      <Typography.Paragraph type="secondary" style={{ marginTop: 8 }}>
        À imprimer et garder six ans avec les copies des reçus : le contrôle
        compare les reçus délivrés et les sommes encaissées.
      </Typography.Paragraph>
      <DatePicker.RangePicker
        aria-label="Période du registre"
        allowClear={false}
        format={['DD/MM/YYYY', 'DDMMYYYY', 'D/M/YYYY']}
        style={{ width: 260 }}
        value={[dayjs(periode.du), dayjs(periode.au)]}
        presets={[
          {
            label: 'Cette année',
            value: [dayjs().startOf('year'), dayjs().endOf('year')],
          },
          {
            label: "L'année dernière",
            value: [
              dayjs().subtract(1, 'year').startOf('year'),
              dayjs().subtract(1, 'year').endOf('year'),
            ],
          },
          ...(debut === 1
            ? []
            : [saison - 1, saison].map((a) => ({
                label: `Saison ${libelleSaison(a, debut)}`,
                value: bornesSaison(a, debut),
              }))),
        ]}
        onChange={(dates) => {
          if (dates?.[0] && dates[1]) {
            setPeriode({
              du: dates[0].format('YYYY-MM-DD'),
              au: dates[1].format('YYYY-MM-DD'),
            });
          }
        }}
      />
      {erreur ? (
        <Alert type="error" showIcon title={erreur} style={{ marginTop: 16 }} />
      ) : !donnees ? (
        <Flex justify="center" style={{ padding: 32 }}>
          <Spin />
        </Flex>
      ) : (
        <>
          <Typography.Title level={2} style={{ fontSize: 16, marginTop: 24 }}>
            Registre des dons
          </Typography.Title>
          <Flex
            gap={40}
            wrap
            role="group"
            aria-label="Registre des dons"
            style={{ marginBottom: 12 }}
          >
            <Statistic title="Dons" value={valides.length} />
            <Statistic
              title="Total"
              value={formaterEuros(somme(valides.map((d) => d.Montant)))}
            />
            <Statistic
              title="Dont avec reçu"
              value={formaterEuros(
                somme(valides.filter((d) => d.Recu).map((d) => d.Montant)),
              )}
            />
          </Flex>
          <Flex gap={8} wrap>
            <Button
              icon={ICONES.imprimer}
              disabled={!donnees.dons.length}
              onClick={() => imprimerDons(donnees.dons, periode).catch(echec)}
            >
              Imprimer le registre des dons
            </Button>
          </Flex>
          <Typography.Title level={2} style={{ fontSize: 16, marginTop: 24 }}>
            Registre des reçus fiscaux
          </Typography.Title>
          <Flex
            gap={40}
            wrap
            role="group"
            aria-label="Registre des reçus"
            style={{ marginBottom: 12 }}
          >
            <Statistic title="Reçus délivrés" value={donnees.recus.length} />
            <Statistic
              title="Dont annulés"
              value={donnees.recus.length - recusValides.length}
            />
            <Statistic
              title="Total des reçus en vigueur"
              value={formaterEuros(somme(recusValides.map((r) => r.Montant)))}
            />
          </Flex>
          {manquants.length > 0 && (
            <Alert
              type="error"
              showIcon
              style={{ marginBottom: 12 }}
              title={`Numéro${manquants.length > 1 ? 's' : ''} absent${manquants.length > 1 ? 's' : ''} de la suite : ${manquants.join(', ')}`}
              description="La suite des reçus doit être sans trou : un reçu a peut-être été retiré de la base. À éclaircir avec le trésorier."
            />
          )}
          <Flex gap={8} wrap>
            <Button
              icon={ICONES.imprimer}
              disabled={!donnees.recus.length}
              onClick={() => imprimerRecus(donnees.recus, periode).catch(echec)}
            >
              Imprimer le registre des reçus
            </Button>
            <Button
              icon={ICONES.exporter}
              disabled={!donnees.recus.length}
              onClick={() => exporterRecus(donnees.recus)}
            >
              Exporter les reçus
            </Button>
          </Flex>
        </>
      )}
    </Modal>
  );
}

const titrePeriode = (p: { du: string; au: string }) =>
  `du ${dateFr(p.du)} au ${dateFr(p.au)}`;

const cellule = (texte: string, classe = '') =>
  `<td${classe ? ` class="${classe}"` : ''}>${echapper(texte)}</td>`;

/** Un don par ligne, du plus ancien au plus récent ; dons annulés barrés, comptés à part. */
function imprimerDons(
  dons: Don[],
  periode: { du: string; au: string },
): Promise<void> {
  const valides = dons.filter((d) => !d.Annule);
  const lignes = dons
    .map((d) => {
      const recu = [
        d.Recu?.Numero ?? '',
        d.RecusAnnules.length ? `annulé : ${d.RecusAnnules.join(', ')}` : '',
      ]
        .filter(Boolean)
        .join(' ; ');
      return `<tr class="ligne${d.Annule ? ' annule' : ''}">${[
        cellule(d.ID_Don),
        cellule(dateFr(d.DateDuDon)),
        cellule(
          `${nomDonateur(d)}${d.Entreprise ? ' (entreprise)' : ''} ; ${[d.CP, d.Ville].filter(Boolean).join(' ')}`,
        ),
        cellule(
          [libelleNature(d.Nature), d.TypePaiement].filter(Boolean).join(', '),
        ),
        cellule(formaterEuros(d.Montant), 'n'),
        cellule(
          d.Annule
            ? 'Annulé'
            : !d.Mouvement
              ? '-'
              : d.Mouvement.Verifie
                ? 'Vérifié'
                : 'À vérifier',
        ),
        cellule(recu || '-'),
      ].join('')}</tr>`;
    })
    .join('');
  return imprimer({
    titre: `Registre des dons ${titrePeriode(periode)}`,
    avant: `<p>${valides.length} don(s) : <strong>${echapper(formaterEuros(somme(valides.map((d) => d.Montant))))}</strong>, dont ${echapper(formaterEuros(somme(valides.filter((d) => d.Recu).map((d) => d.Montant))))} avec un reçu en vigueur. Dons annulés barrés, non comptés.</p>`,
    tableau: `<thead><tr><th style="width:55px">N°</th><th style="width:80px">Date</th><th>Donateur</th><th>Nature</th><th class="n">Montant</th><th style="width:75px">Caisse</th><th>Reçu fiscal</th></tr></thead><tbody>${lignes}</tbody>`,
    styles:
      'th, td { font-size: 11px; vertical-align: top; } .n { text-align: right; white-space: nowrap; } tr.annule td { text-decoration: line-through; color: #666; }',
    paysage: true,
  });
}

/** Tous les reçus de la période dans l'ordre des numéros, annulés compris avec leur motif ; empreinte en bas. */
async function imprimerRecus(
  recus: LigneRegistre[],
  periode: { du: string; au: string },
): Promise<void> {
  const { Recus } = await lireEmpreintes();
  const valides = recus.filter((r) => !r.Annulation);
  const manquants = trous(recus);
  const lignes = recus
    .map(
      (r) =>
        `<tr class="ligne${r.Annulation ? ' annule' : ''}">${[
          cellule(r.Numero),
          cellule(dateFr(r.DateEmission)),
          cellule(`${r.Donateur}${r.Entreprise ? ' (entreprise)' : ''}`),
          cellule(r.Dons.join(', ')),
          cellule(formaterEuros(r.Montant), 'n'),
          cellule(
            r.Annulation
              ? `Annulé le ${dateFr(r.Annulation.Date)} par ${r.Annulation.Par} : ${r.Annulation.Motif}`
              : 'En vigueur',
          ),
        ].join('')}</tr>`,
    )
    .join('');
  return imprimer({
    titre: `Registre des reçus fiscaux ${titrePeriode(periode)}`,
    avant: `<p>${recus.length} reçu(s) délivré(s), dont ${recus.length - valides.length} annulé(s). Reçus en vigueur : <strong>${echapper(formaterEuros(somme(valides.map((r) => r.Montant))))}</strong>.</p>${
      manquants.length
        ? `<p><strong>Numéros absents de la suite : ${echapper(manquants.join(', '))}</strong></p>`
        : '<p>Suite des numéros sans trou.</p>'
    }`,
    apres: blocEmpreinte(Recus, 'recus'),
    tableau: `<thead><tr><th style="width:85px">Numéro</th><th style="width:80px">Émis le</th><th>Donateur</th><th>Dons</th><th class="n">Montant</th><th>État</th></tr></thead><tbody>${lignes}</tbody>`,
    styles:
      'th, td { font-size: 11px; vertical-align: top; } .n { text-align: right; white-space: nowrap; } tr.annule td:not(:last-child) { text-decoration: line-through; color: #666; }',
    paysage: true,
  });
}

function exporterRecus(recus: LigneRegistre[]): void {
  telechargerCsv(
    'Reçus fiscaux',
    [
      'Numéro',
      'Émis le',
      'Donateur',
      'Entreprise',
      'Dons',
      'Montant',
      'Annulé le',
      'Annulé par',
      "Motif d'annulation",
    ],
    recus.map((r) => [
      r.Numero,
      dateFr(r.DateEmission),
      r.Donateur,
      r.Entreprise,
      r.Dons.join(' '),
      enEuros(r.Montant),
      r.Annulation ? dateFr(r.Annulation.Date) : '',
      r.Annulation?.Par ?? '',
      r.Annulation?.Motif ?? '',
    ]),
  );
}
