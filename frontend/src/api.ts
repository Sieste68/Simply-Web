/** Erreur renvoyée par le serveur ; `details` contient la réponse complète. */
export class ErreurApi extends Error {
  readonly statut: number;
  readonly details: Record<string, unknown>;

  constructor(
    statut: number,
    message: string,
    details: Record<string, unknown>,
  ) {
    super(message);
    this.statut = statut;
    this.details = details;
  }
}

let surSessionPerdue: () => void = () => undefined;

/**
 * Jeton de cet onglet, tiré au hasard à chaque chargement de la page et envoyé avec chaque demande (en-tête
 * X-Onglet) : il identifie qui tient le verrou d'une fiche ouverte. `getRandomValues` marche aussi en http.
 */
export const ONGLET = Array.from(
  crypto.getRandomValues(new Uint8Array(16)),
  (o) => o.toString(16).padStart(2, '0'),
).join('');

/** Version de cette interface, fixée à la construction de l'image ; « dev » hors de Docker. */
export const VERSION_INTERFACE: string = import.meta.env.VITE_VERSION || 'dev';

let surAutreVersion: (version: string) => void = () => undefined;

/** Fonction appelée quand le serveur a une autre version que l'interface (mise à jour faite, page à recharger). */
export function definirAutreVersion(fonction: (version: string) => void): void {
  surAutreVersion = fonction;
}

/** Fonction appelée quand le serveur ne reconnaît plus la session. */
export function definirSessionPerdue(fonction: () => void): void {
  surSessionPerdue = fonction;
}

export async function appeler<T = void>(
  methode: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  chemin: string,
  /** Objet envoyé en JSON, ou FormData pour un fichier. */
  corps?: object,
  signal?: AbortSignal,
): Promise<T> {
  let reponse: Response;
  const json = corps && !(corps instanceof FormData);

  try {
    reponse = await fetch(`/api${chemin}`, {
      method: methode,
      headers: json
        ? { 'Content-Type': 'application/json', 'X-Onglet': ONGLET }
        : { 'X-Onglet': ONGLET },
      body: json ? JSON.stringify(corps) : (corps as FormData | undefined),
      signal,
    });
  } catch (erreur) {
    if (signal?.aborted) throw erreur;
    throw new ErreurApi(0, 'Le serveur ne répond pas', {});
  }

  const versionServeur = reponse.headers.get('X-Simplyasso-Version');

  if (versionServeur && versionServeur !== VERSION_INTERFACE) {
    surAutreVersion(versionServeur);
  }

  const contenu = lireJson(await reponse.text());

  if (reponse.ok) {
    return contenu as T;
  }

  // Un mauvais mot de passe renvoie aussi 401, sans qu'une session soit perdue
  if (reponse.status === 401 && chemin !== '/connexion') {
    surSessionPerdue();
  }

  const details = (contenu ?? {}) as Record<string, unknown>;
  const { message } = details;

  if (reponse.status === 413) {
    throw new ErreurApi(413, 'Le fichier est trop volumineux', details);
  }

  throw new ErreurApi(
    reponse.status,
    Array.isArray(message)
      ? message.join('\n')
      : typeof message === 'string' && reponse.status !== 500
        ? message
        : 'Le serveur a rencontré une erreur',
    details,
  );
}

function lireJson(texte: string): unknown {
  try {
    return texte ? JSON.parse(texte) : undefined;
  } catch {
    return undefined;
  }
}

export function envoyerFichier<T = void>(
  methode: 'POST' | 'PUT',
  chemin: string,
  fichier: File,
): Promise<T> {
  const corps = new FormData();
  corps.append('fichier', fichier);
  return appeler<T>(methode, chemin, corps);
}

export function messageErreur(erreur: unknown): string {
  return erreur instanceof Error ? erreur.message : 'Erreur inconnue';
}
