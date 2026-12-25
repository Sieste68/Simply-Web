import { Injectable } from '@nestjs/common';
import { ParametresService } from '../parametres/parametres.service';
import { anneeSaison } from '../parametres/saison';
import { PrismaService } from '../prisma/prisma.service';
import { STATUT_EMISE, TYPE_AVOIR } from './factures.regles';
import {
  CHAMPS_DEDUITE,
  deduitCentimes,
  repartir,
  resteCentimes,
  STATUT_ANNULEE,
  ttcCentimes,
} from './reglements.regles';

/** Montants TTC en euros ; `Annee` : année où commence la saison. */
export interface TotauxFactures {
  /** Mois du début de saison, de 1 à 12. */
  DebutSaison: number;
  Saisons: { Annee: number; Facture: number; Paye: number; Reste: number }[];
  /** `Code` vide : lignes saisies sans activité. */
  Activites: { Annee: number; Code: string; Facture: number }[];
}

/** Totaux des factures émises, pour le graphique (absent de 4D). */
@Injectable()
export class GraphiqueFacturesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
  ) {}

  /**
   * Chaque facture compte dans la saison de son émission, même payée plus tard.
   * Factures annulées et avoirs exclus : l'annulation est totale, ils se compensent.
   */
  async totaux(): Promise<TotauxFactures> {
    const [{ DebutSaison }, factures] = await Promise.all([
      this.parametres.lireOptions(),
      this.prisma.factures.findMany({
        where: {
          Statut: { gte: STATUT_EMISE, not: STATUT_ANNULEE },
          Type: { not: TYPE_AVOIR },
          DateEmission: { not: null },
        },
        select: {
          DateEmission: true,
          Type: true,
          Statut: true,
          TotalHT: true,
          TotalTVA: true,
          RemiseCalculee: true,
          Acompte: true,
          allReglements: { select: { Montant: true } },
          allAcomptesDeduits: { select: CHAMPS_DEDUITE },
          allLignesFactures: {
            select: {
              CodeActivite: true,
              Quantite: true,
              MontantHT: true,
              TauxTVA: true,
            },
            orderBy: { PK_UUID: 'asc' },
          },
        },
      }),
    ]);
    const saisons = new Map<number, { facture: number; reste: number }>();
    const activites = new Map<
      string,
      { Annee: number; Code: string; c: number }
    >();

    for (const f of factures) {
      const Annee = anneeSaison(f.DateEmission!, DebutSaison);
      // Facture finale : les factures d'acompte déduites sont déjà comptées, chacune à sa date
      const TTC = ttcCentimes(f) - deduitCentimes(f.allAcomptesDeduits).TTC;
      const saison = saisons.get(Annee) ?? { facture: 0, reste: 0 };
      saison.facture += TTC;
      saison.reste += resteCentimes({ ...f, oneOrigine: null });
      saisons.set(Annee, saison);

      const lignes = f.allLignesFactures;
      const parts = repartir(
        TTC,
        lignes.map(
          (l) =>
            l.Quantite *
            l.MontantHT.toNumber() *
            (1 + l.TauxTVA.toNumber() / 100),
        ),
      );

      for (const [i, { CodeActivite: Code }] of lignes.entries()) {
        const cle = `${Annee} ${Code}`;
        const activite = activites.get(cle) ?? { Annee, Code, c: 0 };
        activite.c += parts[i];
        activites.set(cle, activite);
      }
    }

    return {
      DebutSaison,
      Saisons: [...saisons]
        .sort(([a], [b]) => a - b)
        .map(([Annee, { facture, reste }]) => ({
          Annee,
          Facture: facture / 100,
          Paye: (facture - reste) / 100,
          Reste: reste / 100,
        })),
      Activites: [...activites.values()]
        .sort((a, b) => a.Annee - b.Annee || a.Code.localeCompare(b.Code, 'fr'))
        .map(({ Annee, Code, c }) => ({ Annee, Code, Facture: c / 100 })),
    };
  }
}
