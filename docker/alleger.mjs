// Allège node_modules dans l'image (étape « serveur » du Dockerfile, après npm prune).
// Retire ce que le serveur et « prisma migrate deploy » n'utilisent jamais :
//  - TypeScript (dépendance facultative du client Prisma, inutile à l'exécution), avec ce que lui seul tire ;
//  - les moteurs de requêtes Prisma des autres bases (MySQL, SQLite, SQL Server, CockroachDB) ;
//  - les fichiers .map et .d.ts.
// Les paquets gardés sont tirés de l'arbre de npm : rien n'est retiré par une liste de noms devinée.
// Prisma Studio et « prisma dev » restent : le CLI de Prisma les charge dès son démarrage (essayé le 25/12/2026,
// « Cannot find module '@prisma/studio-core/data/bff' » puis « '@prisma/dev/internal/state' »).
import { execFileSync } from 'node:child_process';
import { readdirSync, rmSync, statSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

/** Paquets retirés avec tout ce qu'eux seuls tirent. */
const EXCLUS = new Set(['typescript']);

const racine = resolve(process.argv[2] ?? '.');
const modules = join(racine, 'node_modules');

// Arbre de production, avec le chemin de chaque paquet
const arbre = JSON.parse(
  execFileSync('npm', ['ls', '--omit=dev', '--all', '--json', '--long', '--no-update-notifier'], {
    cwd: racine,
    maxBuffer: 256 * 1024 * 1024,
  }).toString(),
);

const gardes = new Set();
const parcourir = (noeud) => {
  for (const [nom, dep] of Object.entries(noeud.dependencies ?? {})) {
    if (EXCLUS.has(nom)) continue;
    // Toujours descendre : un paquet peut d'abord paraître sous forme abrégée (« deduped », dépendance
    // facultative), sans ses propres dépendances ; l'arbre de npm est fini, sans boucle.
    if (dep.path) gardes.add(dep.path);
    parcourir(dep);
  }
};
parcourir(arbre);

/** Dossiers de paquets sous un node_modules (paquets « @portée/nom » compris), récursivement. */
const paquets = (dossier) => {
  const trouves = [];
  if (!existsSync(dossier)) return trouves;
  for (const nom of readdirSync(dossier)) {
    if (nom.startsWith('.')) continue;
    const chemin = join(dossier, nom);
    if (nom.startsWith('@')) {
      for (const sous of readdirSync(chemin)) trouves.push(join(chemin, sous));
    } else {
      trouves.push(chemin);
    }
  }
  return trouves;
};

let retires = 0;
const nettoyer = (dossier) => {
  for (const paquet of paquets(dossier)) {
    if (!gardes.has(paquet)) {
      rmSync(paquet, { recursive: true, force: true });
      retires++;
      continue;
    }
    nettoyer(join(paquet, 'node_modules'));
  }
};
nettoyer(modules);

// Fichiers inutiles à l'exécution
let fichiers = 0;
const runtime = join(modules, '@prisma/client/runtime');
const parcourirFichiers = (dossier) => {
  for (const nom of readdirSync(dossier)) {
    const chemin = join(dossier, nom);
    const infos = statSync(chemin, { throwIfNoEntry: false });
    if (!infos) continue;
    if (infos.isDirectory()) {
      parcourirFichiers(chemin);
    } else if (
      /\.(map|d\.ts|d\.mts|d\.cts)$/.test(nom) ||
      (dossier === runtime &&
        nom.startsWith('query_compiler_') &&
        !nom.includes('postgresql') &&
        nom !== 'query_compiler_fast_bg.js')
    ) {
      rmSync(chemin);
      fichiers++;
    }
  }
};
parcourirFichiers(modules);

console.log(`alleger : ${retires} paquets et ${fichiers} fichiers retirés`);
