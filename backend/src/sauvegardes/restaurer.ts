/**
 * Restauration d'une sauvegarde, sur le serveur (décidé le 22/12/2026 : pas de restauration depuis le navigateur).
 * Usage, dans backend : `npm run build` une fois, puis `npm run restaurer -- <fichier> [--remplacer]`.
 * Arrêter le serveur avant. Étapes détaillées : docs/PASSATION.md, « Sauvegardes ».
 */
import { chmod, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';
import { ouvrirPrivee, PhraseIncorrecte } from './cles';
import { nomAuto } from './conservation';
import { lireEnTete, SauvegardeIllisible } from './format';
import {
  etatBase,
  incompatibilite,
  RestaurationImpossible,
  restaurer,
  verifierSauvegarde,
} from './restauration';

const entree = createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: process.stdin.isTTY,
});
const lignes = entree[Symbol.asyncIterator]();
let masquer = false;
const ecrireSortie = (
  entree as unknown as { _writeToOutput: (s: string) => void }
)._writeToOutput.bind(entree);
// Saisie de la phrase : rien n'est affiché à l'écran
(entree as unknown as { _writeToOutput: (s: string) => void })._writeToOutput =
  (s: string) => {
    if (!masquer) ecrireSortie(s);
  };

async function question(texte: string, cache = false): Promise<string> {
  process.stdout.write(texte);
  masquer = cache;
  const { value, done } = await lignes.next();
  masquer = false;
  if (cache) process.stdout.write('\n');
  if (done) throw new RestaurationImpossible('Saisie interrompue');
  return String(value);
}

const dire = (texte = '') => process.stdout.write(`${texte}\n`);

async function principal(): Promise<void> {
  const args = process.argv.slice(2);
  const remplacer = args.includes('--remplacer');
  const fichier = args.find((a) => !a.startsWith('--'));

  if (!fichier) {
    throw new RestaurationImpossible(
      'Usage : npm run restaurer -- <fichier de sauvegarde> [--remplacer]',
    );
  }

  const url = process.env.DATABASE_URL;
  if (!url) throw new RestaurationImpossible('DATABASE_URL manque dans .env');
  const base = new URL(url);

  const { enTete } = await lireEnTete(fichier);
  dire(
    `Sauvegarde du ${new Date(enTete.Date).toLocaleString('fr-FR')}, clé ${enTete.Empreinte}`,
  );
  dire(
    `Base de destination : ${base.pathname.slice(1)} sur ${base.hostname}:${base.port || '5432'}`,
  );
  dire();

  let privee;

  for (let essai = 1; !privee; essai++) {
    try {
      privee = await ouvrirPrivee(
        enTete.Privee,
        await question('Phrase secrète : ', true),
      );
    } catch (erreur) {
      if (!(erreur instanceof PhraseIncorrecte) || essai >= 3) throw erreur;
      dire('Phrase incorrecte, recommencez.');
    }
  }

  dire('Lecture complète du fichier (rien n’est encore modifié)…');
  const lecture = await verifierSauvegarde(fichier, privee);
  const total = Object.values(lecture.manifeste.Tables).reduce(
    (a, b) => a + b,
    0,
  );
  dire(
    `Fichier intact : ${total} lignes, ${lecture.manifeste.Fichiers} fichiers.`,
  );

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: url }),
  });

  try {
    const etat = await etatBase(prisma).catch((erreur: unknown) => {
      const detail = (erreur instanceof Error ? erreur.message : String(erreur))
        .trim()
        .split('\n')
        .pop();
      throw new RestaurationImpossible(
        `Base de destination injoignable : PostgreSQL est-il démarré, DATABASE_URL est-elle juste ? (${detail})`,
      );
    });
    const refus = incompatibilite(etat, lecture.manifeste);
    if (refus) throw new RestaurationImpossible(refus);

    if (etat.lignes) {
      if (!remplacer) {
        throw new RestaurationImpossible(
          `La base de destination contient déjà des données (${etat.lignes} lignes). ` +
            'Pour les remplacer par la sauvegarde, relancez avec --remplacer.',
        );
      }

      dire();
      dire(
        `ATTENTION : les ${etat.lignes} lignes de la base de destination vont être REMPLACÉES par la sauvegarde.`,
      );
      dire('Ce qui a été saisi après la date de la sauvegarde sera perdu.');

      if (
        (await question('Tapez REMPLACER pour continuer : ')) !== 'REMPLACER'
      ) {
        throw new RestaurationImpossible(
          'Restauration abandonnée : rien n’a été modifié.',
        );
      }
    } else if (
      (await question('Restaurer dans cette base ? (oui/non) ')) !== 'oui'
    ) {
      throw new RestaurationImpossible(
        'Restauration abandonnée : rien n’a été modifié.',
      );
    }

    dire('Restauration…');
    const resultat = await restaurer({
      fichier,
      privee,
      prisma,
      lecture,
      dossierFichiers: process.env.DOSSIER_FICHIERS || 'fichiers',
      remplacer,
    });
    dire(
      `Base restaurée : ${resultat.lignes} lignes ; ${resultat.fichiers} fichiers.`,
    );
    if (resultat.ancienDossier)
      dire(`Anciens fichiers mis de côté dans : ${resultat.ancienDossier}`);
  } finally {
    await prisma.$disconnect();
  }

  await cleChiffrement(lecture.cle);
  dire();
  dire('Terminé. Démarrez le serveur ; chacun devra se reconnecter.');
}

