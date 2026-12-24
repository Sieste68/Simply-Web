import { Inject, Injectable, Logger } from '@nestjs/common';
import { verifierTarif, type Tarif } from './cle-licence';
import { ADRESSE_TARIF, TARIF_INTEGRE } from './editeur';
import { JETON_CLE_PUBLIQUE } from './licence.regles';

/** Résultat gardé en mémoire : une lecture par jour au plus (une heure après un échec). */
const DUREE_SUCCES = 24 * 3_600_000;
const DUREE_ECHEC = 3_600_000;
/** La commande attend le tarif au plus ce temps, puis prend celui de l'application. */
const ATTENTE_MAX = 5_000;

/** Jeton de l'adresse du tarif publié (remplacée dans les tests). */
export const JETON_ADRESSE_TARIF = Symbol('ADRESSE_TARIF');

/**
 * Tarif d'une licence : celui que l'éditeur publie dans un fichier public signé, modifiable à tout moment
 * (demande du 24/12/2026), sinon celui inscrit dans l'application. Rien n'est envoyé : le fichier est seulement
 * lu, au plus une fois par jour, comme la recherche de version ; `VERIFICATION_MISES_A_JOUR=non` coupe aussi cette
 * lecture. Un fichier faux, modifié ou plus ancien que le tarif de l'application est ignoré.
 */
@Injectable()
export class TarifService {
  private readonly journal = new Logger(TarifService.name);
  private publie: Tarif | null = null;
  private prochaineLecture = 0;
  private enCours?: Promise<void>;

  constructor(
    @Inject(JETON_CLE_PUBLIQUE) private readonly clePublique: string,
    @Inject(JETON_ADRESSE_TARIF) private readonly adresse: string,
  ) {}

  private coupee(): boolean {
    return (
      process.env.VERIFICATION_MISES_A_JOUR === 'non' ||
      (process.env.NODE_ENV === 'test' && this.adresse === ADRESSE_TARIF)
    );
  }

  /** Tarif en vigueur. */
  async actuel(): Promise<Tarif> {
    if (!this.coupee() && Date.now() >= this.prochaineLecture) {
      this.enCours ??= this.lire().finally(() => {
        this.enCours = undefined;
      });
      // Sans réponse rapide : le tarif connu sert, la lecture continue pour la fois suivante
      await Promise.race([
        this.enCours,
        new Promise((fin) => setTimeout(fin, ATTENTE_MAX).unref()),
      ]);
    }

    return this.publie && this.publie.date >= TARIF_INTEGRE.date
      ? this.publie
      : TARIF_INTEGRE;
  }

  private async lire(): Promise<void> {
    try {
      const reponse = await fetch(this.adresse, {
        signal: AbortSignal.timeout(15_000),
        headers: { Accept: 'application/json' },
      });

      if (!reponse.ok) throw new Error(`réponse ${reponse.status}`);

      const fichier = (await reponse.json()) as { tarif?: unknown };
      const tarif =
        typeof fichier?.tarif === 'string'
          ? verifierTarif(fichier.tarif, this.clePublique)
          : null;

      if (!tarif) throw new Error('fichier non signé par l’éditeur');

      this.publie = tarif;
      this.prochaineLecture = Date.now() + DUREE_SUCCES;
    } catch (erreur) {
      this.journal.warn(
        `Tarif publié illisible (${erreur instanceof Error ? erreur.message : String(erreur)}) : tarif de l'application utilisé`,
      );
      this.prochaineLecture = Date.now() + DUREE_ECHEC;
    }
  }
}
