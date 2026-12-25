import { Injectable, Logger } from '@nestjs/common';
import { aujourdhui } from '../membres/membres.regles';
import { CleFiche, FichesXDataService } from './fiches-xdata.service';

/**
 * Modèles officiels suivis : le reçu imprimé reproduit ces versions.
 * `Fichier` : nom du PDF publié sur impots.gouv.fr ; il change à chaque nouvelle version.
 */
export const FORMULAIRES = [
  {
    Code: '2041-RD',
    Nom: 'reçu des particuliers (cerfa 11580*05)',
    Page: 'https://www.impots.gouv.fr/formulaire/2041-rd/recu-des-dons-et-versements-effectues-par-les-particuliers-au-titre-des-articles',
    Fichier: '2041-rd_4298',
  },
  {
    Code: '2041-MEC-SD',
    Nom: 'reçu des entreprises (cerfa 16216*03)',
    Page: 'https://www.impots.gouv.fr/formulaire/2041-mec-sd/recu-des-dons-et-versements-effectues-par-les-entreprises-au-titre-de',
    Fichier: '2041-mec-sd_4811',
  },
];

const FICHE: CleFiche = {
  XNom: 'Veille formulaires',
  XType: 'Configuration',
};

/** Une vérification par mois au plus. */
const DELAI_JOURS = 30;

/** Après un échec, nouvel essai au plus toutes les 6 heures (pas à chaque lecture). */
const DELAI_APRES_ECHEC_MS = 6 * 3_600_000;

/** Échecs continus depuis plus de 30 jours : l'association est prévenue. */
const ALERTE_ECHEC_JOURS = 30;

export interface Veille {
  /** Jour de la dernière vérification réussie, AAAA-MM-JJ ; null : jamais. */
  Date: string | null;
  /** Modèles publiés depuis la version que le logiciel imprime. */
  Changements: string[];
  /** Premier échec depuis la dernière vérification réussie, AAAA-MM-JJ (gardé dans la fiche). */
  EchecDepuis?: string;
  /** Vérification coupée par le réglage de l'installation. */
  Coupee?: boolean;
}

/** Vérification coupée : `VEILLE_FORMULAIRES=non`, `VERIFICATION_MISES_A_JOUR=non`, ou tests. */
export function veilleCoupee(env: NodeJS.ProcessEnv = process.env): boolean {
  return (
    env.NODE_ENV === 'test' ||
    env.VEILLE_FORMULAIRES === 'non' ||
    env.VERIFICATION_MISES_A_JOUR === 'non'
  );
}

/**
 * Alerte si la vérification échoue depuis plus de 30 jours (site en panne durable, ou page
 * changée de forme : le logiciel ne sait plus lire le modèle publié). Null sinon.
 */
export function alerteEchec(
  echecDepuis: string | undefined,
  jour: string,
): string | null {
  if (!echecDepuis) return null;
  const ecart = (Date.parse(jour) - Date.parse(echecDepuis)) / 86_400_000;
  if (!(ecart > ALERTE_ECHEC_JOURS)) return null;
  const [a, m, j] = echecDepuis.split('-');
  return (
    `Les modèles officiels des reçus fiscaux ne peuvent plus être vérifiés sur impots.gouv.fr depuis le ${j}/${m}/${a} ` +
    `(site injoignable ou page modifiée). Vérifiez que Simply Asso Web est à jour (Paramètres, Version) ; si cette alerte reste, signalez-la à l'éditeur.`
  );
}

/** Nom du PDF du formulaire cité par sa page, ou null si la page a changé de forme. */
export function lireFichier(page: string, code: string): string | null {
  const nom = code.toLowerCase();
  const trouve = new RegExp(`/(${nom}_\\d+)\\.pdf`, 'i').exec(page);
  return trouve ? trouve[1].toLowerCase() : null;
}

/**
 * Vérifie chaque mois, sur impots.gouv.fr, que les modèles de reçu n'ont pas changé.
 * Seules les pages publiques sont lues : rien n'est envoyé. Sans Internet, rien ne bloque.
 * Le reçu étant dessiné par le logiciel, un nouveau modèle demande une mise à jour : on alerte seulement.
 */
@Injectable()
export class VeilleFormulairesService {
  private readonly journal = new Logger(VeilleFormulairesService.name);
  private enCours?: Promise<void>;
  /** Heure du dernier échec (mémoire : un redémarrage permet un nouvel essai). */
  private dernierEchec = 0;

  constructor(private readonly fiches: FichesXDataService) {}

  /** État connu ; lance une vérification en arrière-plan si la dernière date de plus d'un mois. */
  async etat(): Promise<Veille> {
    const lu: Veille = {
      Date: null,
      Changements: [],
      ...(await this.fiches.lireObjet<Veille>(FICHE)),
    };
    const coupee = veilleCoupee();
    const limite = new Date(Date.now() - DELAI_JOURS * 86_400_000)
      .toISOString()
      .slice(0, 10);

    if (
      (!lu.Date || lu.Date < limite) &&
      !coupee &&
      Date.now() - this.dernierEchec >= DELAI_APRES_ECHEC_MS
    ) {
      if (!this.enCours) {
        this.enCours = this.verifier().finally(() => {
          this.enCours = undefined;
        });
      }
    }

    const alerte = coupee ? null : alerteEchec(lu.EchecDepuis, aujourdhui());
    return {
      Date: lu.Date,
      Changements: alerte ? [...lu.Changements, alerte] : lu.Changements,
      ...(coupee ? { Coupee: true } : {}),
    };
  }

  async verifier(): Promise<void> {
    try {
      const Changements: string[] = [];

      for (const f of FORMULAIRES) {
        const reponse = await fetch(f.Page, {
          signal: AbortSignal.timeout(15_000),
          headers: { 'User-Agent': 'Simply Asso Web' },
        });

        if (!reponse.ok) {
          throw new Error(`${f.Code} : réponse ${reponse.status}`);
        }

        const fichier = lireFichier(await reponse.text(), f.Code);

        if (!fichier) {
          throw new Error(`${f.Code} : page sans lien vers le formulaire`);
        }

        if (fichier !== f.Fichier) {
          Changements.push(
            `Nouveau modèle du ${f.Nom} publié sur impots.gouv.fr (${fichier}.pdf) : le logiciel imprime encore l'ancien. Une mise à jour de Simply Asso Web est nécessaire.`,
          );
        }
      }

      await this.fiches.ecrireObjet(FICHE, { Date: aujourdhui(), Changements });
    } catch (erreur) {
      // Date de réussite inchangée : nouvel essai dans 6 heures au plus tôt
      this.dernierEchec = Date.now();
      this.journal.warn(
        `Vérification des modèles de reçu impossible : ${erreur instanceof Error ? erreur.message : String(erreur)}`,
      );
      await this.noterEchec();
    }
  }

  /** Garde le jour du premier échec (une seule écriture par série d'échecs). */
  private async noterEchec(): Promise<void> {
    try {
      const lu = await this.fiches.lireObjet<Veille>(FICHE);
      if (lu?.EchecDepuis) return;
      await this.fiches.ecrireObjet(FICHE, {
        Date: lu?.Date ?? null,
        Changements: lu?.Changements ?? [],
        EchecDepuis: aujourdhui(),
      });
    } catch {
      // Base indisponible : rien de plus à faire, l'avertissement du journal suffit
    }
  }
}
