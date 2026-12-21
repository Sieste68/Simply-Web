import { COULEURS } from '../graphiques/Diagrammes';
import { FenetreGraphique } from '../graphiques/FenetreGraphique';

interface TotauxFactures {
  DebutSaison: number;
  Saisons: { Annee: number; Facture: number; Paye: number; Reste: number }[];
  Activites: { Annee: number; Code: string; Facture: number }[];
}

/** Factures émises : facturé, payé et reste par saison, facturé par activité. */
export function Graphique({ surFermeture }: { surFermeture: () => void }) {
  return (
    <FenetreGraphique<TotauxFactures>
      titre="Graphique des factures"
      chemin="/factures/totaux-saisons"
      note="Montants TTC, à la date d'émission de chaque facture, même payée plus tard. Brouillons, factures annulées et avoirs exclus."
      surFermeture={surFermeture}
      vues={({ Saisons, Activites }) => [
        {
          par: 'saison',
          onglet: '',
          colonne: '',
          titre: 'Factures TTC',
          series: [
            { nom: 'Facturé', couleur: COULEURS[0], genre: 'barre' },
            { nom: 'Payé', couleur: COULEURS[2], genre: 'barre' },
            { nom: 'Reste à payer', couleur: COULEURS[1], genre: 'barre' },
          ],
          montants: Saisons.map((s) => ({
            annee: s.Annee,
            nom: '',
            valeurs: [s.Facture, s.Paye, s.Reste],
          })),
        },
        {
          par: 'nom',
          onglet: 'Par activité',
          colonne: 'Activité',
          titre: 'Facturé TTC',
          series: [{ nom: 'Facturé', couleur: COULEURS[0], genre: 'barre' }],
          montants: Activites.map((a) => ({
            annee: a.Annee,
            nom: a.Code || 'Sans activité',
            valeurs: [a.Facture],
          })),
        },
      ]}
    />
  );
}
