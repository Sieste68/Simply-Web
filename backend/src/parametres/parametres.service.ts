import { BadRequestException, Injectable } from '@nestjs/common';
import {
  ModifierAssociationDto,
  ModifierCorrectionsDto,
  ModifierFacturationDto,
  ModifierLettresTypesDto,
  ModifierOptionsDto,
} from './dto/parametres.dto';
import { aujourdhui, lireDate } from '../membres/membres.regles';
import { CleFiche, FichesXDataService } from './fiches-xdata.service';
import {
  calculerNumTVA,
  ibanValide,
  problemeNumTVA,
  siretValide,
} from './parametres.regles';

const XType = 'Configuration';
export const ASSOCIATION: CleFiche = { XNom: 'Association', XType };
export const FACTURATION: CleFiche = { XNom: 'Facturation', XType };
export const OPTIONS: CleFiche = { XNom: 'Options', XType };
export const LETTRES_TYPES: CleFiche = { XNom: 'Lettres types', XType };
/** Option « corrections de la caisse réservées » (Contrôle des sceaux). */
export const CORRECTIONS: CleFiche = { XNom: 'Corrections', XType };
/** Fiche des reçus fiscaux : ancien emplacement du numéro RNA. */
export const RECUS_FISCAUX: CleFiche = { XNom: 'Reçus fiscaux', XType };

/** Objets simples, de même contenu que les DTO. */
type Champs<T> = { [K in keyof T]: T[K] };
type SaisieAssociation = Champs<ModifierAssociationDto>;
type FicheAssociation = Required<SaisieAssociation>;
export type Facturation = Champs<ModifierFacturationDto>;
export type Options = Champs<ModifierOptionsDto>;
export type LettresTypes = Champs<ModifierLettresTypesDto>;
export type Corrections = Champs<ModifierCorrectionsDto>;

/** SIREN : 9 premiers chiffres du SIRET, non enregistré. */
export type Association = FicheAssociation & { SIREN: string };

export const ASSOCIATION_PAR_DEFAUT: FicheAssociation = {
  Nom: '',
  Adresse1: '',
  Adresse2: '',
  CP: '',
  Ville: '',
  Email: '',
  SIRET: '',
  APE: '',
  NumTVA: '',
  NumeroRNA: '',
  DroitLocal: false,
};

export const FACTURATION_PAR_DEFAUT: Facturation = {
  Banque: '',
  IBAN: '',
  BIC: '',
  MoyenPaiement: '1',
  Penalite: '',
  Assureur: '',
  PoliceAssurance: '',
  ExonerationTVA: 'aucune',
  MotifExoneration: '261-7',
  // Taux français en vigueur (absents de 4D, où le taux se saisit sur chaque activité)
  TauxTVA: [20, 10, 5.5, 2.1, 0],
  TauxTVADefaut: 20,
  // Solde de départ de la caisse (absent de 4D) : aucun tant que la date est vide
  SoldeDepart: 0,
  DateSoldeDepart: '',
};

export const OPTIONS_PAR_DEFAUT: Options = {
  DebutSaison: 1, // année civile, comme dans 4D
  DonActif: true,
  BureauActif: true,
  DevisActif: true,
  DevisValiditeMois: 3, // comme dans 4D
  DonSansCaisse: false, // vrai à la création d'une base 4D
  PostItActifs: true,
  PostItAuDemarrage: true,
  PostItDelaiJours: 30,
  DocumentsMembres: false, // onglet Documents : prospects seulement
};

/** Réglages de l'association, en trois fiches XData au lieu de la fiche Configuration de 4D. */
@Injectable()
export class ParametresService {
  constructor(private readonly fiches: FichesXDataService) {}

  async lireAssociation(): Promise<Association> {
    const enregistre =
      await this.fiches.lireObjet<Partial<FicheAssociation>>(ASSOCIATION);
    const fiche = { ...ASSOCIATION_PAR_DEFAUT, ...enregistre };

    // RNA saisi avant le 24/12/2026 dans les reçus fiscaux : repris tant que l'Association n'en a jamais eu
    // (un RNA effacé ici, donc vide mais présent, ne fait pas revenir l'ancien)
    if (enregistre?.NumeroRNA === undefined) {
      const recus = await this.fiches.lireObjet<{ NumeroRNA?: unknown }>(
        RECUS_FISCAUX,
      );
      fiche.NumeroRNA =
        typeof recus?.NumeroRNA === 'string' ? recus.NumeroRNA : '';
    }

    return { ...fiche, SIREN: fiche.SIRET.slice(0, 9) };
  }

