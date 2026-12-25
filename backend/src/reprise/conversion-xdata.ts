import type { Prisma } from '../generated/prisma/client';
import { FICHE_INACTIVITE } from '../connexion/delai-inactivite.service';
import { FICHE_MESSAGERIE } from '../messagerie/parametres-messagerie.service';
import type { CleFiche } from '../parametres/fiches-xdata.service';
import { problemeNumTVA, siretValide } from '../parametres/parametres.regles';
import {
  ASSOCIATION,
  ASSOCIATION_PAR_DEFAUT,
  FACTURATION,
  FACTURATION_PAR_DEFAUT,
  LETTRES_TYPES,
  OPTIONS,
  OPTIONS_PAR_DEFAUT,
  RECUS_FISCAUX,
} from '../parametres/parametres.service';
import type { FicheRecus } from '../parametres/recus-fiscaux.service';
import { RECUS_PAR_DEFAUT } from '../parametres/recus-fiscaux.service';
import { texteSansStyle, TYPE_POST_IT } from '../post-it/post-it.regles';

/**
 * Reprise de la table XData de 4D (fichier xdata.json écrit par Export_XData, voir outils/reprise-4d).
 * Conversion seule, sans base : le service écrit le plan qui en sort. Décisions du 25/12/2026 :
 * réglages, logo, lettres types, inactivité et reçus fiscaux convertis ; post-it, archives de suppression
 * et sceaux 4D (« Checksum ») recopiés ; le reste (préférences d'écran, ensembles, journaux…) ignoré.
 */

/** Une fiche de l'export (champs de XData, dates en AAAA-MM-JJ ou null, heure en secondes). */
export interface Fiche4D {
  PK_UUID: string;
  XNom: string;
  XType: string;
  XDate: string | null;
  XHeure: number;
  XEntier: number;
  XValeur: number;
  XAlpha: string;
  XTexte: string;
  XTexteSup: string;
  XBool: boolean;
  XBoolSup: boolean;
  XDateSup: string | null;
  TailleBlob: number;
  XObjet: Record<string, unknown> | null;
  XImage: string | null;
  XImageSup: string | null;
  XBlob: { Nature: string } | null;
}

export interface Export4D {
  Format: string;
  Version: number;
  Le: string;
  Nombre: number;
  Anomalies: string[];
  Fiches: Fiche4D[];
}

/** Réglage du web remplacé par la valeur de 4D. */
export interface Reglage {
  Cle: CleFiche;
  Libelle: string;
  XObjet?: Record<string, unknown>;
  XEntier?: number;
}

/** Fiche XData recopiée (identifiant de 4D gardé). */
export type Ajout = Prisma.XDataCreateManyInput;

export interface Ligne {
  Libelle: string;
  Nombre: number;
  Detail?: string;
}

export interface Plan {
  Reglages: Reglage[];
  /** Chemin, dans l'export, de l'image du logo (images/….png) ; null : pas de logo. */
  Logo: string | null;
  Ajouts: Ajout[];
  Repris: Ligne[];
  Ignores: Ligne[];
  Avertissements: string[];
}

export class ExportInvalide extends Error {}

const TYPE_ARCHIVE_4D = 'Archive 4D';

/** Lit et contrôle le fichier xdata.json. */
export function lireExport(texte: string): Export4D {
  let donnees: unknown;
  try {
    donnees = JSON.parse(texte.replace(/^\uFEFF/, ''));
  } catch {
    throw new ExportInvalide("xdata.json n'est pas un fichier JSON lisible");
  }
  const e = donnees as Partial<Export4D>;
  if (e?.Format !== 'simplyasso-xdata' || e.Version !== 1) {
    throw new ExportInvalide(
      "Ce fichier n'est pas un export XData de Simply Asso (Export_XData, version 1)",
    );
  }
  if (!Array.isArray(e.Fiches) || e.Fiches.length !== e.Nombre) {
    throw new ExportInvalide(
      "L'export est incomplet : le nombre de fiches ne correspond pas",
    );
  }
  return e as Export4D;
}

