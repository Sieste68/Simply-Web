import { Tooltip } from 'antd';
import type { ReactElement } from 'react';
import { formaterEuros } from '../montants';
import type { Point } from './regrouper';

export interface Serie {
  nom: string;
  couleur: string;
  /** `tableau` : montrée au survol et dans le tableau, pas dessinée. */
  genre: 'barre' | 'courbe' | 'tableau';
  /** Vrai : pas de total (un effectif ne s'additionne pas d'une saison à l'autre). */
  sansTotal?: boolean;
}

/** Ce que comptent les valeurs : des euros (par défaut) ou un nombre (de membres…). */
export type Unite = 'euros' | 'nombre';

const nombre = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });

/** Valeur en clair selon son unité. */
export const formater = (v: number, unite: Unite = 'euros') =>
  unite === 'euros' ? formaterEuros(v) : nombre.format(v);

/** Couleurs distinguables aussi en cas de daltonisme (palette contrôlée), à prendre dans cet ordre. */
export const COULEURS = ['#257de0', '#f47230', '#00b894'] as const;

const LARGEUR = 850;
const ENCRE = '#191919';
const ENCRE_2 = '#666666';
const GRILLE = '#e7e7e7';
const AXE = '#c2c2c2';
const TEXTE = { fontFamily: 'system-ui, sans-serif', fontSize: 12 };

const court = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });

/** Séries d'un genre, avec leur rang dans `Point.valeurs`. */
const choisir = (series: Serie[], genre: Serie['genre']) =>
  series.map((s, rang) => ({ ...s, rang })).filter((s) => s.genre === genre);

/** Bornes et graduations rondes (1, 2 ou 5 × 10ⁿ), zéro toujours compris ; pas entier pour un nombre. */
function graduer(valeurs: number[], unite: Unite): number[] {
  const min = Math.min(0, ...valeurs);
  const max = Math.max(0, ...valeurs);
  const brut = (max - min || 1) / 5;
  const dizaine = 10 ** Math.floor(Math.log10(brut));
  const pas = Math.max(
    [1, 2, 5, 10].find((m) => m * dizaine >= brut)! * dizaine,
    unite === 'nombre' ? 1 : 0,
  );
  const debut = Math.floor(min / pas);
  const fin = Math.ceil(max / pas);
  return Array.from(
    { length: fin - debut + 1 },
    (_, i) => Math.round((debut + i) * pas * 100) / 100,
  );
}

/** Rectangle dont seule l'extrémité opposée à la ligne de zéro est arrondie. */
function barre(
  sens: 'colonne' | 'ligne',
  position: number,
  epaisseur: number,
  zero: number,
  bout: number,
): string {
  const r = Math.min(4, Math.abs(bout - zero), epaisseur / 2);
  const recul = bout - Math.sign(bout - zero) * r;
  const fin = position + epaisseur;
  return sens === 'colonne'
    ? `M${position},${zero}V${recul}Q${position},${bout} ${position + r},${bout}H${fin - r}Q${fin},${bout} ${fin},${recul}V${zero}Z`
    : `M${zero},${position}H${recul}Q${bout},${position} ${bout},${position + r}V${fin - r}Q${bout},${fin} ${recul},${fin}H${zero}Z`;
}

function Legende({ series }: { series: Serie[] }) {
  const dessinees = series.filter((s) => s.genre !== 'tableau');

  // Une seule série : le titre suffit
  return (
    dessinees.length > 1 &&
    dessinees.map((s, i) => (
      <g key={s.nom} transform={`translate(${i * 120}, 0)`}>
        <rect y={4} width={12} height={12} rx={2} fill={s.couleur} />
        <text x={18} y={14} fill={ENCRE} style={TEXTE}>
          {s.nom}
        </text>
      </g>
    ))
  );
}

/** Tous les montants d'un point, au survol comme au clavier. */
function Zone({
  point,
  series,
  unite,
  ...cadre
}: {
  point: Point;
  series: Serie[];
  unite?: Unite;
  x: number;
  y: number;
  width: number;
  height: number;
}): ReactElement {
  return (
    <Tooltip
      trigger={['hover', 'focus']}
      title={
        <>
          <div>{point.nom}</div>
          {series.map((s, i) => (
            <div key={s.nom}>
              <strong>{formater(point.valeurs[i], unite)}</strong> {s.nom}
            </div>
          ))}
        </>
      }
    >
      <rect
        {...cadre}
        className="zone-graphique"
        fill={ENCRE}
        fillOpacity={0}
        tabIndex={0}
        role="img"
        aria-label={`${point.nom} : ${series
          .map((s, i) => `${s.nom} ${formater(point.valeurs[i], unite)}`)
          .join(', ')}`}
      />
    </Tooltip>
  );
}

interface Donnees {
  points: Point[];
  series: Serie[];
  unite?: Unite;
}

/** Libellé d'une graduation. */
const graduation = (g: number, unite: Unite) =>
  unite === 'euros' ? `${court.format(g)} €` : nombre.format(g);

