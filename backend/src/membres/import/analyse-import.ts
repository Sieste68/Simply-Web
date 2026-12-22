import { sansEspaces, sirenValide } from '../../parametres/parametres.regles';
import {
  capitaliserMots,
  EMAIL_REGEX,
  nettoyer,
  normaliserNom,
  normaliserPrenom,
} from '../../utilisateurs/utilisateurs.regles';
import { aujourdhui, lireDate, normaliserTelephone } from '../membres.regles';

/** Texte comparé sans casse, accents, espaces ni ponctuation. */
export function cle(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

type ChampMembre =
  | 'Nom'
  | 'Prenom'
  | 'Civilite'
  | 'Actif'
  | 'DatedeNaissance'
  | 'DateInscription'
  | 'DateSortie'
  | 'EstUnProspect'
  | 'TypeProspect'
  | 'Entreprise'
  | 'SIREN'
  | 'Licence'
  | 'DroitImage'
  | 'Assurance'
  | 'CM'
  | 'Notes';
type ChampAdresse = 'Adresse1' | 'Adresse2' | 'CP' | 'Ville' | 'Pays';
export type Champ = ChampMembre | ChampAdresse | (typeof CONTACTS)[number];

/** Une colonne par nature de contact (celles de la fiche, même ordre). */
const CONTACTS = [
  'Tél perso',
  'Tél travail',
  'Tél mobile',
  'Mail perso',
  'Mail travail',
  'Autre',
] as const;

/** Colonnes reconnues : le premier titre est celui du modèle, les autres sont acceptés aussi. */
export const COLONNES: { Champ: Champ; Titres: string[] }[] = [
  { Champ: 'Nom', Titres: ['Nom', 'Nom de famille'] },
  { Champ: 'Prenom', Titres: ['Prénom', 'Prénoms'] },
  { Champ: 'Civilite', Titres: ['Civilité', 'Sexe'] },
  { Champ: 'Actif', Titres: ['Actif'] },
  {
    Champ: 'DatedeNaissance',
    Titres: ['Date de naissance', 'Naissance', 'Né le'],
  },
  {
    Champ: 'DateInscription',
    Titres: ["Date d'inscription", 'Inscription', 'Inscrit le'],
  },
  { Champ: 'DateSortie', Titres: ['Date de sortie', 'Sortie', 'Sorti le'] },
  { Champ: 'EstUnProspect', Titres: ['Prospect'] },
  { Champ: 'TypeProspect', Titres: ['Type de prospect'] },
  {
    Champ: 'Entreprise',
    Titres: ['Entreprise', 'Dénomination', 'Raison sociale'],
  },
  { Champ: 'SIREN', Titres: ['SIREN'] },
  {
    Champ: 'Licence',
    Titres: ['Licence', 'N° de licence', 'Numéro de licence'],
  },
  { Champ: 'DroitImage', Titres: ["Droit à l'image"] },
  { Champ: 'Assurance', Titres: ['Assurance'] },
  { Champ: 'CM', Titres: ['Certificat médical', 'CM'] },
  { Champ: 'Notes', Titres: ['Notes', 'Remarques', 'Commentaire'] },
  { Champ: 'Adresse1', Titres: ['Adresse', 'Adresse 1'] },
  {
    Champ: 'Adresse2',
    Titres: ['Adresse 2', "Complément d'adresse", 'Complément'],
  },
  { Champ: 'CP', Titres: ['Code postal', 'CP'] },
  { Champ: 'Ville', Titres: ['Ville', 'Commune'] },
  { Champ: 'Pays', Titres: ['Pays'] },
  { Champ: 'Tél perso', Titres: ['Tél perso', 'Téléphone', 'Tél'] },
  {
    Champ: 'Tél mobile',
    Titres: ['Tél mobile', 'Mobile', 'Portable', 'Téléphone mobile'],
  },
  { Champ: 'Tél travail', Titres: ['Tél travail', 'Téléphone travail'] },
  {
    Champ: 'Mail perso',
    Titres: ['Mail perso', 'Mail', 'E-mail', 'Courriel', 'Adresse e-mail'],
  },
  { Champ: 'Mail travail', Titres: ['Mail travail', 'E-mail travail'] },
  { Champ: 'Autre', Titres: ['Autre', 'Autre contact'] },
];

/** Titre affiché d'un champ (celui du modèle). */
export function titre(champ: Champ): string {
  return COLONNES.find((c) => c.Champ === champ)?.Titres[0] ?? champ;
}

export interface Colonnes {
  /** Rang de la colonne pour chaque champ reconnu. */
  Rangs: Partial<Record<Champ, number>>;
  Reconnues: { Titre: string; Champ: Champ }[];
  /** Titres non reconnus : colonnes ignorées. */
  Ignorees: string[];
  /** Problème qui empêche toute lecture du fichier. */
  Erreur: string | null;
}

export function reconnaitreColonnes(titres: string[]): Colonnes {
  const index = new Map<string, Champ>(
    COLONNES.flatMap((c) => c.Titres.map((t) => [cle(t), c.Champ] as const)),
  );
  const resultat: Colonnes = {
    Rangs: {},
    Reconnues: [],
    Ignorees: [],
    Erreur: null,
  };

  titres.forEach((t, rang) => {
    const champ = index.get(cle(t));

    if (!champ) {
      if (t !== '') {
        resultat.Ignorees.push(t);
      }
      return;
    }

    if (resultat.Rangs[champ] !== undefined) {
      resultat.Erreur ??= `Deux colonnes donnent « ${titre(champ)} » : n'en garder qu'une`;
      return;
    }

    resultat.Rangs[champ] = rang;
    resultat.Reconnues.push({ Titre: t, Champ: champ });
  });

  if (
    resultat.Rangs.Nom === undefined &&
    resultat.Rangs.Entreprise === undefined
  ) {
    resultat.Erreur ??=
      'Aucune colonne « Nom » ni « Entreprise » : la première ligne doit donner les titres des colonnes';
  }

  return resultat;
}

export interface MembreLu {
  Nom: string;
  Prenom: string;
  Entreprise: string;
  Civilite?: boolean;
  Actif?: boolean;
  EstUnProspect?: boolean;
  DroitImage?: boolean;
  Assurance?: boolean;
  CM?: boolean;
  DatedeNaissance?: Date;
  DateInscription?: Date;
  DateSortie?: Date;
  TypeProspect?: string;
  SIREN?: string;
  Licence?: string;
  Notes?: string;
}

export interface AdresseLue {
  Adresse1: string;
  Adresse2: string;
  CP: string;
  Ville: string;
  Pays: string;
}

export interface LigneLue {
  Membre: MembreLu;
  Adresse: AdresseLue | null;
  Contacts: { Nature: string; Coordonnee: string }[];
  Erreurs: string[];
}

const VRAI = new Set(['oui', 'o', 'vrai', 'v', '1', 'x', 'yes', 'y', 'true']);
const FAUX = new Set(['non', 'n', 'faux', 'f', '0', 'no', 'false']);
const MONSIEUR = new Set(['m', 'mr', 'monsieur', 'h', 'homme', '1']);
const MADAME = new Set([
  'mme',
  'madame',
  'mlle',
  'mademoiselle',
  'f',
  'femme',
  '0',
]);

/**
 * Date d'un tableur : JJ/MM/AAAA (séparateur /, - ou .) ou AAAA-MM-JJ,
 * heure éventuelle ignorée. Rendue en AAAA-MM-JJ ; null si illisible.
 */
export function dateImport(texte: string): string | null {
  const sansHeure = texte.trim().replace(/[ T]\d{1,2}:\d{2}(:\d{2})?$/, '');
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(sansHeure);
  const fr = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(sansHeure);
  const parties = iso
    ? [iso[1], iso[2], iso[3]]
    : fr
      ? [fr[3], fr[2], fr[1]]
      : null;

  if (!parties) {
    return null;
  }

  const [a, m, j] = parties;
  const date = `${a}-${m.padStart(2, '0')}-${j.padStart(2, '0')}`;
  return lireDate(date) ? date : null;
}

const LONGUEURS: Partial<Record<Champ, number>> = {
  Nom: 255,
  Prenom: 255,
  Entreprise: 255,
  TypeProspect: 255,
  Licence: 255,
  Notes: 50000,
  Adresse1: 255,
  Adresse2: 255,
  CP: 10,
  Ville: 50,
  Pays: 30,
};

/** Une ligne du fichier, contrôlée et mise en forme comme une saisie à la main. */
export function lireLigne(valeurs: string[], colonnes: Colonnes): LigneLue {
  const erreurs: string[] = [];
  const brut = (champ: Champ): string => {
    const rang = colonnes.Rangs[champ];
    return rang === undefined ? '' : (valeurs[rang] ?? '').trim();
  };
  const texte = (champ: Champ, forme: (v: string) => string = nettoyer) => {
    const valeur = forme(brut(champ));
    const max = LONGUEURS[champ];

    if (max && valeur.length > max) {
      erreurs.push(`${titre(champ)} : ${max} caractères au plus`);
    }

    return valeur;
  };
  const oui = (champ: Champ, ensembleVrai = VRAI, ensembleFaux = FAUX) => {
    const valeur = brut(champ);

    if (valeur === '') {
      return undefined;
    }

    if (ensembleVrai.has(cle(valeur))) {
      return true;
    }

    if (ensembleFaux.has(cle(valeur))) {
      return false;
    }

    erreurs.push(`${titre(champ)} : « ${valeur} » n'est pas compris`);
    return undefined;
  };
  const date = (
    champ: 'DatedeNaissance' | 'DateInscription' | 'DateSortie',
  ) => {
    const valeur = brut(champ);

    if (valeur === '') {
      return undefined;
    }

    const lue = dateImport(valeur);

    if (!lue) {
      erreurs.push(
        `${titre(champ)} : « ${valeur} » n'est pas une date (JJ/MM/AAAA)`,
      );
      return undefined;
    }

    if (champ !== 'DateSortie' && lue > aujourdhui()) {
      erreurs.push(`${titre(champ)} : la date est dans le futur`);
      return undefined;
    }

    return lireDate(lue) ?? undefined;
  };
  const facultatif = (valeur: string) => (valeur === '' ? undefined : valeur);

  const membre: MembreLu = {
    Nom: texte('Nom', normaliserNom),
    Prenom: texte('Prenom', normaliserPrenom),
    Entreprise: texte('Entreprise'),
    Civilite: oui('Civilite', MONSIEUR, MADAME),
    Actif: oui('Actif'),
    EstUnProspect: oui('EstUnProspect'),
    DroitImage: oui('DroitImage'),
    Assurance: oui('Assurance'),
    CM: oui('CM'),
    DatedeNaissance: date('DatedeNaissance'),
    DateInscription: date('DateInscription'),
    DateSortie: date('DateSortie'),
    TypeProspect: facultatif(texte('TypeProspect')),
    Licence: facultatif(texte('Licence')),
    Notes: facultatif(texte('Notes', (v) => v)),
  };

  if (membre.Nom === '' && membre.Entreprise === '') {
    erreurs.push('Le nom ou l’entreprise est obligatoire');
  }

  const siren = sansEspaces(brut('SIREN'));

  if (siren !== '') {
    if (sirenValide(siren)) {
      membre.SIREN = siren;
    } else {
      erreurs.push(`SIREN : « ${siren} » n'est pas valide (9 chiffres)`);
    }
  }

  const adresse: AdresseLue = {
    Adresse1: texte('Adresse1', capitaliserMots),
    Adresse2: texte('Adresse2'),
    CP: texte('CP'),
    Ville: texte('Ville', capitaliserMots),
    Pays: texte('Pays', capitaliserMots) || 'France',
  };
  const avecAdresse = [
    adresse.Adresse1,
    adresse.Adresse2,
    adresse.CP,
    adresse.Ville,
  ].some(Boolean);

  const contacts: LigneLue['Contacts'] = [];

  for (const nature of CONTACTS) {
    const valeur = nettoyer(brut(nature));

    if (valeur === '') {
      continue;
    }

    if (nature.startsWith('Tél')) {
      const telephone = normaliserTelephone(valeur);

      if (telephone) {
        contacts.push({ Nature: nature, Coordonnee: telephone });
      } else {
        erreurs.push(
          `${nature} : « ${valeur} » n'est pas un numéro valide (à l'étranger : + et l'indicatif du pays)`,
        );
      }
    } else if (nature.startsWith('Mail')) {
      if (EMAIL_REGEX.test(valeur)) {
        contacts.push({ Nature: nature, Coordonnee: valeur.toLowerCase() });
      } else {
        erreurs.push(
          `${nature} : « ${valeur} » n'est pas une adresse e-mail valide`,
        );
      }
    } else if (valeur.length > 255) {
      erreurs.push(`${nature} : 255 caractères au plus`);
    } else {
      contacts.push({ Nature: nature, Coordonnee: valeur });
    }
  }

  return {
    Membre: membre,
    Adresse: avecAdresse ? adresse : null,
    Contacts: contacts,
    Erreurs: erreurs,
  };
}
