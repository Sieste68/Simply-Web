import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as argon2 from 'argon2';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { fichePreferences } from '../preferences/preferences';
import { ChangerMotDePasseDto } from './dto/changer-mot-de-passe.dto';
import { CreerUtilisateurDto } from './dto/creer-utilisateur.dto';
import { ModifierUtilisateurDto } from './dto/modifier-utilisateur.dto';
import {
  anniversaireValide,
  normaliserNom,
  normaliserPrenom,
  nouvelUuid,
} from './utilisateurs.regles';

/** Champs renvoyés par l'API : le hash du mot de passe (Passoire) n'en fait jamais partie. */
const CHAMPS_PUBLICS = {
  PK_UUID: true,
  Initiales: true,
  Nom: true,
  Prenom: true,
  Email: true,
  Anniversaire: true,
  Mec: true,
  NomJeuneFille: true,
  Administrateur: true,
  Corrections: true,
} satisfies Prisma.XUtilisateursSelect;

export type UtilisateurPublic = Prisma.XUtilisateursGetPayload<{
  select: typeof CHAMPS_PUBLICS;
}>;

@Injectable()
export class UtilisateursService {
  constructor(private readonly prisma: PrismaService) {}

  /** Vrai tant qu'aucun utilisateur n'existe : l'interface impose alors la création du premier. */
  async premierUtilisateurNecessaire(): Promise<boolean> {
    return (await this.prisma.xUtilisateurs.count()) === 0;
  }

  /** Crée le premier utilisateur ; refusé dès qu'il en existe un. */
  async creerPremier(
    dto: CreerUtilisateurDto,
    /** Écrit dans la même transaction (acceptation des conditions d'utilisation). */
    apresCreation?: (tx: Prisma.TransactionClient) => Promise<void>,
  ): Promise<UtilisateurPublic> {
    // Route publique : contrôle préalable pour ne pas calculer un hash coûteux inutilement
    if (!(await this.premierUtilisateurNecessaire())) {
      throw new ConflictException('Le premier utilisateur existe déjà');
    }

    const data = await this.preparerCreation(dto);

    return this.prisma.$transaction(async (tx) => {
      await this.verrouillerUtilisateurs(tx);

      if ((await tx.xUtilisateurs.count()) > 0) {
        throw new ConflictException('Le premier utilisateur existe déjà');
      }

      // Le premier utilisateur est toujours administrateur
      const utilisateur = await tx.xUtilisateurs.create({
        data: { ...data, Administrateur: true },
        select: CHAMPS_PUBLICS,
      });
      await apresCreation?.(tx);
      return utilisateur;
    });
  }

  /** Utilisateur d'une session, ou null s'il n'existe plus. */
  trouver(id: string): Promise<UtilisateurPublic | null> {
    return this.prisma.xUtilisateurs.findUnique({
      where: { PK_UUID: id },
      select: CHAMPS_PUBLICS,
    });
  }

  /** Contrôle les identifiants ; null si les initiales ou le mot de passe sont faux. */
  async verifierIdentifiants(
    initiales: string,
    motDePasse: string,
  ): Promise<UtilisateurPublic | null> {
    const trouve = await this.prisma.xUtilisateurs.findFirst({
      where: { Initiales: initiales },
      select: { ...CHAMPS_PUBLICS, Passoire: true },
    });

    if (!trouve?.Passoire) {
      // Même durée que pour un utilisateur connu : ne révèle pas quelles initiales existent
      await argon2.hash(motDePasse);
      return null;
    }

    const { Passoire, ...utilisateur } = trouve;
    return (await argon2.verify(Passoire, motDePasse)) ? utilisateur : null;
  }

  lister(): Promise<UtilisateurPublic[]> {
    return this.prisma.xUtilisateurs.findMany({
      select: CHAMPS_PUBLICS,
      orderBy: [{ Nom: 'asc' }, { Prenom: 'asc' }],
    });
  }

  async lire(id: string): Promise<UtilisateurPublic> {
    const utilisateur = await this.trouver(id);

    if (!utilisateur) {
      throw new NotFoundException('Utilisateur introuvable');
    }

    return utilisateur;
  }

  async creer(dto: CreerUtilisateurDto): Promise<UtilisateurPublic> {
    const data = await this.preparerCreation(dto);

    // Comparaison insensible à la casse et aux accents grâce à l'interclassement fr_ci_ai
    const existant = await this.prisma.xUtilisateurs.findFirst({
      where: { Initiales: dto.Initiales },
      select: { PK_UUID: true },
    });

    if (existant) {
      throw new ConflictException('Ces initiales sont déjà utilisées');
    }

    try {
      return await this.prisma.xUtilisateurs.create({
        data,
        select: CHAMPS_PUBLICS,
      });
    } catch (erreur) {
      // Création simultanée des mêmes initiales
      if (
        erreur instanceof Prisma.PrismaClientKnownRequestError &&
        erreur.code === 'P2002'
      ) {
        throw new ConflictException('Ces initiales sont déjà utilisées');
      }

      throw erreur;
    }
  }

