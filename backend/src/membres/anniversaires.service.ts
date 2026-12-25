import { Injectable } from '@nestjs/common';
import { ParametresService } from '../parametres/parametres.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  type Anniversaires,
  feteDuJour,
  prochains,
} from './anniversaires.regles';
import { aujourdhui, ecrireDate, nomComplet } from './membres.regles';

/** Fête du jour et prochain anniversaire des membres actifs (écran principal de 4D). */
@Injectable()
export class AnniversairesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
  ) {}

  async lire(): Promise<Anniversaires> {
    const jour = aujourdhui();
    const [membres, association] = await Promise.all([
      this.prisma.membres.findMany({
        // Membres actifs, comme 4D (ni sortis ni supprimés)
        where: {
          Actif: true,
          DateSortie: null,
          DateSuppression: null,
          DatedeNaissance: { not: null },
        },
        select: {
          PK_UUID: true,
          Nom: true,
          Prenom: true,
          Entreprise: true,
          DatedeNaissance: true,
        },
      }),
      this.parametres.lireAssociation(),
    ]);
    return {
      Fete: feteDuJour(jour, association.DroitLocal ?? false),
      Prochain: prochains(
        membres.map((m) => ({
          PK_UUID: m.PK_UUID,
          NomComplet: nomComplet(m),
          Naissance: ecrireDate(m.DatedeNaissance!),
        })),
        jour,
      ),
    };
  }
}
