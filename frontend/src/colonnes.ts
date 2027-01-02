import { enEuros, telechargerCsv, type ValeurCsv } from './csv';
import { echapper, imprimer } from './impression';

/** Listes dont l'utilisateur choisit les colonnes (même nom côté serveur, `/preferences/colonnes/:liste`). */
export type ListeColonnes =
  | 'membres'
  | 'prospects'
  | 'factures'
  | 'activites'
  | 'caisse'
  | 'ecranMembres'
  | 'ecranProspects'
  | 'ecranFactures'
  | 'ecranDevis'
  | 'ecranActivites'
  | 'ecranCaisse'
  | 'ecranDons'
  | 'ecranBureau'
  | 'ecranUtilisateurs';

/** Colonne possible d'une liste imprimée ou exportée (ListeStandard de 4D : colonnes au choix). */
export interface Colonne<T> {
  cle: string;
  titre: string;
  /** Valeur exportée. */
  csv: (ligne: T) => ValeurCsv;
  /** Contenu imprimé, déjà échappé ; à défaut, la valeur exportée en texte. */
  html?: (ligne: T) => string;
  centre?: boolean;
  /** Montant en euros : aligné à droite, total imprimé en bas. */
  montant?: (ligne: T) => number | null;
  /** Imprimée seulement (case à remplir à la main). */
  sansExport?: boolean;
}

/** Titre d'une liste imprimée : nom, puis filtre et recherche. */
export const titreListe = (
  nom: string,
  criteres: (string | false | null | undefined)[],
) => [nom, criteres.filter(Boolean).join(', ')].filter(Boolean).join(' : ');

/** Coche imprimée d'une information oui / non. */
export const coche = (oui: boolean) => (oui ? '✔' : '');

const texte = (v: ValeurCsv) =>
  v === null || v === undefined
    ? ''
    : typeof v === 'boolean'
      ? coche(v)
      : echapper(String(v));

const euros = (v: number) =>
  v.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });

/** Colonne d'un montant en euros (export : nombre avec « € », comme les autres exports). */
export const colonneMontant = <T>(
  cle: string,
  titre: string,
  montant: (ligne: T) => number | null,
): Colonne<T> => ({
  cle,
  titre,
  montant,
  csv: (l) => {
    const v = montant(l);
    return v === null ? '' : enEuros(v);
  },
  html: (l) => {
    const v = montant(l);
    return v === null ? '' : euros(v);
  },
});

/** Colonnes connues, dans l'ordre donné (une clé disparue d'une version à l'autre est ignorée). */
export const colonnesDe = <T>(catalogue: Colonne<T>[], cles: string[]) =>
  cles.flatMap((c) => catalogue.filter((x) => x.cle === c));

/** Export CSV des colonnes choisies. */
export function exporterColonnes<T>(
  fichier: string,
  lignes: T[],
  catalogue: Colonne<T>[],
  cles: string[],
): void {
  const colonnes = colonnesDe(catalogue, cles).filter((c) => !c.sansExport);
  telechargerCsv(
    fichier,
    colonnes.map((c) => c.titre),
    lignes.map((l) => colonnes.map((c) => c.csv(l))),
  );
}

/** Liste imprimée avec les colonnes choisies : paysage au-delà de 6 colonnes, total des montants en bas. */
export function imprimerColonnes<T>({
  titre,
  lignes,
  catalogue,
  cles,
  compte,
  styles = '',
}: {
  titre: string;
  lignes: T[];
  catalogue: Colonne<T>[];
  cles: string[];
  /** Phrase au-dessus du tableau : « 12 fiches ». */
  compte: string;
  styles?: string;
}): Promise<void> {
  const colonnes = colonnesDe(catalogue, cles);
  const classe = (c: Colonne<T>) =>
    c.montant ? ' class="droite"' : c.centre ? ' class="centre"' : '';
  const corps = lignes
    .map(
      (l) =>
        `<tr class="ligne">${colonnes
          .map(
            (c) =>
              `<td${classe(c)}>${c.html ? c.html(l) : texte(c.csv(l))}</td>`,
          )
          .join('')}</tr>`,
    )
    .join('');
  const avecTotal = colonnes.some((c) => c.montant);
  const total = avecTotal
    ? `<tfoot><tr>${colonnes
        .map((c, i) => {
          if (c.montant) {
            // Somme en centimes : pas d'erreur d'arrondi
            const centimes = lignes.reduce(
              (s, l) => s + Math.round((c.montant!(l) ?? 0) * 100),
              0,
            );
            return `<th class="droite">${euros(centimes / 100)}</th>`;
          }
          return i === 0 ? '<th>Total</th>' : '<th></th>';
        })
        .join('')}</tr></tfoot>`
    : '';
  return imprimer({
    titre,
    paysage: colonnes.length > 6,
    avant: `<p class="petit">${echapper(compte)}</p>`,
    styles: `.petit { font-size: 11px; color: #555; } .centre { text-align: center; } .droite { text-align: right; white-space: nowrap; }
td { font-size: 12px; vertical-align: top; } tfoot th { font-size: 12px; } ${styles}`,
    tableau: `<thead><tr>${colonnes.map((c) => `<th${classe(c)}>${echapper(c.titre)}</th>`).join('')}</tr></thead><tbody>${corps}</tbody>${total}`,
  });
}