  async modifierAssociation(dto: SaisieAssociation): Promise<Association> {
    if (dto.SIRET !== '' && !siretValide(dto.SIRET)) {
      throw new BadRequestException("Le SIRET n'est pas valide");
    }

    const siren = dto.SIRET.slice(0, 9);
    const NumTVA = dto.NumTVA ?? (siren === '' ? '' : calculerNumTVA(siren));
    const probleme = NumTVA === '' ? null : problemeNumTVA(NumTVA, siren);

    if (probleme) {
      throw new BadRequestException(probleme);
    }

    const avant = await this.lireAssociation();
    const DroitLocal = dto.DroitLocal ?? avant.DroitLocal;
    const NumeroRNA = dto.NumeroRNA ?? avant.NumeroRNA;
    await this.fiches.ecrireObjet(ASSOCIATION, {
      ...dto,
      NumTVA,
      NumeroRNA,
      DroitLocal,
    });
    return this.lireAssociation();
  }

  async lireFacturation(): Promise<Facturation> {
    return {
      ...FACTURATION_PAR_DEFAUT,
      ...(await this.fiches.lireObjet<Facturation>(FACTURATION)),
    };
  }

  /** Virement sans IBAN : accepté ici, à refuser à l'émission de la facture, comme dans 4D. */
  async modifierFacturation(dto: Facturation): Promise<Facturation> {
    if (dto.IBAN !== '' && !ibanValide(dto.IBAN)) {
      throw new BadRequestException("L'IBAN n'est pas valide");
    }

    // Sans doublon, du plus fort au plus faible
    const TauxTVA = [...new Set(dto.TauxTVA)].sort((a, b) => b - a);

    if (!TauxTVA.includes(dto.TauxTVADefaut)) {
      throw new BadRequestException(
        'Le taux de TVA par défaut doit faire partie de la liste',
      );
    }

    // Solde de départ : absent de la requête = inchangé
    const avant = await this.lireFacturation();
    const DateSoldeDepart = dto.DateSoldeDepart ?? avant.DateSoldeDepart;
    const SoldeDepart = dto.SoldeDepart ?? avant.SoldeDepart;

    if (DateSoldeDepart) {
      if (!lireDate(DateSoldeDepart)) {
        throw new BadRequestException(
          "La date du solde de départ n'existe pas",
        );
      }

      if (DateSoldeDepart > aujourdhui()) {
        throw new BadRequestException(
          'La date du solde de départ ne peut pas être dans le futur',
        );
      }
    }

    await this.fiches.ecrireObjet(FACTURATION, {
      ...dto,
      TauxTVA,
      SoldeDepart,
      DateSoldeDepart,
    });
    return this.lireFacturation();
  }

  async lireLettresTypes(): Promise<LettresTypes> {
    return {
      MailFacture: '',
      MailDevis: '', // absent de 4D
      MailRecu: '', // absent de 4D
      ConditionsSpecifiques: '',
      MailInformation: '', // absent de 4D
      ...(await this.fiches.lireObjet<LettresTypes>(LETTRES_TYPES)),
    };
  }

  async modifierLettresTypes(dto: LettresTypes): Promise<LettresTypes> {
    // Information générale absente de la demande : gardée
    const { MailInformation } = await this.lireLettresTypes();
    await this.fiches.ecrireObjet(LETTRES_TYPES, {
      ...dto,
      MailInformation: dto.MailInformation ?? MailInformation,
    });
    return this.lireLettresTypes();
  }

  /** Absente : corrections permises à tous (comme avant l'option). */
  async lireCorrections(): Promise<Corrections> {
    return {
      Restreindre: false,
      ...(await this.fiches.lireObjet<Corrections>(CORRECTIONS)),
    };
  }

  async modifierCorrections(dto: Corrections): Promise<Corrections> {
    await this.fiches.ecrireObjet(CORRECTIONS, {
      Restreindre: dto.Restreindre,
    });
    return this.lireCorrections();
  }

  async lireOptions(): Promise<Options> {
    return {
      ...OPTIONS_PAR_DEFAUT,
      ...(await this.fiches.lireObjet<Options>(OPTIONS)),
    };
  }

  async modifierOptions(dto: Options): Promise<Options> {
    // Absent de la requête : inchangé
    const DocumentsMembres =
      dto.DocumentsMembres ?? (await this.lireOptions()).DocumentsMembres;
    await this.fiches.ecrireObjet(OPTIONS, {
      ...dto,
      DocumentsMembres,
      // Post-it désactivés : jamais affichés au démarrage
      PostItAuDemarrage: dto.PostItActifs && dto.PostItAuDemarrage,
    });
    return this.lireOptions();
  }
}