const texte = (v: unknown, max = 255): string =>
  (typeof v === 'string'
    ? v
    : typeof v === 'number' || typeof v === 'boolean'
      ? String(v)
      : ''
  )
    .trim()
    .slice(0, max);

const date = (v: string | null): Date | null =>
  v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(`${v}T00:00:00Z`) : null;

/** Champs communs d'une fiche recopiée. */
function copie(f: Fiche4D, change: Partial<Ajout> = {}): Ajout {
  return {
    PK_UUID: f.PK_UUID,
    XNom: f.XNom,
    XType: f.XType,
    XDate: date(f.XDate),
    XHeure: f.XHeure || 0,
    XEntier: f.XEntier || 0,
    XValeur: f.XValeur || 0,
    XAlpha: f.XAlpha ?? '',
    XTexte: f.XTexte ?? '',
    XTexteSup: f.XTexteSup ?? '',
    XBool: !!f.XBool,
    XBoolSup: !!f.XBoolSup,
    XDateSup: date(f.XDateSup),
    TailleBlob: f.TailleBlob || 0,
    XObjet: (f.XObjet ?? undefined) as Prisma.InputJsonValue | undefined,
    ...change,
  };
}

/** Heure d'une note 4D tirée de « JJ/MM/AAAA à HH:MM:SS » si XHeure est vide. */
function heureNote(f: Fiche4D): number {
  if (f.XHeure) return f.XHeure;
  const t = /(\d{1,2}):(\d{2}):(\d{2})/.exec(f.XTexteSup ?? '');
  return t ? Number(t[1]) * 3600 + Number(t[2]) * 60 + Number(t[3]) : 0;
}

/** Cases btType1 à btType19 du formulaire 4D des reçus (Don_Configuration) → types du web. */
const TYPES_4D: Record<number, string> = {
  1: 'utilitePublique',
  2: 'fondationUniversitaire',
  3: 'fondationEntreprise',
  4: 'loi1901', // « Œuvre ou organisme d'intérêt général »
  5: 'museeFrance',
  6: 'enseignement',
  7: 'creationEntreprises',
  8: 'alsaceMoselle',
  9: 'spectacle', // organisation de festivals
  10: 'aidePersonnes',
  11: 'patrimoine',
  12: 'recherche',
  13: 'insertion',
  14: 'intermediaire',
  15: 'chantierInsertion',
  16: 'recherche', // Agence nationale de la recherche : à vérifier
  17: 'rechercheAgreee',
  18: 'autre',
  19: 'entrepriseAdaptee',
};

/** Familles de fiches 4D ignorées, avec la raison affichée. */
function raisonIgnoree(f: Fiche4D): string {
  const { XNom, XType } = f;
  if (/^\d+$/.test(XType) && f.XBlob?.Nature === 'ensemble')
    return 'Ensembles enregistrés (pas de sélections enregistrées dans le web)';
  if (XNom === 'mes données privées') return 'Clé RSA de 4D (jamais reprise)';
  if (XNom === 'Checksum' && XType === '') return ''; // repris
  if (XNom === 'CompteurFacture')
    return 'Compteurs de factures (numérotation recalculée par le web)';
  if (XNom === 'update' || XNom === 'update1')
    return 'Journaux de mise à jour de 4D';
  if (
    XType.startsWith('LB') ||
    XType === 'NomChampAfficheLB' ||
    XType === 'ObjetLB'
  )
    return "Préférences d'affichage des listes de 4D";
  if (XNom === 'Démonstration')
    return 'Licence de 4D (une licence Simply Asso Web est à saisir)';
  if (XNom === 'Disclaimer')
    return 'Conditions acceptées dans 4D (acceptées à nouveau dans le web)';
  if (XNom === 'wizard') return 'Assistant de 4D';
  if (XType === 'cerfa' && XNom === 'Association')
    return 'Déclaration de création (Cerfa 13971), absente du web';
  if (
    [
      'Papiers',
      'Print_Membres',
      'Tables sensibles',
      'CompteMail',
      'COK',
    ].includes(XType)
  )
    return 'Réglages techniques de 4D';
  return 'Fiche inconnue du web';
}

