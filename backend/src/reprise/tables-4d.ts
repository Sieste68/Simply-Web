import { ExportInvalide } from './conversion-xdata';

/**
 * Lecture du dossier export-reprise écrit par Export_Reprise (outils/reprise-4d) : manifeste.json et tables/<Table>.json.
 * Chaque table : { Table, Nombre, Fiches } ; champs aux noms de 4D, dates AAAA-MM-JJ ou null, heures en secondes,
 * `Rang4D` = ordre des enregistrements dans 4D. Rien n'est converti ici.
 */

/** Une fiche d'une table de 4D, telle qu'exportée. */
export type Fiche = Record<string, unknown>;

/** Tables lues dans l'export (non reprises : XHistoriques, XMails, droits… décision G). */
export const TABLES_4D = [
  'XUtilisateurs',
  'Membres',
  'Adresses',
  'Contacts',
  'InfoBancaire',
  'Interactions',
  'Activites',
  'Participations',
  'Factures',
  'LignesFacture',
  'Reglements',
  'Devis',
  'LignesDevis',
  'Caisse',
  'Donateurs',
  'CA',
  'CA_Membres',
  'Groupes',
  'Associations',
  'Messages',
  'Destinataires',
  'Documents',
] as const;

export type Table4D = (typeof TABLES_4D)[number];

export type Tables = Record<Table4D, Fiche[]>;

export interface Manifeste {
  Format: string;
  Version: number;
  /** Date et heure de l'export. */
  Le: string;
  /** Nombre de fiches XData exportées. */
  XData: number;
  Tables: Record<string, number>;
  Fichiers: number;
  Anomalies: string[];
}

const lireJson = (texte: string, nom: string): unknown => {
  try {
    return JSON.parse(texte.replace(/^\uFEFF/, ''));
  } catch {
    throw new ExportInvalide(`${nom} n'est pas un fichier JSON lisible`);
  }
};

/** Lit et contrôle manifeste.json. */
export function lireManifeste(texte: string): Manifeste {
  const m = lireJson(texte, 'manifeste.json') as Partial<Manifeste>;
  if (m?.Format !== 'simplyasso-reprise' || m.Version !== 1) {
    throw new ExportInvalide(
      "Ce dossier n'est pas un export de Simply Asso (Export_Reprise, version 1)",
    );
  }
  if (typeof m.Tables !== 'object' || m.Tables === null) {
    throw new ExportInvalide(
      'manifeste.json incomplet : liste des tables absente',
    );
  }
  return {
    Format: m.Format,
    Version: m.Version,
    Le: typeof m.Le === 'string' ? m.Le : '',
    XData: Number(m.XData) || 0,
    Tables: m.Tables,
    Fichiers: Number(m.Fichiers) || 0,
    Anomalies: Array.isArray(m.Anomalies) ? m.Anomalies.map(String) : [],
  };
}

/**
 * Lit les tables (texte de chaque tables/<Table>.json, par nom de table) et contrôle qu'elles sont toutes là,
 * complètes et conformes au manifeste.
 */
export function lireTables(
  manifeste: Manifeste,
  textes: Partial<Record<string, string>>,
): Tables {
  const tables = {} as Tables;
  for (const nom of TABLES_4D) {
    const texte = textes[nom];
    if (texte === undefined) {
      throw new ExportInvalide(
        `Le fichier tables/${nom}.json manque : choisissez tout le dossier « export-reprise »`,
      );
    }
    const t = lireJson(texte, `tables/${nom}.json`) as {
      Table?: unknown;
      Nombre?: unknown;
      Fiches?: unknown;
    };
    if (
      t?.Table !== nom ||
      !Array.isArray(t.Fiches) ||
      t.Fiches.length !== t.Nombre ||
      (manifeste.Tables[nom] ?? t.Nombre) !== t.Nombre
    ) {
      throw new ExportInvalide(
        `tables/${nom}.json est incomplet : le nombre de fiches ne correspond pas au manifeste`,
      );
    }
    const fiches = t.Fiches as Fiche[];
    if (
      fiches.some(
        (f) =>
          typeof f !== 'object' ||
          f === null ||
          typeof f.PK_UUID !== 'string' ||
          !/^[0-9A-F]{32}$/.test(f.PK_UUID),
      )
    ) {
      throw new ExportInvalide(
        `tables/${nom}.json : fiche sans identifiant valide (PK_UUID)`,
      );
    }
    if (new Set(fiches.map((f) => f.PK_UUID)).size !== fiches.length) {
      throw new ExportInvalide(`tables/${nom}.json : identifiant en double`);
    }
    // Ordre des enregistrements de 4D (lignes de facture, adresse par défaut…)
    tables[nom] = [...fiches].sort(
      (a, b) => (Number(a.Rang4D) || 0) - (Number(b.Rang4D) || 0),
    );
  }
  return tables;
}
