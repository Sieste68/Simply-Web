import { COULEURS } from '../graphiques/Diagrammes';
import { FenetreGraphique } from '../graphiques/FenetreGraphique';
import type { NatureDon } from '../types';
import { libelleNature } from './libelles';

interface TotauxDons {
  DebutSaison: number;
  Saisons: {
    Annee: number;
    Particuliers: number;
    Entreprises: number;
    Nombre: number;
  }[];
  Natures: { Annee: number; Nature: string; Montant: number }[];
}

/** Dons par saison de gestion (particuliers et entreprises) et par nature (graphique par année civile dans 4D). */
export function Graphique({ surFermeture }: { surFermeture: () => void }) {
  return (
    <FenetreGraphique<TotauxDons>
      titre="Graphique des dons"
      chemin="/dons/totaux-saisons"
      note="Montants à la date de chaque don, avec ou sans reçu fiscal. Dons annulés exclus."
      surFermeture={surFermeture}
      vues={({ Saisons, Natures }) => [
        {
          par: 'saison',
          onglet: '',
          colonne: '',
          titre: 'Dons reçus',
          series: [
            { nom: 'Particuliers', couleur: COULEURS[0], genre: 'barre' },
            { nom: 'Entreprises', couleur: COULEURS[1], genre: 'barre' },
            { nom: 'Total', couleur: COULEURS[2], genre: 'tableau' },
          ],
          montants: Saisons.map((s) => ({
            annee: s.Annee,
            nom: '',
            valeurs: [
              s.Particuliers,
              s.Entreprises,
              s.Particuliers + s.Entreprises,
            ],
          })),
        },
        {
          par: 'nom',
          onglet: 'Par nature',
          colonne: 'Nature du don',
          titre: 'Dons reçus',
          series: [{ nom: 'Montant', couleur: COULEURS[0], genre: 'barre' }],
          montants: Natures.map((n) => ({
            annee: n.Annee,
            nom: n.Nature
              ? libelleNature(n.Nature as NatureDon)
              : 'Nature non précisée',
            valeurs: [n.Montant],
          })),
        },
      ]}
    />
  );
}