/** Séries côte à côte, une courbe éventuelle par-dessus : évolution dans le temps. */
export function Colonnes({ points, series, unite = 'euros' }: Donnees) {
  const barres = choisir(series, 'barre');
  const courbes = choisir(series, 'courbe');
  const pas = Math.max(24 * barres.length + 26, (LARGEUR - 90) / points.length);
  const largeur = 90 + pas * points.length;
  const graduations = graduer(
    points.flatMap((p) =>
      [...barres, ...courbes].map((s) => p.valeurs[s.rang]),
    ),
    unite,
  );
  const min = graduations[0];
  const max = graduations.at(-1)!;
  const y = (v: number) => 40 + ((max - v) / (max - min)) * 260;
  const centre = (i: number) => 80 + pas * (i + 0.5);

  return (
    <svg
      viewBox={`0 0 ${largeur} 335`}
      style={{
        display: 'block',
        width: '100%',
        minWidth: Math.max(560, largeur * 0.66),
      }}
    >
      <Legende series={series} />
      {graduations.map((g) => (
        <g key={g}>
          <line
            x1={80}
            x2={largeur}
            y1={y(g)}
            y2={y(g)}
            stroke={g === 0 ? AXE : GRILLE}
          />
          <text
            x={72}
            y={y(g) + 4}
            textAnchor="end"
            fill={ENCRE_2}
            style={TEXTE}
          >
            {graduation(g, unite)}
          </text>
        </g>
      ))}
      {points.map((p, i) => (
        <g key={p.nom}>
          {barres.map((s, n) => (
            <path
              key={s.nom}
              d={barre(
                'colonne',
                centre(i) - barres.length * 12 + 1 + n * 24,
                22,
                y(0),
                y(p.valeurs[s.rang]),
              )}
              fill={s.couleur}
            />
          ))}
          <text
            x={centre(i)}
            y={322}
            textAnchor="middle"
            fill={ENCRE_2}
            style={TEXTE}
          >
            {p.nom}
          </text>
        </g>
      ))}
      {courbes.map((s) => (
        <g key={s.nom}>
          <polyline
            points={points
              .map((p, i) => `${centre(i)},${y(p.valeurs[s.rang])}`)
              .join(' ')}
            fill="none"
            stroke={s.couleur}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          {points.map((p, i) => (
            <circle
              key={p.nom}
              cx={centre(i)}
              cy={y(p.valeurs[s.rang])}
              r={5}
              fill={s.couleur}
              stroke="#ffffff"
              strokeWidth={2}
            />
          ))}
        </g>
      ))}
      {points.map((p, i) => (
        <Zone
          key={p.nom}
          point={p}
          series={series}
          unite={unite}
          x={centre(i) - pas / 2}
          y={30}
          width={pas}
          height={300}
        />
      ))}
    </svg>
  );
}

/** Barres horizontales, pour des noms qui peuvent être longs. */
export function Barres({ points, series, unite = 'euros' }: Donnees) {
  const barres = choisir(series, 'barre');
  const pas = 18 * barres.length + 12;
  const bas = 30 + pas * points.length;
  const graduations = graduer(
    points.flatMap((p) => barres.map((s) => p.valeurs[s.rang])),
    unite,
  );
  const min = graduations[0];
  const max = graduations.at(-1)!;
  const x = (v: number) => 200 + ((v - min) / (max - min)) * (LARGEUR - 240);

  return (
    <svg
      viewBox={`0 0 ${LARGEUR} ${bas + 25}`}
      style={{ display: 'block', width: '100%', minWidth: 560 }}
    >
      <Legende series={series} />
      {graduations.map((g) => (
        <g key={g}>
          <line
            x1={x(g)}
            x2={x(g)}
            y1={30}
            y2={bas}
            stroke={g === 0 ? AXE : GRILLE}
          />
          <text
            x={x(g)}
            y={bas + 17}
            textAnchor="middle"
            fill={ENCRE_2}
            style={TEXTE}
          >
            {graduation(g, unite)}
          </text>
        </g>
      ))}
      {points.map((p, i) => {
        const haut = 30 + pas * i;
        return (
          <g key={p.nom}>
            <text
              x={190}
              y={haut + pas / 2 + 4}
              textAnchor="end"
              fill={ENCRE}
              style={TEXTE}
            >
              {p.nom.length > 26 ? `${p.nom.slice(0, 25)}…` : p.nom}
            </text>
            {barres.map((s, n) => (
              <path
                key={s.nom}
                d={barre(
                  'ligne',
                  haut + 7 + n * 18,
                  16,
                  x(0),
                  x(p.valeurs[s.rang]),
                )}
                fill={s.couleur}
              />
            ))}
            <Zone
              point={p}
              series={series}
              unite={unite}
              x={0}
              y={haut}
              width={LARGEUR}
              height={pas}
            />
          </g>
        );
      })}
    </svg>
  );
}
