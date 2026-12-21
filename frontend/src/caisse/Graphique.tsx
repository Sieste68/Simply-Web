import { COULEURS } from '../graphiques/Diagrammes';
import type { Serie } from '../graphiques/Diagrammes';
import { FenetreGraphique } from '../graphiques/FenetreGraphique';

interface TotauxCaisse {
  DebutSaison: number;
  Totaux: { Annee: number; Code: string; Recettes: number; Depenses: number }[];
}

const RESULTAT = { nom: 'Résultat', couleur: COULEURS[2] };
const SERIES: Serie[] = [
  { nom: 'Recettes', couleur: COULEURS[0], genre: 'barre' },
  { nom: 'Dépenses', couleur: COULEURS[1], genre: 'barre' },
];

/** Recettes, dépenses et résultat, par saison ou par code d'imputation (Chart dans 4D). */
export function Graphique({ surFermeture }: { surFermeture: () => void }) {
  return (
    <FenetreGraphique<TotauxCaisse>
      titre="Graphique de la caisse"
      chemin="/caisse/totaux"
      note="Montants TTC, à la date de chaque mouvement."
      surFermeture={surFermeture}
      vues={({ Totaux }) => {
        const montants = Totaux.map((t) => ({
          annee: t.Annee,
          nom: t.Code || 'Sans imputation',
          valeurs: [t.Recettes, t.Depenses, t.Recettes - t.Depenses],
        }));
        return [
          {
            par: 'saison',
            onglet: '',
            colonne: '',
            titre: 'Recettes et dépenses TTC',
            series: [...SERIES, { ...RESULTAT, genre: 'courbe' }],
            montants,
          },
          {
            par: 'nom',
            onglet: 'Par imputation',
            colonne: "Code d'imputation",
            titre: 'Recettes et dépenses TTC',
            series: [...SERIES, { ...RESULTAT, genre: 'tableau' }],
            montants,
          },
        ];
      }}
    />
  );
}
