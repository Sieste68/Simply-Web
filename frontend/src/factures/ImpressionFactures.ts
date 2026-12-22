import { dateFr } from '../dates';
import { blocEmpreinte, lireEmpreintes } from '../empreinte';
import { echapper, imprimer } from '../impression';
import { formaterEuros } from '../montants';
import type { FactureListe } from '../types';
import { lireStatut, STATUT_ANNULEE, STATUT_EMISE, TYPES } from './statuts';
import { totalFactures, valeur } from './TableFactures';

const LIBELLES_FILTRES: Record<string, string> = {
  impayees: 'factures non payées seulement',
  avoirs: 'avoirs seulement',
};

const cellule = (texte: string, classe = '') =>
  `<td${classe ? ` class="${classe}"` : ''}>${echapper(texte)}</td>`;

/** Numéros absents de la suite `AAAA-NNNNN`, année par année (la suite repart à 1 chaque année). */
function trous(numeros: string[]): string[] {
  const manquants: string[] = [];
  let precedent: { annee: string; n: number } | undefined;

  for (const numero of numeros) {
    const [annee, rang] = numero.split('-');
    const n = Number(rang);

    if (precedent?.annee === annee) {
      for (let i = precedent.n + 1; i < n; i++) {
        manquants.push(`${annee}-${String(i).padStart(5, '0')}`);
      }
    }

    precedent = { annee, n };
  }

  return manquants;
}

/**
 * Liste des factures et avoirs émis, dans l'ordre des numéros, avec l'empreinte des factures en bas.
 * Les brouillons n'ont pas de numéro : ils ne sont pas imprimés.
 */
export async function imprimerFactures(
  factures: FactureListe[],
  criteres: { filtre: string; recherche: string },
): Promise<void> {
  const { Factures } = await lireEmpreintes();
  const emises = factures
    .filter((f) => f.Statut >= STATUT_EMISE)
    .sort((a, b) => (a.IDFacture < b.IDFacture ? -1 : 1));
  const limites = [
    LIBELLES_FILTRES[criteres.filtre],
    criteres.recherche && `recherche « ${criteres.recherche} »`,
  ].filter(Boolean);
  // Une liste limitée a forcément des numéros absents : rien à signaler
  const manquants = limites.length ? [] : trous(emises.map((f) => f.IDFacture));
  const lignes = emises
    .map(
      (f) =>
        `<tr class="ligne${f.Statut === STATUT_ANNULEE ? ' annule' : ''}">${[
          cellule(f.IDFacture),
          cellule(TYPES[f.Type] ?? ''),
          cellule(dateFr(f.DateEmission)),
          cellule(f.NomClient || 'Client supprimé'),
          cellule(lireStatut(f.Statut, f.Type).label),
          cellule(formaterEuros(valeur(f, 'HT')), 'n'),
          cellule(formaterEuros(valeur(f, 'TVA')), 'n'),
          cellule(formaterEuros(valeur(f, 'TTC')), 'n'),
          cellule(formaterEuros(valeur(f, 'Reste')), 'n'),
        ].join('')}</tr>`,
    )
    .join('');
  const total = (champ: 'HT' | 'TVA' | 'TTC' | 'Reste') =>
    `<th class="n">${echapper(formaterEuros(totalFactures(emises, champ)))}</th>`;
  return imprimer({
    titre: 'Liste des factures',
    avant: `${
      limites.length
        ? `<p>Liste limitée : ${echapper(limites.join(', '))}.</p>`
        : manquants.length
          ? `<p><strong>Numéros absents de la suite : ${echapper(manquants.join(', '))}</strong></p>`
          : '<p>Suite des numéros sans trou.</p>'
    }<p>${emises.length} facture(s) et avoir(s) émis ; avoirs en négatif.${
      factures.length > emises.length
        ? ` ${factures.length - emises.length} brouillon(s) non imprimé(s).`
        : ''
    }</p>`,
    tableau: `<thead><tr><th style="width:85px">Numéro</th><th>Type</th><th style="width:80px">Date</th><th>Client</th><th>État</th><th class="n">HT</th><th class="n">TVA</th><th class="n">TTC</th><th class="n">Reste</th></tr></thead><tbody>${lignes}</tbody><tfoot><tr><th colspan="5">Totaux</th>${total('HT')}${total('TVA')}${total('TTC')}${total('Reste')}</tr></tfoot>`,
    apres: blocEmpreinte(Factures, 'factures'),
    styles:
      'th, td { font-size: 11px; vertical-align: top; } .n { text-align: right; white-space: nowrap; } tr.annule td { color: #666; font-style: italic; }',
    paysage: true,
  });
}
