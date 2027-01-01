import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  cleVerrou,
  DUREE_VERROU_MS,
  type TableVerrouillable,
  verrouValide,
} from './verrous.regles';

/** Qui modifie la fiche, et depuis quand. */
export interface Detenteur {
  Initiales: string;
  Nom: string;
  /** ISO. */
  Depuis: string;
}

/** `Libre` : cet onglet tient le verrou ; sinon, `Par` le tient. */
export interface EtatVerrou {
  Libre: boolean;
  Par: Detenteur | null;
}

interface Demandeur {
  PK_UUID: string;
  Initiales: string;
  Nom: string;
  Prenom: string;
}

@Injectable()
export class VerrousService {
  constructor(private readonly prisma: PrismaService) {}

  /** Prend le verrou de la fiche pour cet onglet, ou dit qui le tient. Le reprendre renouvelle le signal. */
  async prendre(
    table: TableVerrouillable,
    id: string,
    onglet: string,
    utilisateur: Demandeur,
  ): Promise<EtatVerrou> {
    const Cle = cleVerrou(table, id);
    const maintenant = new Date();
    // Verrou expiré : tombé
    await this.prisma.xVerrous.deleteMany({
      where: {
        Cle,
        Signal: { lt: new Date(maintenant.getTime() - DUREE_VERROU_MS) },
      },
    });
    // Deux essais : la fiche fermée puis rouverte aussitôt, sa libération peut effacer la ligne entre la
    // création (sautée, la ligne existant encore) et le renouvellement ; la ligne est alors recréée
    for (let essai = 0; essai < 2; essai++) {
      // Deux onglets en même temps : un seul crée la ligne
      await this.prisma.xVerrous.createMany({
        data: [
          {
            Cle,
            Onglet: onglet,
            UtilisateurUUID: utilisateur.PK_UUID,
            Initiales: utilisateur.Initiales,
            Nom: `${utilisateur.Prenom} ${utilisateur.Nom}`.trim().slice(0, 80),
            Depuis: maintenant,
            Signal: maintenant,
          },
        ],
        skipDuplicates: true,
      });
      const { count } = await this.prisma.xVerrous.updateMany({
        where: { Cle, Onglet: onglet },
        data: { Signal: maintenant },
      });

      if (count > 0) {
        return { Libre: true, Par: null };
      }

      const Par = await this.detenteur(Cle);
      if (Par) return { Libre: false, Par };
    }

    return { Libre: false, Par: await this.detenteur(Cle) };
  }

  /** Libère le verrou de cet onglet (fiche fermée) ; rien s'il ne le tient pas. */
  async liberer(
    table: TableVerrouillable,
    id: string,
    onglet: string,
  ): Promise<void> {
    await this.prisma.xVerrous.deleteMany({
      where: { Cle: cleVerrou(table, id), Onglet: onglet },
    });
  }

  /** Administrateur : libère une fiche restée bloquée ; l'onglet qui la tenait ne peut plus enregistrer. */
  async forcer(table: TableVerrouillable, id: string): Promise<void> {
    await this.prisma.xVerrous.deleteMany({
      where: { Cle: cleVerrou(table, id) },
    });
  }

  /** Refuse (409) une modification si un autre onglet tient le verrou de la fiche. */
  async exigerLibre(
    table: TableVerrouillable,
    id: string,
    onglet: string | undefined,
  ): Promise<void> {
    const verrou = await this.prisma.xVerrous.findUnique({
      where: { Cle: cleVerrou(table, id) },
    });

    if (
      !verrou ||
      verrou.Onglet === onglet ||
      !verrouValide(verrou.Signal, new Date())
    ) {
      return;
    }

    throw new ConflictException(
      `Fiche en cours de modification par ${verrou.Nom || verrou.Initiales} : rechargez-la quand elle sera libre`,
    );
  }

  private async detenteur(Cle: string): Promise<Detenteur | null> {
    const verrou = await this.prisma.xVerrous.findUnique({ where: { Cle } });
    return verrou
      ? {
          Initiales: verrou.Initiales,
          Nom: verrou.Nom,
          Depuis: verrou.Depuis.toISOString(),
        }
      : null;
  }
}