/** La base restaurée n'est lisible qu'avec la CLE_CHIFFREMENT de l'installation sauvegardée. */
async function cleChiffrement(cle: string): Promise<void> {
  if (process.env.CLE_CHIFFREMENT === cle) {
    dire('CLE_CHIFFREMENT : identique, rien à changer.');
    return;
  }

  dire();
  dire(
    'La CLE_CHIFFREMENT de .env n’est pas celle de la sauvegarde : sans elle, les RIB, le mot de passe',
  );
  dire('de la messagerie et la clé des sceaux restaurés sont illisibles.');

  if (
    (await question('Remplacer CLE_CHIFFREMENT dans .env ? (oui/non) ')) !==
    'oui'
  ) {
    dire('.env inchangé : à corriger avant de démarrer le serveur.');
    return;
  }

  // Conteneur Docker : fichier de réglages monté (FICHIER_ENV), sinon .env du dossier courant
  const chemin = resolve(process.env.FICHIER_ENV || '.env');
  let texte = '';

  try {
    texte = await readFile(chemin, 'utf8');
    const copie = `${chemin}.avant-restauration-${nomAuto(new Date()).slice(5, -11)}`;
    await writeFile(copie, texte, { mode: 0o600, flag: 'wx' });
    dire(`Ancien .env gardé dans : ${copie}`);
  } catch (erreur) {
    if ((erreur as NodeJS.ErrnoException).code !== 'ENOENT') throw erreur;
  }

  const ligne = `CLE_CHIFFREMENT=${cle}`;
  texte = /^CLE_CHIFFREMENT=.*$/m.test(texte)
    ? texte.replace(/^CLE_CHIFFREMENT=.*$/m, ligne)
    : `${texte}${texte && !texte.endsWith('\n') ? '\n' : ''}${ligne}\n`;
  await writeFile(chemin, texte, { mode: 0o600 });
  // Contient la clé : lisible par le seul propriétaire
  await chmod(chemin, 0o600);
  dire('CLE_CHIFFREMENT remplacée dans .env (droits 600).');
}

principal()
  .then(() => {
    entree.close();
  })
  .catch((erreur: unknown) => {
    entree.close();
    const connue =
      erreur instanceof RestaurationImpossible ||
      erreur instanceof SauvegardeIllisible ||
      erreur instanceof PhraseIncorrecte;
    process.stderr.write(
      `\n${connue ? '' : 'Erreur : '}${erreur instanceof Error ? erreur.message : String(erreur)}\n`,
    );
    process.exitCode = 1;
  });
