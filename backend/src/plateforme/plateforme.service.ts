import {
  BadGatewayException,
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { ChiffrementService } from '../chiffrement/chiffrement.service';
import { FichesXDataService } from '../parametres/fiches-xdata.service';
import type { ModePlateforme } from './plateforme.dto';
import { ModifierPlateformeDto } from './plateforme.dto';

/** Fiche XData propre au web (absente de 4D). */
export const FICHE_PLATEFORME = {
  XNom: 'Plateforme agréée',
  XType: 'Configuration',
};

/** Contenu de XObjet : Secret y est chiffré. */
interface Reglages {
  Nom: string;
  AdresseApi: string;
  AdresseJeton: string;
  IdentifiantClient: string;
  Secret: string;
  Mode: ModePlateforme;
}

/** Réglages renvoyés par l'API : jamais le secret, même chiffré. */
export type PlateformePublique = Omit<Reglages, 'Secret'> & {
  SecretDefini: boolean;
};

export const PLATEFORME_PAR_DEFAUT: PlateformePublique = {
  Nom: '',
  AdresseApi: '',
  AdresseJeton: '',
  IdentifiantClient: '',
  Mode: 'essai',
  SecretDefini: false,
};

/** Durée maximale de l'essai de connexion. */
const DELAI_ESSAI_MS = 15_000;

/**
 * Adresse vide, ou HTTPS. HTTP seulement si PLATEFORME_HTTP_PERMIS=oui (tests : faux serveur local) :
 * le secret ne doit jamais circuler en clair.
 */
export function problemeAdresse(
  adresse: string,
  libelle: string,
): string | null {
  if (adresse === '') return null;
  let url: URL;
  try {
    url = new URL(adresse);
  } catch {
    return `${libelle} n'est pas une adresse web valide`;
  }
  if (url.username || url.password) {
    return `${libelle} ne doit pas contenir d'identifiant`;
  }
  const http = process.env.PLATEFORME_HTTP_PERMIS === 'oui';
  if (url.protocol !== 'https:' && !(http && url.protocol === 'http:')) {
    return `${libelle} doit commencer par https://`;
  }
  return null;
}

@Injectable()
export class PlateformeService {
  constructor(
    private readonly fiches: FichesXDataService,
    private readonly chiffrement: ChiffrementService,
  ) {}

  async lirePublic(): Promise<PlateformePublique> {
    const reglages = await this.lireFiche();
    return reglages ? publier(reglages) : PLATEFORME_PAR_DEFAUT;
  }

  async modifier(dto: ModifierPlateformeDto): Promise<PlateformePublique> {
    const probleme =
      problemeAdresse(dto.AdresseApi, "L'adresse de l'API") ??
      problemeAdresse(dto.AdresseJeton, "L'adresse du jeton");
    if (probleme) throw new BadRequestException(probleme);

    const ancien = await this.lireFiche();
    const reglages: Reglages = {
      Nom: dto.Nom,
      AdresseApi: dto.AdresseApi,
      AdresseJeton: dto.AdresseJeton,
      IdentifiantClient: dto.IdentifiantClient,
      Secret: this.secretAStocker(dto, ancien),
      Mode: dto.Mode,
    };
    await this.fiches.ecrireObjet(FICHE_PLATEFORME, reglages);
    return publier(reglages);
  }

  /**
   * Demande un jeton d'accès (OAuth 2, « client credentials », identifiants en HTTP Basic comme le veut la RFC 6749) :
   * rien d'autre n'est envoyé, le jeton reçu n'est ni gardé ni renvoyé.
   */
  async tester(): Promise<{ ExpireDans: number | null }> {
    const reglages = await this.lireFiche();
    if (
      !reglages?.AdresseJeton ||
      !reglages.IdentifiantClient ||
      !reglages.Secret
    ) {
      throw new BadRequestException(
        "Enregistrez d'abord l'adresse du jeton, l'identifiant client et le secret",
      );
    }
    const probleme = problemeAdresse(
      reglages.AdresseJeton,
      "L'adresse du jeton",
    );
    if (probleme) throw new BadRequestException(probleme);

    const secret = this.chiffrement.dechiffrer(reglages.Secret);
    const identifiants = Buffer.from(
      `${encodeURIComponent(reglages.IdentifiantClient)}:${encodeURIComponent(secret)}`,
    ).toString('base64');

    let reponse: Response;
    try {
      reponse = await fetch(reglages.AdresseJeton, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${identifiants}`,
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
        body: new URLSearchParams({ grant_type: 'client_credentials' }),
        redirect: 'error',
        signal: AbortSignal.timeout(DELAI_ESSAI_MS),
      });
    } catch (erreur) {
      const cause =
        erreur instanceof Error && erreur.name === 'TimeoutError'
          ? `pas de réponse en ${DELAI_ESSAI_MS / 1000} secondes`
          : erreur instanceof Error
            ? ((erreur.cause as Error | undefined)?.message ?? erreur.message)
            : String(erreur);
      throw new BadGatewayException(`Plateforme injoignable : ${cause}`);
    }

    const texte = (await reponse.text()).slice(0, 10_000);
    let corps: Record<string, unknown> = {};
    try {
      corps = JSON.parse(texte) as Record<string, unknown>;
    } catch {
      // réponse qui n'est pas du JSON : traitée plus bas
    }

    if (!reponse.ok) {
      const detail = [corps.error, corps.error_description]
        .filter((t) => typeof t === 'string' && t)
        .join(' : ')
        .slice(0, 300);
      const explication =
        reponse.status === 401 || corps.error === 'invalid_client'
          ? " L'identifiant client ou le secret est refusé."
          : reponse.status === 404
            ? " L'adresse du jeton est sans doute fausse."
            : '';
      throw new BadGatewayException(
        `La plateforme a refusé la demande (code ${reponse.status}).${explication}${detail ? `\nDétail : ${detail}` : ''}`,
      );
    }

    if (typeof corps.access_token !== 'string' || !corps.access_token) {
      throw new BadGatewayException(
        "La plateforme a répondu sans jeton d'accès : l'adresse du jeton est sans doute fausse.",
      );
    }

    return {
      ExpireDans:
        typeof corps.expires_in === 'number' ? corps.expires_in : null,
    };
  }

  private secretAStocker(
    dto: ModifierPlateformeDto,
    ancien: Reglages | null,
  ): string {
    if (dto.IdentifiantClient === '') {
      return '';
    }
    if (dto.Secret !== undefined) {
      return this.chiffrement.chiffrer(dto.Secret);
    }
    // Sinon, changer l'adresse du jeton suffirait pour se faire envoyer le secret enregistré
    if (
      ancien?.Secret &&
      ancien.AdresseJeton === dto.AdresseJeton &&
      ancien.IdentifiantClient === dto.IdentifiantClient
    ) {
      return ancien.Secret;
    }
    if (ancien?.Secret) {
      throw new BadRequestException(
        "Le secret doit être saisi à nouveau quand l'adresse du jeton ou l'identifiant client change",
      );
    }
    return '';
  }

  private async lireFiche(): Promise<Reglages | null> {
    return (await this.fiches.lireObjet<Reglages>(
      FICHE_PLATEFORME,
    )) as Reglages | null;
  }
}

function publier({ Secret, ...reste }: Reglages): PlateformePublique {
  return { ...reste, SecretDefini: Secret !== '' };
}
