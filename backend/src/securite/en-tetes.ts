import type { NextFunction, Request, Response } from 'express';

/**
 * En-têtes de sécurité (audit du 23/12/2026).
 * Pas de HSTS : avec le certificat du NAS (non reconnu par le navigateur), HSTS interdirait
 * de « continuer vers le site » et bloquerait l'accès.
 */

/** Services extérieurs appelés par l'interface (adresses : IGN, communes, OpenStreetMap). */
const SERVICES_ADRESSES = [
  'https://data.geopf.fr',
  'https://geo.api.gouv.fr',
  'https://nominatim.openstreetmap.org',
];

/**
 * Règles de contenu de l'interface. Styles en ligne permis : Ant Design les crée à la volée.
 * Cadres : aperçus PDF du serveur et carte OpenStreetMap.
 */
export const REGLES_INTERFACE = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' ${SERVICES_ADRESSES.join(' ')}`,
  "frame-src 'self' https://www.openstreetmap.org",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');

/** En-têtes de toutes les réponses ; `routesApi` dit quelles adresses sont des données. */
export function enTetesSecurite(routesApi: (chemin: string) => boolean) {
  return (requete: Request, reponse: Response, suite: NextFunction): void => {
    reponse.setHeader('X-Content-Type-Options', 'nosniff');
    // Affichage dans un cadre : seulement par Simply Asso Web lui-même (aperçus PDF)
    reponse.setHeader('X-Frame-Options', 'SAMEORIGIN');
    reponse.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    reponse.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    reponse.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    );

    if (routesApi(requete.path)) {
      // Données personnelles : jamais gardées par le navigateur, sauf réglage contraire de la route
      reponse.setHeader('Cache-Control', 'no-store');
      reponse.setHeader('Content-Security-Policy', "frame-ancestors 'self'");
    } else {
      reponse.setHeader('Content-Security-Policy', REGLES_INTERFACE);
    }

    suite();
  };
}