  async modifier(
    id: string,
    dto: ModifierUtilisateurDto,
  ): Promise<UtilisateurPublic> {
    await this.lire(id);
    this.verifierAnniversaire(dto.Anniversaire);

    return this.prisma.$transaction(async (tx) => {
      if (dto.Administrateur === false) {
        // Il doit toujours rester un administrateur (verrou : deux retraits croisés)
        await this.verrouillerUtilisateurs(tx);
        await this.exigerAutreAdministrateur(tx, id, 'retirer ce rôle');
      }

      return tx.xUtilisateurs.update({
        where: { PK_UUID: id },
        data: {
          Nom: dto.Nom !== undefined ? normaliserNom(dto.Nom) : undefined,
          Prenom:
            dto.Prenom !== undefined ? normaliserPrenom(dto.Prenom) : undefined,
          Email: dto.Email,
          Anniversaire: dto.Anniversaire,
          Mec: dto.Mec,
          NomJeuneFille: dto.NomJeuneFille,
          Administrateur: dto.Administrateur,
          Corrections: dto.Corrections,
        },
        select: CHAMPS_PUBLICS,
      });
    });
  }

  /** Change le mot de passe, lève le blocage et ferme les autres sessions de l'utilisateur. */
  async changerMotDePasse(
    id: string,
    dto: ChangerMotDePasseDto,
    idSessionEnCours: string,
  ): Promise<void> {
    const { Initiales } = await this.lire(id);
    this.verifierConfirmation(dto.MotDePasse, dto.Confirmation);
    const Passoire = await argon2.hash(dto.MotDePasse);

    await this.prisma.$transaction([
      this.prisma.xUtilisateurs.update({
        where: { PK_UUID: id },
        data: { Passoire },
      }),
      this.prisma.xSessions.deleteMany({
        where: { UtilisateurUUID: id, Id: { not: idSessionEnCours } },
      }),
      this.prisma.xTentatives.deleteMany({ where: { Initiales } }),
    ]);
  }

  async supprimer(id: string, idUtilisateurConnecte: string): Promise<void> {
    await this.lire(id);

    if (id === idUtilisateurConnecte) {
      throw new ConflictException(
        "Impossible de supprimer l'utilisateur connecté",
      );
    }

    try {
      await this.prisma.$transaction(async (tx) => {
        // Sans verrou, deux suppressions croisées pourraient vider la table
        // et rouvrir la création publique du premier utilisateur
        await this.verrouillerUtilisateurs(tx);

        if ((await tx.xUtilisateurs.count()) <= 1) {
          throw new ConflictException(
            'Impossible de supprimer le dernier utilisateur',
          );
        }

        await this.exigerAutreAdministrateur(tx, id, 'le supprimer');

        await tx.xUtilisateurs.delete({ where: { PK_UUID: id } });
        await tx.xSessions.deleteMany({ where: { UtilisateurUUID: id } });
        await tx.xCodes.deleteMany({ where: { UtilisateurUUID: id } });
        // Colonnes choisies pour les impressions de listes
        await tx.xData.deleteMany({ where: fichePreferences(id) });
      });
    } catch (erreur) {
      // Relation Restrict : l'utilisateur a encore des localisations (XLocalisations)
      if (erreur instanceof Prisma.PrismaClientKnownRequestError) {
        throw new ConflictException(
          'Impossible de supprimer cet utilisateur : des données y sont encore rattachées',
        );
      }

      throw erreur;
    }
  }

  /** Refuse (409) si `id` est administrateur et qu'aucun autre ne l'est. Appeler sous verrou. */
  private async exigerAutreAdministrateur(
    tx: Prisma.TransactionClient,
    id: string,
    action: string,
  ): Promise<void> {
    const vise = await tx.xUtilisateurs.findUnique({
      where: { PK_UUID: id },
      select: { Administrateur: true },
    });
    const autres = await tx.xUtilisateurs.count({
      where: { Administrateur: true, PK_UUID: { not: id } },
    });

    if (vise?.Administrateur && autres === 0) {
      throw new ConflictException(
        `C'est le dernier administrateur : impossible de ${action}. Nommez d'abord un autre administrateur.`,
      );
    }
  }

  /** Bloque les autres écritures sur XUtilisateurs jusqu'à la fin de la transaction. */
  private async verrouillerUtilisateurs(
    tx: Prisma.TransactionClient,
  ): Promise<void> {
    await tx.$executeRaw`LOCK TABLE "XUtilisateurs" IN SHARE ROW EXCLUSIVE MODE`;
  }

  private async preparerCreation(
    dto: CreerUtilisateurDto,
  ): Promise<Prisma.XUtilisateursCreateInput> {
    this.verifierConfirmation(dto.MotDePasse, dto.Confirmation);
    this.verifierAnniversaire(dto.Anniversaire);

    return {
      PK_UUID: nouvelUuid(),
      Initiales: dto.Initiales,
      Nom: normaliserNom(dto.Nom),
      Prenom: normaliserPrenom(dto.Prenom),
      Email: dto.Email,
      Passoire: await argon2.hash(dto.MotDePasse),
      Anniversaire: dto.Anniversaire ?? '',
      Mec: dto.Mec ?? false,
      NomJeuneFille: dto.NomJeuneFille ?? '',
      Administrateur: dto.Administrateur ?? false,
      Corrections: dto.Corrections ?? false,
    };
  }

  verifierConfirmation(motDePasse: string, confirmation: string): void {
    if (motDePasse !== confirmation) {
      throw new BadRequestException(
        'Le mot de passe et sa confirmation sont différents',
      );
    }
  }

  private verifierAnniversaire(anniversaire: string | undefined): void {
    if (anniversaire !== undefined && !anniversaireValide(anniversaire)) {
      throw new BadRequestException(
        "L'anniversaire n'est pas une date valide (JJMM)",
      );
    }
  }
}
