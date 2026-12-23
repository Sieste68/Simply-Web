import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rename,
  rm,
  stat,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import {
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import type {
  OnApplicationBootstrap,
  OnApplicationShutdown,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import type { PaireCles } from './cles';
import type { EtatCleSauvegarde } from './cle-sauvegarde.service';
import { CleSauvegardeService } from './cle-sauvegarde.service';
import { aEffacer, nomAuto, REGLE } from './conservation';
import type { Manifeste } from './export';
import {
  ENTREE_CLE,
  ENTREE_MANIFESTE,
  exporterBase,
  exporterFichiers,
  TABLES_SESSIONS,
} from './export';
import { EcritureSauvegarde } from './format';

/** Fichier d'état, dans le dossier des sauvegardes (pas dans la base : le noter la modifierait). */
const ETAT = '.etat-sauvegardes.json';
/** Une sauvegarde : `*.sauvegarde` ; nom sûr pour un téléchargement. */
export const NOM_SAUVEGARDE = /^[A-Za-z0-9][A-Za-z0-9._-]*\.sauvegarde$/;
/** Contrôle de la sauvegarde automatique toutes les 15 minutes, premier 2 minutes après le démarrage. */
const INTERVALLE = 15 * 60_000;
const PREMIER = 2 * 60_000;

interface EtatFichier {
  /** Compteur de modifications de PostgreSQL au début de la dernière sauvegarde automatique. */
  Signature: string;
  Derniere: string;
  DernierFichier: string;
}

export interface Probleme {
  Date: string;
  Message: string;
}

export interface EtatSauvegardes {
  Cle: EtatCleSauvegarde;
  /** Chemin complet du dossier des sauvegardes automatiques (DOSSIER_SAUVEGARDES). */
  Dossier: string;
  Auto: boolean;
  Regle: typeof REGLE;
  /** Dernière sauvegarde automatique (ISO) ; null si aucune. */
  Derniere: string | null;
  /** Des modifications ont été faites depuis : la prochaine sauvegarde automatique les prendra. */
  Modifiee: boolean;
  Erreur: Probleme | null;
  Fichiers: { Nom: string; Taille: number; Date: string }[];
}

export type ResultatAuto =
  'faite' | 'sans-cle' | 'deja-faite' | 'inchangee' | 'en-cours' | 'erreur';

/** Sauvegardes chiffrées (demandées le 20/12/2026, faites le 22/12/2026) : base, CLE_CHIFFREMENT et fichiers. */
@Injectable()
export class SauvegardesService
  implements OnApplicationBootstrap, OnApplicationShutdown
{
  private readonly journal = new Logger('Sauvegardes');
  private minuteries: NodeJS.Timeout[] = [];
  /** Une seule sauvegarde à la fois (sur ce serveur). */
  private occupe = false;
  private erreur: Probleme | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly cles: CleSauvegardeService,
  ) {}

  dossier(): string {
    return resolve(
      this.config.get<string>('DOSSIER_SAUVEGARDES') || 'sauvegardes',
    );
  }

  dossierFichiers(): string {
    return resolve(this.config.get<string>('DOSSIER_FICHIERS') || 'fichiers');
  }

  /** `SAUVEGARDE_AUTO=non` coupe la sauvegarde automatique (tests, ou installation qui sauvegarde autrement). */
  private autoActive(): boolean {
    return this.config.get<string>('SAUVEGARDE_AUTO') !== 'non';
  }

  onApplicationBootstrap(): void {
    if (!this.autoActive()) return;
    const lancer = () => void this.auto();
    this.minuteries = [
      setTimeout(lancer, PREMIER),
      setInterval(lancer, INTERVALLE),
    ];
    this.minuteries.forEach((m) => m.unref());
  }

  onApplicationShutdown(): void {
    this.minuteries.forEach((m) => clearTimeout(m));
  }

  async etat(): Promise<EtatSauvegardes> {
    const fichier = await this.lireEtat();
    let Modifiee = false;

    try {
      Modifiee = !fichier || fichier.Signature !== (await this.signature());
    } catch {
      // Statistiques de PostgreSQL indisponibles : rien à signaler
    }

    return {
      Cle: await this.cles.etat(),
      Dossier: this.dossier(),
      Auto: this.autoActive(),
      Regle: REGLE,
      Derniere: fichier?.Derniere ?? null,
      Modifiee,
      Erreur: this.erreur,
      Fichiers: await this.fichiers(),
    };
  }

  /** Sauvegarde dans un fichier temporaire, à envoyer puis effacer par l'appelant (`effacerTemporaire`). */
  async temporaire(): Promise<{ chemin: string; nom: string }> {
    const paire = await this.exigerPaire();
    return this.exclusif(async () => {
      const date = new Date();
      const dossier = await mkdtemp(join(tmpdir(), 'simply-asso-'));
      const nom = `simply-asso-${nomAuto(date).slice(5)}`;
      const chemin = join(dossier, nom);
      await this.ecrire(chemin, paire, date);
      return { chemin, nom };
    });
  }

  /**
   * Sauvegarde de sécurité juste avant une restauration, dans le dossier (`avant-restauration-….sauvegarde`,
   * jamais effacée par la conservation). null si la phrase n'est pas choisie : aucune sauvegarde possible.
   * À appeler dans `pendantRestauration`.
   */
  async securite(): Promise<string | null> {
    const paire = await this.cles.paire();
    if (!paire) return null;
    const date = new Date();
    const dossier = this.dossier();
    await mkdir(dossier, { recursive: true, mode: 0o700 });
    const nom = await this.nomLibre(
      `avant-restauration-${nomAuto(date).slice(5)}`,
    );
    const partiel = join(dossier, `${nom}.partiel`);
    await this.ecrire(partiel, paire, date);
    await rename(partiel, join(dossier, nom));
    return nom;
  }

  /**
   * Nom encore absent du dossier : `nom`, sinon `nom-2`, `nom-3`… Deux sauvegardes de la même seconde
   * ne doivent jamais s'écraser (la seconde pourrait remplacer celle qu'on restaure).
   */
  async nomLibre(nom: string): Promise<string> {
    const racine = nom.slice(0, -'.sauvegarde'.length);

    for (let n = 1; ; n++) {
      const essai = n === 1 ? nom : `${racine}-${n}.sauvegarde`;
      if (!(await this.existe(join(this.dossier(), essai)))) return essai;
    }
  }

  /** Aucune autre sauvegarde (automatique comprise) pendant le travail donné. */
  pendantRestauration<T>(travail: () => Promise<T>): Promise<T> {
    return this.exclusif(travail);
  }

  async effacerTemporaire(chemin: string): Promise<void> {
    await rm(resolve(chemin, '..'), { recursive: true, force: true });
  }

  /** Chemin d'une sauvegarde du dossier, d'après son seul nom. */
  async chemin(nom: string): Promise<string> {
    if (!NOM_SAUVEGARDE.test(nom))
      throw new NotFoundException('Sauvegarde introuvable');
    const chemin = join(this.dossier(), nom);

    try {
      if ((await stat(chemin)).isFile()) return chemin;
    } catch {
      // introuvable
    }

    throw new NotFoundException('Sauvegarde introuvable');
  }

  /**
   * Sauvegarde automatique : au plus une par jour, et seulement si la base a été modifiée depuis la précédente
   * (ou si son fichier a disparu). `maintenant` : demandée à l'écran, sans attendre le lendemain.
   */
  async auto(maintenant = false): Promise<ResultatAuto> {
    if (this.occupe) return 'en-cours';

    try {
      const paire = await this.cles.paire();
      if (!paire) return 'sans-cle';
      const etat = await this.lireEtat();
      const date = new Date();

      if (
        !maintenant &&
        etat &&
        new Date(etat.Derniere).toDateString() === date.toDateString()
      ) {
        return 'deja-faite';
      }

      // Lue avant la copie : une saisie faite pendant la copie déclenchera la suivante
      const signature = await this.signature();

      if (
        !maintenant &&
        etat?.Signature === signature &&
        (await this.existe(join(this.dossier(), etat.DernierFichier)))
      ) {
        return 'inchangee';
      }

      const resultat = await this.exclusif(async () => {
        const dossier = this.dossier();
        await mkdir(dossier, { recursive: true, mode: 0o700 });
        const nom = nomAuto(date);
        const partiel = join(dossier, `${nom}.partiel`);
        await this.ecrire(partiel, paire, date);
        await rename(partiel, join(dossier, nom));
        await this.ecrireEtat({
          Signature: signature,
          Derniere: date.toISOString(),
          DernierFichier: nom,
        });
        await this.conserver();
        return 'faite' as const;
      });
      this.erreur = null;
      return resultat;
    } catch (erreur) {
      if (erreur instanceof ConflictException) return 'en-cours';
      const message = messageDisque(erreur);
      this.erreur = { Date: new Date().toISOString(), Message: message };
      this.journal.error(`Sauvegarde automatique impossible : ${message}`);
      return 'erreur';
    }
  }

  /** Écrit une sauvegarde complète ; le fichier partiel est effacé en cas d'échec. */
  private async ecrire(
    chemin: string,
    paire: PaireCles,
    date: Date,
  ): Promise<Manifeste> {
    const cle = this.config.getOrThrow<string>('CLE_CHIFFREMENT');
    const ecriture = EcritureSauvegarde.ouvrir(chemin, paire, date);

    try {
      await ecriture.ajouter(ENTREE_CLE, Buffer.from(cle));
      const base = await exporterBase(this.prisma, ecriture);
      const Fichiers = await exporterFichiers(this.dossierFichiers(), ecriture);
      const manifeste: Manifeste = {
        Application: 'Simply Asso Web',
        Format: 1,
        Date: date.toISOString(),
        ...base,
        Fichiers,
      };
      await ecriture.ajouter(
        ENTREE_MANIFESTE,
        Buffer.from(JSON.stringify(manifeste)),
      );
      await ecriture.fermer();
      return manifeste;
    } catch (erreur) {
      await ecriture.abandonner();
      await rm(chemin, { force: true });
      throw erreur;
    }
  }

  /** Efface les sauvegardes automatiques en trop ; un échec n'empêche pas la sauvegarde. */
  private async conserver(): Promise<void> {
    const dossier = this.dossier();

    for (const nom of aEffacer(await readdir(dossier))) {
      await rm(join(dossier, nom), { force: true }).catch((erreur: Error) =>
        this.journal.warn(`${nom} non effacée : ${erreur.message}`),
      );
    }
  }

  /** Total des lignes ajoutées, modifiées ou supprimées, d'après PostgreSQL ; tables des connexions exclues. */
  private async signature(): Promise<string> {
    const [{ total }] = await this.prisma.$queryRaw<{ total: string }[]>`
      SELECT COALESCE(SUM(n_tup_ins + n_tup_upd + n_tup_del), 0)::text AS total
      FROM pg_stat_user_tables
      WHERE schemaname = current_schema()
        AND relname <> ALL(${TABLES_SESSIONS}::text[])`;
    return total;
  }

  private async fichiers(): Promise<EtatSauvegardes['Fichiers']> {
    const dossier = this.dossier();
    let noms: string[];

    try {
      noms = await readdir(dossier);
    } catch {
      return [];
    }

    const fichiers: EtatSauvegardes['Fichiers'] = [];

    for (const nom of noms.filter((n) => NOM_SAUVEGARDE.test(n))) {
      try {
        const info = await stat(join(dossier, nom));
        if (info.isFile()) {
          fichiers.push({
            Nom: nom,
            Taille: info.size,
            Date: info.mtime.toISOString(),
          });
        }
      } catch {
        // effacé entre-temps
      }
    }

    return fichiers.sort((a, b) => b.Date.localeCompare(a.Date));
  }

  private async lireEtat(): Promise<EtatFichier | null> {
    try {
      const etat = JSON.parse(
        await readFile(join(this.dossier(), ETAT), 'utf8'),
      ) as EtatFichier;
      return typeof etat.Derniere === 'string' ? etat : null;
    } catch {
      return null;
    }
  }

  private async ecrireEtat(etat: EtatFichier): Promise<void> {
    const chemin = join(this.dossier(), ETAT);
    await writeFile(`${chemin}.tmp`, JSON.stringify(etat), { mode: 0o600 });
    await rename(`${chemin}.tmp`, chemin);
  }

  private async existe(chemin: string): Promise<boolean> {
    try {
      return (await stat(chemin)).isFile();
    } catch {
      return false;
    }
  }

  private async exigerPaire(): Promise<PaireCles> {
    const paire = await this.cles.paire();

    if (!paire) {
      throw new ConflictException(
        "Choisissez d'abord la phrase secrète des sauvegardes",
      );
    }

    return paire;
  }

  private async exclusif<T>(travail: () => Promise<T>): Promise<T> {
    if (this.occupe) {
      throw new ConflictException(
        'Une sauvegarde est déjà en cours : réessayez dans un instant',
      );
    }

    this.occupe = true;

    try {
      return await travail();
    } finally {
      this.occupe = false;
    }
  }
}

/**
 * Message d'une erreur d'écriture : un refus du système (droits d'un NAS, disque en lecture seule) est dit en clair.
 * Sur un NAS Synology, un dossier créé avec File Station peut refuser l'utilisateur du serveur : voir le journal
 * du conteneur « preparation ».
 */
export function messageDisque(erreur: unknown): string {
  const code = (erreur as { code?: string } | null)?.code;
  // Copie : `dest` est le fichier qui n'a pas pu être écrit (`path` est la source)
  const { path, dest } = (erreur ?? {}) as { path?: string; dest?: string };
  const chemin = dest ?? path;

  if (code === 'EACCES' || code === 'EPERM') {
    return `Le dossier refuse l'écriture (droits)${chemin ? ` : ${chemin}` : ''}. Sur un NAS, vérifiez les droits du dossier ; le journal du conteneur « preparation » l'indique au démarrage.`;
  }

  if (code === 'EROFS') {
    return `Le disque est en lecture seule${chemin ? ` : ${chemin}` : ''}.`;
  }

  if (code === 'ENOSPC') {
    return 'Le disque est plein.';
  }

  return erreur instanceof Error ? erreur.message : String(erreur);
}
