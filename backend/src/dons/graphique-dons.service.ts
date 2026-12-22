import { Injectable } from '@nestjs/common';
import { ParametresService } from '../parametres/parametres.service';
import { anneeSaison } from '../parametres/saison';
import { PrismaService } from '../prisma/prisma.service';

/** Montants en euros ; `Annee` : année où commence la saison. */
export interface TotauxDons {
  /** Mois du début de saison, de 1 à 12. */
  DebutSaison: number;
  Saisons: {
    Annee: number;
    Particuliers: number;
    Entreprises: number;
    /** Nombre de dons comptés. */
    Nombre: number;
  }[];
  /** `Nature` : code de `NATURES_DON` (vide pour un don de 4D non converti). */
  Natures: { Annee: number; Nature: string; Montant: number }[];
}

/** Totaux des dons par saison de gestion, pour le graphique (4D : par année civile). */
@Injectable()
export class GraphiqueDonsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
  ) {}

  /**
   * Chaque don compte dans la saison de sa date, reçu fiscal ou non.
   * Don annulé (mouvement de caisse compensé) exclu ; don retiré : il n'existe plus.
   */
  async totaux(): Promise<TotauxDons> {
    const [{ DebutSaison }, dons] = await Promise.all([
      this.parametres.lireOptions(),
      this.prisma.$queryRaw<
        {
          DateDuDon: Date;
          Montant: { toString(): string };
          Entreprise: boolean;
          Nature: string;
        }[]
      >`
        SELECT d."DateDuDon", d."Montant", d."Entreprise",
          COALESCE(d."cerfaDon"->>'Nature', '') AS "Nature"
        FROM "Donateurs" d
        WHERE d."DateDuDon" IS NOT NULL
          AND NOT EXISTS (
            SELECT 1 FROM "Caisse" c
            WHERE c."ReglementUUID" = d."PK_UUID" AND c."AnnuleUUID" IS NOT NULL
          )`,
    ]);
    // En centimes : pas d'écart d'arrondi
    const saisons = new Map<
      number,
      { particuliers: number; entreprises: number; nombre: number }
    >();
    const natures = new Map<
      string,
      { Annee: number; Nature: string; c: number }
    >();

    for (const d of dons) {
      const Annee = anneeSaison(d.DateDuDon, DebutSaison);
      const c = Math.round(Number(d.Montant.toString()) * 100);
      const saison = saisons.get(Annee) ?? {
        particuliers: 0,
        entreprises: 0,
        nombre: 0,
      };

      if (d.Entreprise) {
        saison.entreprises += c;
      } else {
        saison.particuliers += c;
      }

      saison.nombre++;
      saisons.set(Annee, saison);
      const cle = `${Annee} ${d.Nature}`;
      const nature = natures.get(cle) ?? { Annee, Nature: d.Nature, c: 0 };
      nature.c += c;
      natures.set(cle, nature);
    }

    return {
      DebutSaison,
      Saisons: [...saisons]
        .sort(([a], [b]) => a - b)
        .map(([Annee, s]) => ({
          Annee,
          Particuliers: s.particuliers / 100,
          Entreprises: s.entreprises / 100,
          Nombre: s.nombre,
        })),
      Natures: [...natures.values()]
        .sort((a, b) => a.Annee - b.Annee || a.Nature.localeCompare(b.Nature))
        .map(({ Annee, Nature, c }) => ({ Annee, Nature, Montant: c / 100 })),
    };
  }
}
