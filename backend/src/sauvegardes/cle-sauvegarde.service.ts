import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { aujourdhui, ecrireDate, lireDate } from '../membres/membres.regles';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import type { ClePriveeChiffree, PaireCles } from './cles';
import { creerPaire, ouvrirPrivee, PHRASE_MIN, PhraseIncorrecte } from './cles';

/**
 * Fiche XData des clés de sauvegarde : `XObjet` = clé publique et clé privée enfermée par la phrase secrète,
 * `XDate` et `XAlpha` = création. La phrase n'est jamais gardée.
 */
const FICHE = { XNom: 'Sauvegardes', XType: 'Sécurité' };

export interface EtatCleSauvegarde {
  Active: boolean;
  Date: string | null;
  Par: string;
  /** Désigne la paire de clés : la même apparaît dans chaque sauvegarde. */
  Empreinte: string;
}

/**
 * Clés des sauvegardes (décidé le 22/12/2026 : « phrase + paire de clés ») : le serveur ne garde que ce qui
 * chiffre ; seule la phrase secrète, choisie une fois par l'association et gardée hors du serveur, permet de lire.
 */
@Injectable()
export class CleSauvegardeService {
  constructor(private readonly prisma: PrismaService) {}

  async etat(): Promise<EtatCleSauvegarde> {
    const fiche = await this.fiche();
    return {
      Active: !!fiche,
      Date: fiche?.XDate ? ecrireDate(fiche.XDate) : null,
      Par: fiche?.XAlpha ?? '',
      Empreinte: lirePaire(fiche?.XObjet)?.Empreinte ?? '',
    };
  }

  /** Paire de clés, ou null tant que la phrase n'a pas été choisie. */
  async paire(): Promise<PaireCles | null> {
    return lirePaire((await this.fiche())?.XObjet);
  }

  /** Une seule fois : changer de phrase rendrait les anciennes sauvegardes illisibles avec la nouvelle. */
  async creer(phrase: string, par: string): Promise<EtatCleSauvegarde> {
    if (phrase.trim().length < PHRASE_MIN) {
      throw new BadRequestException(
        `La phrase secrète doit compter au moins ${PHRASE_MIN} caractères`,
      );
    }

    const paire = await creerPaire(phrase);
    await this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('Sauvegardes/cle'))`;

      if (
        await tx.xData.findFirst({ where: FICHE, select: { PK_UUID: true } })
      ) {
        throw new ConflictException(
          'La phrase secrète des sauvegardes est déjà choisie',
        );
      }

      await tx.xData.create({
        data: {
          PK_UUID: nouvelUuid(),
          ...FICHE,
          XObjet: { ...paire, Privee: { ...paire.Privee } },
          XDate: lireDate(aujourdhui()),
          XAlpha: par,
        },
      });
    });
    return this.etat();
  }

  /** Vrai si la phrase ouvre la clé privée (pour s'assurer qu'on s'en souvient). */
  async verifier(phrase: string): Promise<boolean> {
    const paire = await this.paire();

    if (!paire) {
      throw new ConflictException(
        "La phrase secrète des sauvegardes n'est pas encore choisie",
      );
    }

    try {
      await ouvrirPrivee(paire.Privee, phrase);
      return true;
    } catch (erreur) {
      if (erreur instanceof PhraseIncorrecte) return false;
      throw erreur;
    }
  }

  private fiche() {
    return this.prisma.xData.findFirst({
      where: FICHE,
      orderBy: { PK_UUID: 'asc' },
    });
  }
}

function lirePaire(objet: unknown): PaireCles | null {
  const o = objet as Partial<PaireCles> | null | undefined;

  if (
    !o ||
    typeof o.Publique !== 'string' ||
    typeof o.Empreinte !== 'string' ||
    !o.Privee
  ) {
    return null;
  }

  return {
    Publique: o.Publique,
    Empreinte: o.Empreinte,
    Privee: o.Privee as ClePriveeChiffree,
  };
}
