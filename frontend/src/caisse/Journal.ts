import { blocEmpreinte, lireEmpreintes } from '../empreinte';
import { dateFr } from '../dates';
import { echapper, imprimer } from '../impression';
import { formaterEuros } from '../montants';
import type { Mouvement } from '../types';

/** Critères de la liste affichée, rappelés en tête du journal. */
export interface CriteresJournal {
  filtre: string;
  du: string;
  au: string;
  imputation: string;
  recherche: string;
}

const FILTRES: Record<string, string> = {
  recettes: 'recettes seulement',
  depenses: 'dépenses seulement',
  averifier: 'mouvements à vérifier seulement',
};

const cellule = (texte: string, classe = '') =>
  `<td${classe ? ` class="${classe}"` : ''}>${echapper(texte)}</td>`;

/** Somme en centimes : pas d'écart d'arrondi. */
const somme = (montants: number[]) =>
  montants.reduce((s, m) => s + Math.round(m * 100), 0) / 100;

/**
 * Journal de caisse imprimé : la liste affichée, du plus ancien au plus récent,
 * avec l'empreinte de la caisse en bas (dernier sceau de vérification).
 */
export async function imprimerJournal(
  mouvements: Mouvement[],
  criteres: CriteresJournal,
): Promise<void> {
  const { Caisse } = await lireEmpreintes();
  const liste = [...mouvements].reverse();
  const recettes = somme(
    liste.filter((m) => m.Recette).map((m) => m.MontantTTC),
  );
  const depenses = somme(
    liste.filter((m) => !m.Recette).map((m) => m.MontantTTC),
  );
  const nonVerifies = liste.filter((m) => !m.Verifie).length;
  const periode =
    criteres.du && criteres.au
      ? `du ${dateFr(criteres.du)} au ${dateFr(criteres.au)}`
      : criteres.du
        ? `à partir du ${dateFr(criteres.du)}`
        : criteres.au
          ? `jusqu'au ${dateFr(criteres.au)}`
          : '';
  const limites = [
    FILTRES[criteres.filtre],
    criteres.imputation && `imputation ${criteres.imputation}`,
    criteres.recherche && `recherche « ${criteres.recherche} »`,
  ].filter(Boolean);
  const lignes = liste
    .map(
      (m) =>
        `<tr class="ligne${m.Annulation ? ' annule' : ''}">${[
          cellule(dateFr(m.DateEmission)),
          cellule(m.PieceNumero),
          cellule(
            m.Annulation === 'inverse'
              ? `${m.Description} (annulation)`
              : m.Description,
          ),
          cellule([m.TypePaiement, m.NumeroCheque].filter(Boolean).join(' ')),
          cellule(m.CodeImputation),
          cellule(m.Recette ? formaterEuros(m.MontantTTC) : '', 'n'),
          cellule(m.Recette ? '' : formaterEuros(m.MontantTTC), 'n'),
          cellule(m.Verifie ? dateFr(m.DateVerification) : 'non'),
        ].join('')}</tr>`,
    )
    .join('');
  return imprimer({
    titre: `Journal de caisse${periode ? ` ${periode}` : ''}`,
    avant: `${
      limites.length
        ? `<p>Liste limitée : ${echapper(limites.join(', '))}.</p>`
        : ''
    }<p>${liste.length} mouvement(s). Recettes : <strong>${echapper(formaterEuros(recettes))}</strong>, dépenses : <strong>${echapper(formaterEuros(depenses))}</strong>, résultat : <strong>${echapper(formaterEuros(somme([recettes, -depenses])))}</strong> (TTC).${
      nonVerifies
        ? ` <strong>${nonVerifies} mouvement(s) non vérifié(s)</strong> : ni scellés, ni couverts par l'empreinte.`
        : ''
    }</p>`,
    tableau: `<thead><tr><th style="width:80px">Date</th><th style="width:70px">Pièce</th><th>Description</th><th>Paiement</th><th>Imputation</th><th class="n">Recette TTC</th><th class="n">Dépense TTC</th><th style="width:80px">Vérifié le</th></tr></thead><tbody>${lignes}</tbody><tfoot><tr><th colspan="5">Totaux</th><th class="n">${echapper(formaterEuros(recettes))}</th><th class="n">${echapper(formaterEuros(depenses))}</th><th></th></tr></tfoot>`,
    apres: blocEmpreinte(Caisse, 'caisse'),
    styles:
      'th, td { font-size: 11px; vertical-align: top; } .n { text-align: right; white-space: nowrap; } tr.annule td { color: #666; font-style: italic; }',
    paysage: true,
  });
}
