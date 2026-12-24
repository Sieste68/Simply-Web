import type { NextFunction, Request, Response } from 'express';
import { EN_TETE_VERSION, enTetesSecurite, REGLES_INTERFACE } from './en-tetes';

/** Applique le middleware à une adresse et renvoie les en-têtes posés. */
function enTetes(chemin: string, avecInterface: boolean) {
  const poses: Record<string, string> = {};
  const reponse = {
    setHeader: (nom: string, valeur: string) => {
      poses[nom] = valeur;
    },
  } as unknown as Response;
  const suite = jest.fn() as NextFunction;
  enTetesSecurite((p) => (avecInterface ? p.startsWith('/api/') : true))(
    { path: chemin } as Request,
    reponse,
    suite,
  );
  expect(suite).toHaveBeenCalled();
  return poses;
}

describe('enTetesSecurite', () => {
  it('protège les données : pas de cache, cadre limité au site', () => {
    const poses = enTetes('/api/membres', true);
    expect(poses['Cache-Control']).toBe('no-store');
    expect(poses['Content-Security-Policy']).toBe("frame-ancestors 'self'");
    expect(poses['X-Frame-Options']).toBe('SAMEORIGIN');
    expect(poses['X-Content-Type-Options']).toBe('nosniff');
  });

  it("donne à l'interface ses règles de contenu, sans toucher au cache", () => {
    const poses = enTetes('/index.html', true);
    expect(poses['Content-Security-Policy']).toBe(REGLES_INTERFACE);
    expect(poses['Cache-Control']).toBeUndefined();
  });

  it('donne la version du serveur avec les données, pas avec l’interface', () => {
    const avant = process.env.SIMPLYASSO_VERSION;
    process.env.SIMPLYASSO_VERSION = '1.2.3';
    try {
      expect(enTetes('/api/membres', true)[EN_TETE_VERSION]).toBe('1.2.3');
      expect(enTetes('/index.html', true)[EN_TETE_VERSION]).toBeUndefined();
    } finally {
      if (avant === undefined) delete process.env.SIMPLYASSO_VERSION;
      else process.env.SIMPLYASSO_VERSION = avant;
    }
  });

  it("n'envoie jamais HSTS (certificat du NAS non reconnu)", () => {
    expect(enTetes('/', true)['Strict-Transport-Security']).toBeUndefined();
  });

  it('interdit les scripts venus d’ailleurs et les objets', () => {
    expect(REGLES_INTERFACE).toContain("script-src 'self'");
    expect(REGLES_INTERFACE).toContain("object-src 'none'");
    expect(REGLES_INTERFACE).not.toContain('unsafe-eval');
  });
});
