import { BadRequestException, Injectable } from '@nestjs/common';
import { aujourdhui, lireDate } from '../membres/membres.regles';
import type { ModifierRecusFiscauxDto } from './dto/recus-fiscaux.dto';
import { CleFiche, FichesXDataService } from './fiches-xdata.service';
import type { Precision } from './organismes';
import { PRECISIONS, TYPES_ORGANISME } from './organismes';
import type { Association } from './parametres.service';
import { ParametresService, RECUS_FISCAUX } from './parametres.service';
import type { Veille } from './veille-formulaires';
import { VeilleFormulairesService } from './veille-formulaires';

const FICHE: CleFiche = RECUS_FISCAUX;

type Saisie = {
  [K in keyof ModifierRecusFiscauxDto]: ModifierRecusFiscauxDto[K];
};

/** Qui a certifié le droit aux reçus, et quand (AAAA-MM-JJ). */
interface Confirmation {
  Par: string;
  Date: string;
}

/** `NumeroRNA` : celui de Paramètres, Association (lu seulement ici, pour les reçus et le bureau). */
type Fiche = Required<Saisie> & { Confirmation: Confirmation | null };

/** Contenu de la fiche (reprise des données 4D). */
export type FicheRecus = Fiche;

export type RecusFiscaux = Fiche & {
  /** Ce qui empêche encore de délivrer un reçu ; vide : tout est prêt. */
  Manques: string[];
  /** Suivi mensuel des modèles officiels. */
  Veille: Veille;
};

export const RECUS_PAR_DEFAUT: Fiche = {
  NumeroRNA: '',
  Pays: 'France',
  Objet: '',
  TypeOrganisme: '',
  TypeAutre: '',
  DateDecret: '',
  DatePublication: '',
  DateArrete: '',
  DateAgrement: '',
  Article200: false,
  Article978: false,
  Article238: false,
  SignataireNom: '',
  SignataireQualite: '',
  DroitConfirme: false,
  Confirmation: null,
};

const LIBELLES: Record<Precision, string> = {
  TypeAutre: "la précision du type d'organisme",
  DateDecret: 'la date du décret',
  DatePublication: 'la date de publication au Journal officiel',
  DateArrete: "la date de l'arrêté",
  DateAgrement: "la date de l'agrément",
};

/** Réglages des reçus fiscaux ; une saisie incomplète est acceptée, mais aucun reçu n'est alors possible. */
@Injectable()
export class RecusFiscauxService {
  constructor(
    private readonly fiches: FichesXDataService,
    private readonly parametres: ParametresService,
    private readonly veille: VeilleFormulairesService,
  ) {}

  async lire(): Promise<RecusFiscaux> {
    const [enregistre, association, Veille] = await Promise.all([
      this.fiches.lireObjet<Fiche>(FICHE),
      this.parametres.lireAssociation(),
      this.veille.etat(),
    ]);
    const fiche = {
      ...RECUS_PAR_DEFAUT,
      ...enregistre,
      NumeroRNA: association.NumeroRNA,
    };
    return { ...fiche, Manques: manques(fiche, association), Veille };
  }

  async modifier(dto: Saisie, par: string): Promise<RecusFiscaux> {
    const type = TYPES_ORGANISME.find((t) => t.Code === dto.TypeOrganisme);
    // Le RNA se saisit dans Paramètres, Association : l'ancien est gardé tel quel (lecture de secours)
    const { NumeroRNA: _ignore, ...reste } = dto;
    const saisie = { ...reste };

    for (const zone of PRECISIONS) {
      // Une précision qui ne concerne pas l'organisme ne doit pas être imprimée
      if (
        ![
          ...(type?.Obligatoires ?? []),
          ...(type?.Facultatives ?? []),
        ].includes(zone)
      ) {
        saisie[zone] = '';
      } else if (zone !== 'TypeAutre' && saisie[zone]) {
        if (!lireDate(saisie[zone])) {
          throw new BadRequestException("Une des dates n'existe pas");
        }

        if (saisie[zone] > aujourdhui()) {
          throw new BadRequestException('Une des dates est dans le futur');
        }
      }
    }

    if (type && !type.Particuliers && (dto.Article200 || dto.Article978)) {
      throw new BadRequestException(
        "Ce type d'organisme ne figure pas sur le reçu des particuliers",
      );
    }

    if (type?.IFI === 'non' && dto.Article978) {
      throw new BadRequestException(
        "Ce type d'organisme n'ouvre pas droit à la réduction d'IFI (article 978) : liste limitée par la loi",
      );
    }

    if (type && !type.Entreprises && dto.Article238) {
      throw new BadRequestException(
        "Ce type d'organisme ne figure pas sur le reçu des entreprises",
      );
    }

    const avant = await this.fiches.lireObjet<Fiche>(FICHE);
    // L'éligibilité dépend du type et des articles : un changement demande une nouvelle confirmation datée
    const inchange =
      avant?.Confirmation &&
      (
        ['TypeOrganisme', 'Article200', 'Article978', 'Article238'] as const
      ).every((zone) => avant[zone] === saisie[zone]);
    await this.fiches.ecrireObjet(FICHE, {
      ...saisie,
      ...(avant?.NumeroRNA === undefined ? {} : { NumeroRNA: avant.NumeroRNA }),
      Confirmation: !dto.DroitConfirme
        ? null
        : inchange
          ? avant.Confirmation
          : { Par: par, Date: aujourdhui() },
    });
    return this.lire();
  }
}

/** Mentions obligatoires des modèles officiels qui ne sont pas renseignées. */
export function manques(
  fiche: Fiche,
  a: Pick<Association, 'Nom' | 'Adresse1' | 'CP' | 'Ville' | 'SIREN'>,
): string[] {
  const type = TYPES_ORGANISME.find((t) => t.Code === fiche.TypeOrganisme);
  return [
    !a.Nom && "le nom de l'association",
    !(a.Adresse1 && a.CP && a.Ville) && "l'adresse de l'association",
    !a.SIREN &&
      !fiche.NumeroRNA &&
      'le numéro RNA ou le SIRET (Paramètres, Association)',
    !fiche.Pays && 'le pays',
    !fiche.Objet && "l'objet de l'association",
    !type && "le type d'organisme",
    ...(type?.Obligatoires ?? []).map((zone) => !fiche[zone] && LIBELLES[zone]),
    !(fiche.Article200 || fiche.Article978 || fiche.Article238) &&
      "l'article du code général des impôts",
    // Réglage enregistré avant le contrôle du 22/12/2026
    type?.IFI === 'non' &&
      fiche.Article978 &&
      "décocher l'article 978 (IFI), auquel ce type d'organisme n'ouvre pas droit",
    !fiche.SignataireNom && 'le nom du signataire',
    !fiche.SignataireQualite && 'la qualité du signataire',
    !fiche.DroitConfirme && 'la confirmation du droit aux reçus',
  ].filter((m) => m !== false);
}
