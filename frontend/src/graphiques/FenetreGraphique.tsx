import {
  Alert,
  App,
  Button,
  Empty,
  Flex,
  Modal,
  Segmented,
  Select,
  Spin,
  Table,
  Typography,
} from 'antd';
import { useEffect, useRef, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { cleCode } from '../codes';
import { ICONES } from '../icones';
import { echapper, imprimer } from '../impression';
import { libelleSaison, saisonCourante } from '../saisons';
import { Barres, Colonnes } from './Diagrammes';
import { formater } from './Diagrammes';
import type { Serie, Unite } from './Diagrammes';
import { regrouper } from './regrouper';
import type { Point } from './regrouper';

/** Montants d'un nom pendant une saison, désignée par l'année où elle commence. */
export interface Montants extends Point {
  annee: number;
}

/** Une façon de présenter les données. */
export interface Vue {
  /** Sans nom propre : regroupée par saison, en colonnes. Sinon par nom, en barres. */
  par: 'saison' | 'nom';
  onglet: string;
  /** Titre de la première colonne du tableau, pour une vue par nom. */
  colonne: string;
  titre: string;
  series: Serie[];
  montants: Montants[];
  /** Euros par défaut. */
  unite?: Unite;
}

/** Saisons proposées à l'ouverture (4D : deux années). */
const NB_SAISONS = 5;

const poids = (p: Point) => p.valeurs.reduce((s, v) => s + Math.abs(v), 0);

/** Un code écrit de plusieurs façons selon les saisons ne compte qu'une fois. */
function unifierNoms(montants: Montants[]): Montants[] {
  const noms = new Map<string, string>();
  return montants.map((m) => {
    const cle = cleCode(m.nom);
    if (!noms.has(cle)) noms.set(cle, m.nom);
    return { ...m, nom: noms.get(cle)! };
  });
}

/** Graphique par saison de gestion ou par code, avec ses montants en tableau. */
export function FenetreGraphique<T extends { DebutSaison: number }>({
  titre,
  chemin,
  note,
  vues,
  surFermeture,
}: {
  titre: string;
  /** Route des totaux. */
  chemin: string;
  /** Ce que comptent les montants. */
  note: string | ((donnees: T) => string);
  vues: (donnees: T) => Vue[];
  surFermeture: () => void;
}) {
  const { message } = App.useApp();
  const [donnees, setDonnees] = useState<T>();
  const [erreur, setErreur] = useState<string>();
  const [onglet, setOnglet] = useState(0);
  const [choix, setChoix] = useState<{ de: number; a: number }>();
  const dessin = useRef<HTMLDivElement>(null);

  useEffect(() => {
    appeler<T>('GET', chemin)
      .then(setDonnees)
      .catch((e: unknown) => setErreur(messageErreur(e)));
  }, [chemin]);

  const debut = donnees?.DebutSaison ?? 1;
  const nommer = (annee: number) => libelleSaison(annee, debut);
  const proposees = donnees ? vues(donnees) : [];
  const vue = proposees.at(onglet);
  const annees = (vue?.montants ?? []).map((m) => m.annee);
  const premiere = Math.min(...annees, saisonCourante(debut));
  const derniere = Math.max(...annees, saisonCourante(debut));
  const { de, a } = choix ?? {
    de: Math.max(premiere, derniere - NB_SAISONS + 1),
    a: derniere,
  };
  const saisons = Array.from({ length: derniere - premiere + 1 }, (_, i) => ({
    value: derniere - i,
    label: nommer(derniere - i),
  }));
  const periode = debut === 1 ? 'année' : 'saison';

  const retenus = (vue?.montants ?? []).filter(
    (m) => m.annee >= de && m.annee <= a,
  );
  const series = vue?.series ?? [];
  const texteNote =
    typeof note === 'function' ? (donnees ? note(donnees) : '') : note;
  const unite = vue?.unite ?? 'euros';
  /** Total d'une série, vide quand il n'a pas de sens. */
  const texteTotal = (v: number, i: number) =>
    series[i]?.sansTotal ? '' : formater(v, unite);
  const points =
    vue?.par === 'saison'
      ? regrouper(
          retenus.map((m) => ({ ...m, nom: nommer(m.annee) })),
          // Une saison sans rien reste visible, à zéro
          Array.from({ length: a - de + 1 }, (_, i) => nommer(de + i)),
          series.length,
        )
      : regrouper(unifierNoms(retenus), [], series.length).sort(
          (x, y) => poids(y) - poids(x),
        );
  const [total] = regrouper(
    retenus.map((m) => ({ ...m, nom: 'Total' })),
    ['Total'],
    series.length,
  );
  const colonne =
    vue?.par === 'saison'
      ? periode[0].toUpperCase() + periode.slice(1)
      : (vue?.colonne ?? '');
  const titreComplet = `${vue?.titre ?? ''} par ${colonne.toLowerCase()}, ${
    de === a ? nommer(de) : `${nommer(de)} à ${nommer(a)}`
  }`;

  const imprimerTout = async () => {
    const ligne = (p: Point, estTotal = false) =>
      `<tr class="ligne"><td>${echapper(p.nom)}</td>${p.valeurs
        .map(
          (v, i) =>
            `<td class="montant">${echapper(estTotal ? texteTotal(v, i) : formater(v, unite))}</td>`,
        )
        .join('')}</tr>`;

    try {
      await imprimer({
        titre: titreComplet,
        avant: `<div class="dessin">${dessin.current?.innerHTML ?? ''}</div><p>${echapper(texteNote)}</p>`,
        tableau: `<thead><tr><th>${echapper(colonne)}</th>${series
          .map((s) => `<th class="montant">${echapper(s.nom)}</th>`)
          .join(
            '',
          )}</tr></thead><tbody>${points.map((p) => ligne(p)).join('')}${ligne(total, true)}</tbody>`,
        styles: `.montant { text-align: right; } .dessin { margin-bottom: 16px; }
  .dessin svg { width: 100%; height: auto; print-color-adjust: exact; -webkit-print-color-adjust: exact; }`,
      });
    } catch (e) {
      message.error(messageErreur(e));
    }
  };

  return (
    <Modal open width={900} title={titre} footer={null} onCancel={surFermeture}>
      {erreur && <Alert type="error" showIcon title={erreur} />}
      {!donnees && !erreur && <Spin />}
      {donnees && (
        <Flex justify="space-between" gap={16} wrap style={{ marginBlock: 16 }}>
          <Flex gap={16} align="center" wrap>
            <Segmented
              value={onglet}
              onChange={setOnglet}
              options={proposees.map((v, value) => ({
                value,
                label: v.par === 'saison' ? `Par ${periode}` : v.onglet,
              }))}
            />
            <Flex gap={8} align="center">
              De
              <Select
                aria-label={`Première ${periode}`}
                style={{ width: 120 }}
                options={saisons}
                value={de}
                onChange={(v) => setChoix({ de: v, a: Math.max(v, a) })}
              />
              à
              <Select
                aria-label={`Dernière ${periode}`}
                style={{ width: 120 }}
                options={saisons}
                value={a}
                onChange={(v) => setChoix({ de: Math.min(v, de), a: v })}
              />
            </Flex>
          </Flex>
          <Button
            icon={ICONES.imprimer}
            disabled={!retenus.length}
            onClick={() => void imprimerTout()}
          >
            Imprimer
          </Button>
        </Flex>
      )}
      {donnees && !retenus.length && (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Rien à montrer pour cette période"
        />
      )}
      {retenus.length > 0 && (
        <>
          <style>{`.zone-graphique:hover, .zone-graphique:focus { fill-opacity: 0.05; outline: none; }`}</style>
          <div
            ref={dessin}
            role="region"
            aria-label={titreComplet}
            style={{ overflowX: 'auto' }}
          >
            {vue?.par === 'saison' ? (
              <Colonnes points={points} series={series} unite={unite} />
            ) : (
              <Barres points={points} series={series} unite={unite} />
            )}
          </div>
          <Typography.Text type="secondary">{texteNote}</Typography.Text>
          <Table<Point>
            rowKey="nom"
            size="small"
            style={{ marginTop: 16 }}
            dataSource={points}
            scroll={{ x: 520 }}
            pagination={{ defaultPageSize: 20, hideOnSinglePage: true }}
            columns={[
              { title: colonne, dataIndex: 'nom' },
              ...series.map((s, i) => ({
                title: s.nom,
                align: 'right' as const,
                width: 150,
                render: (_: unknown, p: Point) => formater(p.valeurs[i], unite),
              })),
            ]}
            summary={() =>
              points.length > 1 && (
                <Table.Summary.Row>
                  <Table.Summary.Cell index={0}>
                    <strong>Total</strong>
                  </Table.Summary.Cell>
                  {total.valeurs.map((v, i) => (
                    <Table.Summary.Cell
                      key={series[i].nom}
                      index={i + 1}
                      align="right"
                    >
                      <strong>{texteTotal(v, i)}</strong>
                    </Table.Summary.Cell>
                  ))}
                </Table.Summary.Row>
              )
            }
          />
        </>
      )}
    </Modal>
  );
}
