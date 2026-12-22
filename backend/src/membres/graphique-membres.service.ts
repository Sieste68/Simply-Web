import { Injectable } from '@nestjs/common';
import { ParametresService } from '../parametres/parametres.service';
import { anneeSaison } from '../parametres/saison';
import { PrismaService } from '../prisma/prisma.service';
import { aujourdhui, lireDate } from './membres.regles';

/** `Annee` : année où commence la saison. */
export interface TotauxMembres {
  /** Mois du début de saison, de 1 à 12. */
  DebutSaison: number;
  /** Chaque saison de la première inscription à la saison en cours, même sans mouvement. */
  Saisons: {
    Annee: number;
    /** Inscrits pendant la saison. */
    Nouveaux: number;
    /** Sortis pendant la saison. */
    Departs: number;
    /** Membres à la fin de la saison (à ce jour pour la saison en cours). */
    Effectif: number;
  }[];
  /** Membres sans date d'inscription : non comptés. */
  SansInscription: number;
}

/**
 * Évolution du nombre de membres (graphique « membres » de 4D, par année civile) :
 * prospects exclus ; membres supprimés exclus (l'anonymisation efface leurs dates).
 */
@Injectable()
export class GraphiqueMembresService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
  ) {}

  async totaux(): Promise<TotauxMembres> {
    const [{ DebutSaison }, membres] = await Promise.all([
      this.parametres.lireOptions(),
      this.prisma.membres.findMany({
        where: { EstUnProspect: false, DateSuppression: null },
        select: { DateInscription: true, DateSortie: true },
      }),
    ]);
    const saison = (d: Date) => anneeSaison(d, DebutSaison);
    const dates = membres
      .filter((m) => m.DateInscription)
      .map((m) => ({
        entree: saison(m.DateInscription!),
        sortie: m.DateSortie ? saison(m.DateSortie) : null,
      }));
    const courante = saison(lireDate(aujourdhui())!);
    const premiere = Math.min(...dates.map((d) => d.entree), courante);
    const Saisons: TotauxMembres['Saisons'] = [];

    // Calcul direct pour chaque saison : 4D cumulait d'une année à l'autre,
    // et oubliait les membres partis avant la première année affichée.
    for (let Annee = premiere; dates.length && Annee <= courante; Annee++) {
      Saisons.push({
        Annee,
        Nouveaux: dates.filter((d) => d.entree === Annee).length,
        Departs: dates.filter((d) => d.sortie === Annee).length,
        Effectif: dates.filter(
          (d) => d.entree <= Annee && (d.sortie === null || d.sortie > Annee),
        ).length,
      });
    }

    return {
      DebutSaison,
      Saisons,
      SansInscription: membres.length - dates.length,
    };
  }
}
