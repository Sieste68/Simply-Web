import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { RequestMethod } from '@nestjs/common';
import { METHOD_METADATA, PATH_METADATA } from '@nestjs/common/constants';
import { PERMIS_LECTURE_SEULE } from './licence.regles';

/**
 * Liste figée des routes d'écriture permises après l'essai sans licence (décision B). Une nouvelle route
 * d'écriture est refusée en lecture seule par défaut ; ce test oblige à décider en l'ajoutant ici.
 */
const PERMISES = [
  'DELETE parametres/images/:nom',
  'DELETE utilisateurs/:id',
  'PATCH utilisateurs/:id',
  'PATCH utilisateurs/:id/mot-de-passe',
  'POST bureau/:id/convocation/arret',
  'POST connexion',
  'POST deconnexion',
  'POST devis/:id/envoi',
  'POST dons/:id/recu/envoi',
  'POST factures/:id/envoi',
  'POST factures/:id/recu',
  'POST factures/totaux',
  'POST mot-de-passe-oublie',
  'POST mot-de-passe-oublie/valider',
  'POST parametres/cle-sceaux',
  'POST parametres/messagerie/test',
  'POST parametres/plateforme/test',
  'POST parametres/sauvegardes/restauration',
  'POST parametres/sauvegardes/restauration/controle',
  'POST parametres/sauvegardes/restauration/depot',
  'POST parametres/sauvegardes/cle',
  'POST parametres/sauvegardes/cle/verification',
  'POST parametres/sauvegardes/maintenant',
  'POST premier-utilisateur',
  'POST publipostage/arret',
  'POST utilisateurs',
  'POST verrous',
  'POST verrous/forcage',
  'POST verrous/liberation',
  'POST licence/commande',
  'PUT licence',
  'PUT preferences/colonnes/:liste',
  'PUT assistant',
  'PUT parametres/association',
  'PUT parametres/corrections',
  'PUT parametres/facturation',
  'PUT parametres/images/:nom',
  'PUT parametres/inactivite',
  'PUT parametres/lettres-types',
  'PUT parametres/messagerie',
  'PUT parametres/plateforme',
  'PUT parametres/options',
  'PUT parametres/recus-fiscaux',
];

function controleurs(dossier: string): string[] {
  return readdirSync(dossier, { withFileTypes: true }).flatMap((entree) =>
    entree.isDirectory()
      ? entree.name === 'generated'
        ? []
        : controleurs(join(dossier, entree.name))
      : entree.name.endsWith('.controller.ts')
        ? [join(dossier, entree.name)]
        : [],
  );
}

const chemin = (...parties: (string | undefined)[]) =>
  parties
    .map((p) => (p ?? '').replace(/^\/+|\/+$/g, ''))
    .filter(Boolean)
    .join('/');

describe('Routes permises en lecture seule', () => {
  it('correspondent exactement à la liste décidée', async () => {
    const permises: string[] = [];
    let ecritures = 0;

    for (const fichier of controleurs(join(__dirname, '..'))) {
      const module = (await import(fichier)) as Record<string, unknown>;

      for (const classe of Object.values(module)) {
        if (
          typeof classe !== 'function' ||
          !Reflect.hasMetadata(PATH_METADATA, classe)
        )
          continue;

        const prefixe = Reflect.getMetadata(PATH_METADATA, classe) as string;
        const permisClasse = !!Reflect.getMetadata(
          PERMIS_LECTURE_SEULE,
          classe,
        );
        const prototype = (classe as { prototype: Record<string, unknown> })
          .prototype;

        for (const nom of Object.getOwnPropertyNames(prototype)) {
          const methode = prototype[nom];
          if (
            typeof methode !== 'function' ||
            !Reflect.hasMetadata(METHOD_METADATA, methode)
          )
            continue;

          const verbe =
            RequestMethod[
              Reflect.getMetadata(METHOD_METADATA, methode) as number
            ];
          if (['GET', 'HEAD', 'OPTIONS'].includes(verbe)) continue;

          ecritures++;
          const route = `${verbe} ${chemin(prefixe, Reflect.getMetadata(PATH_METADATA, methode) as string)}`;

          if (
            permisClasse ||
            Reflect.getMetadata(PERMIS_LECTURE_SEULE, methode)
          )
            permises.push(route);
        }
      }
    }

    // Garde-fou du test lui-même : les contrôleurs ont bien été lus
    expect(ecritures).toBeGreaterThan(100);
    expect(permises.sort()).toEqual([...PERMISES].sort());
  });
});