/** Construit le plan de reprise. */
export function planifier(exp: Export4D): Plan {
  const plan: Plan = {
    Reglages: [],
    Logo: null,
    Ajouts: [],
    Repris: [],
    Ignores: [],
    // Anomalies de l'export, sauf celles des ensembles (non repris)
    Avertissements: exp.Anomalies.filter((a) => !a.startsWith('Ensemble')).map(
      (a) => `Export 4D : ${a}`,
    ),
  };
  const ignores = new Map<string, number>();
  const compter = (raison: string) =>
    ignores.set(raison, (ignores.get(raison) ?? 0) + 1);
  const avertir = (m: string) => plan.Avertissements.push(m);

  const trouver = (XType: string, XNom: string) =>
    exp.Fiches.filter((f) => f.XType === XType && f.XNom === XNom);
  const traitees = new Set<string>();
  const marquer = (fs: Fiche4D[]) => fs.forEach((f) => traitees.add(f.PK_UUID));

  // --- Configuration : Association, Facturation, Options, Messagerie
  const configs = trouver('Configuration', 'Configuration');
  marquer(configs);
  const o = configs[0]?.XObjet;
  if (configs.length > 1)
    avertir(
      'Plusieurs fiches Configuration dans 4D : la première est reprise.',
    );

  if (o) {
    const siretSaisi = texte(o.siret).replace(/\s/g, '');
    const SIRET =
      siretSaisi === '' || siretValide(siretSaisi) ? siretSaisi : '';
    if (siretSaisi !== SIRET)
      avertir(`SIRET de 4D invalide (${siretSaisi}) : non repris.`);
    const tvaSaisi = texte(o.numIntraComm).replace(/\s/g, '').toUpperCase();
    const NumTVA =
      tvaSaisi !== '' &&
      SIRET !== '' &&
      !problemeNumTVA(tvaSaisi, SIRET.slice(0, 9))
        ? tvaSaisi
        : '';
    if (tvaSaisi !== '' && NumTVA === '')
      avertir(
        `Numéro de TVA de 4D (${tvaSaisi}) incohérent avec le SIRET : non repris.`,
      );

    plan.Reglages.push({
      Cle: ASSOCIATION,
      Libelle: 'Association (nom, adresse, e-mail, SIRET, APE, n° de TVA)',
      XObjet: {
        ...ASSOCIATION_PAR_DEFAUT,
        Nom: texte(o.nom),
        Adresse1: texte(o.Adresse1),
        Adresse2: texte(o.Adresse2),
        CP: texte(o.CP, 10),
        Ville: texte(o.Ville),
        Email: texte(o.emailAdress || o.Email_Address_t),
        SIRET,
        APE: texte(o.ape, 10),
        NumTVA,
      },
    });
    if (texte(o.nom) === '')
      avertir("Le nom de l'association est vide dans 4D : à saisir.");

    // Régime de TVA (Windependant : franchise 293 B ; horsChampTVA : exonération 261-7)
    const franchise = o.Windependant === true;
    const exonere = o.horsChampTVA === true;
    if (franchise && exonere)
      avertir(
        "4D cochait la franchise 293 B et l'exonération 261 : la franchise est reprise, à vérifier.",
      );
    const ExonerationTVA = franchise ? '293B' : exonere ? '261' : 'aucune';
    plan.Reglages.push({
      Cle: FACTURATION,
      Libelle: 'Facturation (régime de TVA, moyen de paiement, assureur)',
      XObjet: {
        ...FACTURATION_PAR_DEFAUT,
        MoyenPaiement: texte(o.moyenPaiement) || '1',
        Assureur: texte(o.assureur),
        ExonerationTVA,
        TauxTVADefaut: ExonerationTVA === 'aucune' ? 20 : 0,
      },
    });
    avertir(
      "Banque, IBAN et BIC de l'association ne sont pas dans XData : à saisir dans Paramètres, Facturation.",
    );

    const delai = Math.round(Number(o.news_delais));
    plan.Reglages.push({
      Cle: OPTIONS,
      Libelle: 'Options (modules, post-it)',
      XObjet: {
        ...OPTIONS_PAR_DEFAUT,
        BureauActif: o.bureauActif !== false,
        DevisActif: o.devisActif !== false,
        DonActif: o.donActif !== false,
        DonSansCaisse: o.donSansCaisse === true,
        PostItActifs: o.option_news_actifs !== false,
        PostItAuDemarrage:
          o.option_news === true && o.option_news_actifs !== false,
        PostItDelaiJours:
          delai >= 1 && delai <= 3650
            ? delai
            : OPTIONS_PAR_DEFAUT.PostItDelaiJours,
      },
    });

    const smtp = (o.smtp ?? {}) as Record<string, unknown>;
    if (texte(smtp.host) !== '') {
      plan.Reglages.push({
        Cle: FICHE_MESSAGERIE,
        Libelle: 'Messagerie (serveur, port, identifiant, expéditeur)',
        XObjet: {
          Hote: texte(smtp.host),
          Port: Number(smtp.port) || 465,
          Utilisateur: texte(smtp.user),
          MotDePasse: '',
          Expediteur: texte(o.emailAdress || smtp.user),
          NomExpediteur: texte(o.nom),
        },
      });
      avertir(
        "Messagerie : le mot de passe n'est jamais repris, à saisir dans Paramètres, Messagerie.",
      );
      if (smtp.acceptUnsecureConnection === true)
        avertir(
          'Messagerie : 4D acceptait une connexion non sécurisée, refusée par le web (TLS obligatoire).',
        );
    }
  } else {
    avertir(
      "Pas de fiche Configuration dans 4D : réglages de l'association à saisir.",
    );
  }

  // --- Logo
  const logos = trouver('Configuration', 'Logo');
  marquer(logos);
  plan.Logo = logos.find((f) => f.XImage)?.XImage ?? null;

  // --- Lettres types : la plus récente (XTexteSup = date de modification)
  const lettres = trouver('Configuration', 'lettres types');
  marquer(lettres);
  const lettre = [...lettres]
    .filter((f) => f.XObjet)
    .sort((a, b) => (b.XTexteSup ?? '').localeCompare(a.XTexteSup ?? ''))[0];
  if (lettre?.XObjet) {
    const l = lettre.XObjet;
    plan.Reglages.push({
      Cle: LETTRES_TYPES,
      Libelle: 'Lettres types (e-mail de facture, conditions des devis)',
      XObjet: {
        MailFacture: texteSansStyle(texte(l.mailFacture, 10000)),
        MailDevis: '',
        MailRecu: '',
        ConditionsSpecifiques: texteSansStyle(
          texte(l.conditionsSpecifiques, 10000),
        ),
      },
    });
    const autres = Object.entries(l)
      .filter(
        ([k, v]) =>
          !['mailFacture', 'conditionsSpecifiques'].includes(k) &&
          texte(v) !== '',
      )
      .map(([k]) => k);
    if (autres.length)
      avertir(
        `Lettres types de 4D sans équivalent dans le web, non reprises : ${autres.join(', ')}.`,
      );
  }

  // --- Délai d'inactivité
  const temps = trouver(FICHE_INACTIVITE.XType, FICHE_INACTIVITE.XNom);
  marquer(temps);
  if (temps[0]) {
    const minutes = temps[0].XEntier;
    plan.Reglages.push({
      Cle: FICHE_INACTIVITE,
      Libelle: 'Déconnexion après inactivité',
      XEntier: minutes >= 0 && minutes <= 1440 ? minutes : 15,
    });
  }

  // --- Réglages des reçus fiscaux (fiche 15380*03 de 4D)
  const recus = trouver('15380*03', 'Association');
  marquer(recus);
  const r = recus[0]?.XObjet;
  if (r) {
    const cochees = Object.keys(TYPES_4D)
      .map(Number)
      .filter((n) => Number(r[`btType${n}`]) === 1);
    if (cochees.length > 1)
      avertir(
        "Reçus fiscaux : plusieurs types d'organisme cochés dans 4D, le premier est repris.",
      );
    if (cochees[0] === 16 || cochees[0] === 4)
      avertir(
        "Reçus fiscaux : type d'organisme de 4D sans équivalent exact, à vérifier.",
      );
    const dateOk = (v: unknown) =>
      /^\d{4}-\d{2}-\d{2}$/.test(texte(v)) && !texte(v).startsWith('0000')
        ? texte(v)
        : '';
    const fiche: FicheRecus = {
      ...RECUS_PAR_DEFAUT,
      Objet: texte(r.objet, 2000),
      TypeOrganisme: cochees.length ? TYPES_4D[cochees[0]] : '',
      TypeAutre: texte(r.typeAutre),
      DateDecret: dateOk(r.DateDecret),
      DatePublication: dateOk(r.DatePublication),
      Article200: Number(r.art200) === 1,
      Article238: Number(r.art238) === 1,
    };
    if (dateOk(r.DatePublication2))
      avertir(
        "Reçus fiscaux : la seconde date de publication de 4D n'est pas reprise, à vérifier.",
      );
    plan.Reglages.push({
      Cle: RECUS_FISCAUX,
      Libelle: "Reçus fiscaux (objet, type d'organisme, articles, dates)",
      XObjet: fiche as unknown as Record<string, unknown>,
    });
    avertir(
      'Reçus fiscaux : le droit à délivrer des reçus est à confirmer dans Paramètres, Reçus fiscaux.',
    );
  }

  // --- Fiches recopiées
  let postIt = 0;
  let archives = 0;
  let sceaux = 0;
  for (const f of exp.Fiches) {
    if (traitees.has(f.PK_UUID)) continue;
    if (f.XType === TYPE_POST_IT) {
      plan.Ajouts.push(
        copie(f, {
          XTexte: texteSansStyle(f.XTexte ?? ''),
          XHeure: heureNote(f),
          XObjet: {},
        }),
      );
      postIt++;
    } else if (f.XNom === 'Archivage Suppression') {
      plan.Ajouts.push(
        copie(f, {
          XType: 'Membre',
          XObjet: {
            NomComplet: f.XType,
            Origine4D: f.XObjet ?? {},
          } as Prisma.InputJsonValue,
        }),
      );
      archives++;
    } else if (f.XNom === 'Checksum' && f.XType === '') {
      plan.Ajouts.push(copie(f, { XType: TYPE_ARCHIVE_4D }));
      sceaux++;
    } else {
      compter(raisonIgnoree(f));
    }
  }

  plan.Repris = [
    ...plan.Reglages.map((r) => ({ Libelle: r.Libelle, Nombre: 1 })),
    ...(plan.Logo ? [{ Libelle: 'Logo', Nombre: 1 }] : []),
    { Libelle: 'Post-it', Nombre: postIt },
    { Libelle: 'Archives de suppression de membres', Nombre: archives },
    { Libelle: 'Sceaux de 4D (gardés en archive)', Nombre: sceaux },
  ].filter((l) => l.Nombre > 0);
  plan.Ignores = [...ignores.entries()]
    .map(([Libelle, Nombre]) => ({ Libelle, Nombre }))
    .sort((a, b) => b.Nombre - a.Nombre);
  return plan;
}
