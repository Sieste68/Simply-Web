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

export interface Veille {
  /** Jour de la dernière vérification réussie, AAAA-MM-JJ ; null : jamais. */
  Date: string | null;
  /** Modèles publiés depuis la version que le logiciel imprime. */
  Changements: string[];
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

  constructor(private readonly fiches: FichesXDataService) {}

  /** État connu ; lance une vérification en arrière-plan si la dernière date de plus d'un mois. */
  async etat(): Promise<Veille> {
    const veille: Veille = {
      Date: null,
      Changements: [],
      ...(await this.fiches.lireObjet<Veille>(FICHE)),
    };
    const limite = new Date(Date.now() - DELAI_JOURS * 86_400_000)
      .toISOString()
      .slice(0, 10);

    if (
      (!veille.Date || veille.Date < limite) &&
      process.env.NODE_ENV !== 'test' &&
      process.env.VEILLE_FORMULAIRES !== 'non'
    ) {
      if (!this.enCours) {
        this.enCours = this.verifier().finally(() => {
          this.enCours = undefined;
        });
      }
    }

    return veille;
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
      // Nouvel essai à la prochaine lecture : la date n'a pas changé
      this.journal.warn(
        `Vérification des modèles de reçu impossible : ${erreur instanceof Error ? erreur.message : String(erreur)}`,
      );
    }
  }
}
