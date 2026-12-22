import { COULEURS } from '../graphiques/Diagrammes';
import { FenetreGraphique } from '../graphiques/FenetreGraphique';

interface TotauxMembres {
  DebutSaison: number;
  Saisons: {
    Annee: number;
    Nouveaux: number;
    Departs: number;
    Effectif: number;
  }[];
  SansInscription: number;
}

/** Évolution du nombre de membres par saison de gestion (« Evolution du nombre de membres » de 4D). */
export function Graphique({ surFermeture }: { surFermeture: () => void }) {
  return (
    <FenetreGraphique<TotauxMembres>
      titre="Graphique des membres"
      chemin="/membres/totaux-saisons"
      note={({ SansInscription }) =>
        `Nouveaux : date d'inscription ; départs : date de sortie ; effectif : membres à la fin de la saison (à ce jour pour la saison en cours). Prospects et membres supprimés exclus.${
          SansInscription
            ? ` ${SansInscription} membre${SansInscription > 1 ? 's' : ''} sans date d'inscription, non compté${SansInscription > 1 ? 's' : ''}.`
            : ''
        }`
      }
      surFermeture={surFermeture}
      vues={({ Saisons }) => [
        {
          par: 'saison',
          onglet: '',
          colonne: '',
          titre: 'Membres',
          unite: 'nombre',
          series: [
            { nom: 'Nouveaux', couleur: COULEURS[0], genre: 'barre' },
            { nom: 'Départs', couleur: COULEURS[1], genre: 'barre' },
            // Un effectif ne s'additionne pas d'une saison à l'autre
            {
              nom: 'Effectif',
              couleur: COULEURS[2],
              genre: 'courbe',
              sansTotal: true,
            },
          ],
          montants: Saisons.map((s) => ({
            annee: s.Annee,
            nom: '',
            valeurs: [s.Nouveaux, s.Departs, s.Effectif],
          })),
        },
      ]}
    />
  );
}
