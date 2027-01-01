import type { Adresse } from '../types';

/** Services gratuits, sans clé. Seule l'adresse leur est envoyée, jamais le nom du membre. */
const IGN = 'https://data.geopf.fr/geocodage/search';
const COMMUNES = 'https://geo.api.gouv.fr/communes';
const OSM = 'https://nominatim.openstreetmap.org/search';

/** L'IGN n'accepte qu'une demande par seconde. */
const INTERVALLE = 1_100;
const DELAI_MAX = 8_000;
let prochaine = 0;

export interface Position {
  lat: number;
  lon: number;
  /** Adresse exacte introuvable : position du code postal et de la ville, ou de la ville seule. */
  approchee?: 'code postal' | 'ville';
}

export interface Proposition {
  libelle: string;
  Adresse1: string;
  CP: string;
  Ville: string;
  position: Position;
}

interface ReponseIgn {
  features: {
    geometry: { coordinates: [number, number] };
    properties: {
      label: string;
      name: string;
      postcode?: string;
      city?: string;
      score: number;
    };
  }[];
}

/** Espace les demandes ; une demande annulée pendant l'attente n'est jamais envoyée. */
async function demander<T>(
  url: string,
  parametres: Record<string, string>,
  signal: AbortSignal,
): Promise<T> {
  const attente = prochaine - Date.now();

  if (attente > 0) {
    await new Promise((suite) => setTimeout(suite, attente));
  }

  signal.throwIfAborted();
  prochaine = Date.now() + INTERVALLE;
  const reponse = await fetch(`${url}?${new URLSearchParams(parametres)}`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(DELAI_MAX)]),
  });

  if (!reponse.ok) throw new Error(`Service d'adresses : ${reponse.status}`);

  return (await reponse.json()) as T;
}

/** Adresses françaises correspondant au début de la saisie. */
export async function proposerAdresses(
  texte: string,
  signal: AbortSignal,
): Promise<Proposition[]> {
  const { features } = await demander<ReponseIgn>(
    IGN,
    { q: texte.slice(0, 200), limit: '6', autocomplete: '1' },
    signal,
  );
  return features.map(({ geometry, properties: p }) => ({
    libelle: p.label,
    Adresse1: p.name,
    CP: p.postcode ?? '',
    Ville: p.city ?? '',
    position: {
      lon: geometry.coordinates[0],
      lat: geometry.coordinates[1],
    },
  }));
}

/** Communes d'un code postal français. */
export async function villesDuCodePostal(
  cp: string,
  signal: AbortSignal,
): Promise<string[]> {
  const communes = await demander<{ nom: string }[]>(
    COMMUNES,
    { codePostal: cp, fields: 'nom' },
    signal,
  );
  return communes
    .map(({ nom }) => nom)
    .sort((a, b) => a.localeCompare(b, 'fr'));
}

export function estEnFrance(pays?: string): boolean {
  return !pays?.trim() || pays.trim().toLowerCase() === 'france';
}

/** Position d'une adresse, ou null si elle n'est pas reconnue. */
export async function localiser(
  {
    Adresse1,
    CP,
    Ville,
    Pays,
  }: Pick<Adresse, 'Adresse1' | 'CP' | 'Ville'> & {
    Pays?: string;
  },
  signal: AbortSignal,
): Promise<Position | null> {
  const lieu = [Adresse1, CP, Ville].filter(Boolean).join(' ');

  if (estEnFrance(Pays)) {
    const { features } = await demander<ReponseIgn>(
      IGN,
      { q: lieu.slice(0, 200), limit: '1' },
      signal,
    );
    const [trouvee] = features;
    // En dessous, l'IGN renvoie une adresse qui n'a souvent rien à voir
    return trouvee && trouvee.properties.score >= 0.5
      ? {
          lon: trouvee.geometry.coordinates[0],
          lat: trouvee.geometry.coordinates[1],
        }
      : null;
  }

  // À l'étranger, beaucoup d'adresses manquent dans OpenStreetMap (Madagascar : « Lot II M 85… ») :
  // à défaut de l'adresse, le code postal et la ville, puis la ville seule (position approchée)
  const essais: [string, Position['approchee']][] = [
    [lieu, undefined],
    [[CP, Ville].filter(Boolean).join(' '), 'code postal'],
    [Ville ?? '', 'ville'],
  ];
  const faits = new Set<string>();

  for (const [texte, approchee] of essais) {
    const q = `${texte.trim()} ${Pays?.trim() ?? ''}`.trim();

    if (!texte.trim() || faits.has(q)) continue;
    faits.add(q);
    const [trouvee] = await demander<{ lat: string; lon: string }[]>(
      OSM,
      { q, format: 'jsonv2', limit: '1' },
      signal,
    );

    if (trouvee) {
      return {
        lat: Number(trouvee.lat),
        lon: Number(trouvee.lon),
        ...(approchee && { approchee }),
      };
    }
  }

  return null;
}
