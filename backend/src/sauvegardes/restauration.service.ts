import { copyFile, mkdir, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import { CleSauvegardeService } from './cle-sauvegarde.service';
import { ouvrirPrivee, PhraseIncorrecte } from './cles';
import { nomAuto } from './conservation';
import { cheminFichierEnv, remplacerCleChiffrement } from './fichier-env';
import { lireEnTete, SauvegardeIllisible } from './format';
import { pause } from './pause';
import {
  etatBase,
  incompatibilite,
  RestaurationImpossible,
  restaurer,
  verifierSauvegarde,
} from './restauration';
import { messageDisque, SauvegardesService } from './sauvegardes.service';
import { LicenceService } from '../licence/licence.service';

/** Taille maximale d'une sauvegarde envoyée depuis l'ordinateur. */
export const DEPOT_MAX = 2 * 1024 ** 3;

export type EtapeRestauration =
  | 'aucune'
  | 'verification'
  | 'securite'
  | 'restauration'
  | 'terminee'
  | 'erreur';

/** État lisible sans connexion (les sessions sont effacées par la restauration) : rien de personnel. */
export interface EtatRestauration {
  Etape: EtapeRestauration;
  /** Lignes et fichiers écrits, pendant l'étape « restauration ». */
  Fait: number;
  Total: number;
  Message: string | null;
  /** Erreur survenue avant le remplacement de la base : rien n'a changé. */
  RienModifie: boolean | null;
  Resultat: {
    Lignes: number;
    Fichiers: number;
    /** Sauvegarde de sécurité faite juste avant (dans le dossier des sauvegardes), ou null. */
    Securite: string | null;
    CleRemplacee: boolean;
  } | null;
}

const AUCUNE: EtatRestauration = {
  Etape: 'aucune',
  Fait: 0,
  Total: 0,
  Message: null,
  RienModifie: null,
  Resultat: null,
};

/**
 * Restauration depuis l'écran (demandée le 23/12/2026, administrateur seulement ; change la décision du 22/12/2026).
 * Vérifie tout le fichier, met le logiciel en pause, fait une sauvegarde de sécurité, remplace la base et les fichiers,
 * reprend la clé de chiffrement de la sauvegarde si elle diffère, puis lève la pause. Tout le monde doit se reconnecter.
 */
@Injectable()
export class RestaurationService {
  private readonly journal = new Logger('Restauration');
  private etatCourant: EtatRestauration = { ...AUCUNE };

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly sauvegardes: SauvegardesService,
    private readonly cles: CleSauvegardeService,
    private readonly licence: LicenceService,
  ) {}

  etat(): EtatRestauration {
    return { ...this.etatCourant };
  }

  /** Range une sauvegarde envoyée depuis l'ordinateur dans le dossier (`depot-….sauvegarde`) ; refusée si ce n'en est pas une. */
  async deposer(temporaire: string): Promise<{ Nom: string }> {
    try {
      await lireEnTete(temporaire);
      await mkdir(this.sauvegardes.dossier(), { recursive: true, mode: 0o700 });
      const nom = await this.sauvegardes.nomLibre(
        `depot-${nomAuto(new Date()).slice(5)}`,
      );
      const partiel = join(this.sauvegardes.dossier(), `${nom}.partiel`);
      // Copie puis renommage : /tmp et le dossier des sauvegardes sont souvent sur deux disques
      await copyFile(temporaire, partiel);
      await rename(partiel, join(this.sauvegardes.dossier(), nom));
      return { Nom: nom };
    } catch (erreur) {
      if (erreur instanceof SauvegardeIllisible) {
        throw new BadRequestException(
          `Ce fichier n'est pas une sauvegarde de Simply Asso Web (${erreur.message})`,
        );
      }

      // Refus du disque (droits d'un NAS…) : dit en clair, pas « erreur du serveur »
      if ((erreur as { code?: string }).code) {
        throw new InternalServerErrorException(
          `Sauvegarde non rangée dans le dossier des sauvegardes. ${messageDisque(erreur)}`,
        );
      }

      throw erreur;
    } finally {
      await rm(temporaire, { force: true });
    }
  }

  /** Avant de confirmer : date de la sauvegarde et phrase juste (rien n'est lu au-delà de l'en-tête). */
  async controler(
    nom: string,
    phrase: string,
  ): Promise<{ Date: string; Securite: boolean }> {
    const chemin = await this.sauvegardes.chemin(nom);
    const { enTete } = await this.lireEnTete(chemin);
    await this.ouvrir(enTete.Privee, phrase);
    return {
      Date: enTete.Date,
      Securite: (await this.cles.paire()) !== null,
    };
  }

  /** Lance la restauration en arrière-plan ; l'avancement se lit avec `etat()`. */
  async lancer(
    nom: string,
    phrase: string,
    par: string,
  ): Promise<EtatRestauration> {
    if (
      ['verification', 'securite', 'restauration'].includes(
        this.etatCourant.Etape,
      )
    ) {
      throw new ConflictException('Une restauration est déjà en cours');
    }

    const chemin = await this.sauvegardes.chemin(nom);
    const { enTete } = await this.lireEnTete(chemin);
    const privee = await this.ouvrir(enTete.Privee, phrase);
    this.etatCourant = { ...AUCUNE, Etape: 'verification' };
    void this.executer(chemin, nom, privee, par);
    return this.etat();
  }

  private async executer(
    chemin: string,
    nom: string,
    privee: Awaited<ReturnType<typeof ouvrirPrivee>>,
    par: string,
  ): Promise<void> {
    let baseRemplacee = false;

    try {
      // Lecture complète, sans rien modifier : le logiciel reste utilisable
      const lecture = await verifierSauvegarde(chemin, privee);
      const refus = incompatibilite(
        await etatBase(this.prisma),
        lecture.manifeste,
        lecture.colonnes,
      );
      if (refus) throw new RestaurationImpossible(refus);

      await this.sauvegardes.pendantRestauration(async () => {
        // Pause avant la sauvegarde de sécurité : rien ne change entre les deux
        pause.active = true;
        this.etatCourant.Etape = 'securite';
        const securite = await this.sauvegardes.securite();

        this.etatCourant.Etape = 'restauration';
        // Une sauvegarde ancienne ne doit pas relancer l'essai : fiche fusionnée après la restauration
        const licenceAvant = await this.licence.lireFiche();
        const resultat = await restaurer({
          fichier: chemin,
          privee,
          prisma: this.prisma,
          lecture,
          dossierFichiers: this.sauvegardes.dossierFichiers(),
          remplacer: true,
          surAvancement: (fait, total) => {
            this.etatCourant.Fait = fait;
            this.etatCourant.Total = total;
          },
        });
        baseRemplacee = true;
        await this.licence.apresRestauration(licenceAvant);

        // La base restaurée n'est lisible qu'avec la clé de l'installation sauvegardée
        const cleRemplacee =
          lecture.cle !== this.config.get<string>('CLE_CHIFFREMENT');

        if (cleRemplacee) {
          this.config.set('CLE_CHIFFREMENT', lecture.cle);
          await remplacerCleChiffrement(cheminFichierEnv(), lecture.cle);
        }

        await this.prisma.xData.create({
          data: {
            PK_UUID: nouvelUuid(),
            XNom: 'Restauration',
            XType: 'Sécurité',
            XDate: new Date(),
            XAlpha: nom.slice(0, 255),
            XObjet: {
              Par: par,
              DateSauvegarde: lecture.enTete.Date,
              Securite: securite,
              CleRemplacee: cleRemplacee,
              Lignes: resultat.lignes,
              Fichiers: resultat.fichiers,
            },
          },
        });

        this.etatCourant = {
          ...this.etatCourant,
          Etape: 'terminee',
          Resultat: {
            Lignes: resultat.lignes,
            Fichiers: resultat.fichiers,
            Securite: securite,
            CleRemplacee: cleRemplacee,
          },
        };
        this.journal.log(
          `Sauvegarde ${nom} restaurée par ${par} : ${resultat.lignes} lignes, ${resultat.fichiers} fichiers`,
        );
      });
    } catch (erreur) {
      const message = messageDisque(erreur);
      this.journal.error(`Restauration de ${nom} impossible : ${message}`);
      this.etatCourant = {
        ...this.etatCourant,
        Etape: 'erreur',
        Message: baseRemplacee
          ? `La base a été restaurée, mais la fin a échoué : ${message}`
          : message,
        RienModifie: !baseRemplacee,
      };
    } finally {
      pause.active = false;
    }
  }

  private async lireEnTete(chemin: string) {
    try {
      return await lireEnTete(chemin);
    } catch (erreur) {
      if (erreur instanceof SauvegardeIllisible) {
        throw new BadRequestException(erreur.message);
      }

      throw erreur;
    }
  }

  private async ouvrir(
    privee: Parameters<typeof ouvrirPrivee>[0],
    phrase: string,
  ) {
    try {
      return await ouvrirPrivee(privee, phrase);
    } catch (erreur) {
      if (erreur instanceof PhraseIncorrecte) {
        throw new BadRequestException(
          'Phrase secrète incorrecte pour cette sauvegarde',
        );
      }

      throw erreur;
    }
  }
}
