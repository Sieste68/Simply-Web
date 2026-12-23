import { Injectable, Logger } from '@nestjs/common';
import {
  comparerVersions,
  lireVersion,
  plusRecente,
  versionInstallee,
} from './version.regles';

/** Registre public de l'image : lu sans identifiant. */
const REGISTRE = 'https://ghcr.io';
const DEPOT = 'sieste68/simply-asso-web';

/** Résultat gardé en mémoire : une lecture du registre par jour au plus (une heure après un échec). */
const DUREE_SUCCES = 24 * 3_600_000;
const DUREE_ECHEC = 3_600_000;

export interface EtatVersion {
  /** Version de cette installation ; « dev » hors de l'image Docker. */
  Installee: string;
  /** Plus récente publiée ; null si inconnue (pas encore lue, sans Internet, vérification coupée). */
  Derniere: string | null;
  /** Vrai si `Derniere` est plus récente que `Installee`. */
  Nouvelle: boolean;
  /** Vrai si la nouvelle version change le premier nombre : le fichier compose doit changer (note de version). */
  ChangementMajeur: boolean;
  /** Date de la dernière lecture réussie du registre (ISO) ; null : jamais. */
  VerifieeLe: string | null;
  /** Vérification coupée par VERIFICATION_MISES_A_JOUR=non (ou pendant les tests). */
  Coupee: boolean;
}

/**
 * Cherche sur le registre public de GitHub si une version plus récente de Simply Asso Web est publiée.
 * Rien n'est envoyé : seule la liste publique des versions est lue (comme lors du téléchargement de l'image).
 * Sans Internet, rien ne bloque.
 */
@Injectable()
export class VersionService {
  private readonly journal = new Logger(VersionService.name);
  private derniere: string | null = null;
  private verifieeLe: string | null = null;
  private prochaineLecture = 0;
  private enCours?: Promise<void>;

  private coupee(): boolean {
    return (
      process.env.NODE_ENV === 'test' ||
      process.env.VERIFICATION_MISES_A_JOUR === 'non'
    );
  }

  /** Version installée et dernier résultat connu, sans lire le registre. */
  etat(): EtatVersion {
    const Installee = versionInstallee();
    const installee = lireVersion(Installee);
    const derniere = this.derniere ? lireVersion(this.derniere) : null;
    const Nouvelle =
      !!installee && !!derniere && comparerVersions(derniere, installee) > 0;

    return {
      Installee,
      Derniere: this.derniere,
      Nouvelle,
      ChangementMajeur: Nouvelle && derniere![0] !== installee![0],
      VerifieeLe: this.verifieeLe,
      Coupee: this.coupee(),
    };
  }

  /** Lit le registre si le dernier résultat est trop ancien (ou si `forcer`), puis renvoie l'état. */
  async verifier(forcer = false): Promise<EtatVersion> {
    if (!this.coupee() && (forcer || Date.now() >= this.prochaineLecture)) {
      this.enCours ??= this.lireRegistre().finally(() => {
        this.enCours = undefined;
      });
      await this.enCours;
    }

    return this.etat();
  }

  private async lireRegistre(): Promise<void> {
    try {
      const options = {
        signal: AbortSignal.timeout(10_000),
        headers: { 'User-Agent': 'Simply Asso Web' },
      };
      // Jeton anonyme du registre (paquet public)
      const reponseJeton = await fetch(
        `${REGISTRE}/token?scope=repository:${DEPOT}:pull`,
        options,
      );

      if (!reponseJeton.ok) {
        throw new Error(`jeton : réponse ${reponseJeton.status}`);
      }

      const { token } = (await reponseJeton.json()) as { token?: string };
      const reponse = await fetch(`${REGISTRE}/v2/${DEPOT}/tags/list`, {
        ...options,
        headers: { ...options.headers, Authorization: `Bearer ${token}` },
      });

      if (!reponse.ok) {
        throw new Error(`liste des versions : réponse ${reponse.status}`);
      }

      const { tags } = (await reponse.json()) as { tags?: string[] };
      this.derniere = plusRecente(tags ?? []);
      this.verifieeLe = new Date().toISOString();
      this.prochaineLecture = Date.now() + DUREE_SUCCES;
    } catch (erreur) {
      this.prochaineLecture = Date.now() + DUREE_ECHEC;
      this.journal.warn(
        `Recherche d'une nouvelle version impossible : ${erreur instanceof Error ? erreur.message : String(erreur)}`,
      );
    }
  }
}
