import { chmod, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { nomAuto } from './conservation';

/** Fichier de réglages qui contient CLE_CHIFFREMENT : monté en Docker (`FICHIER_ENV`), sinon `.env` du dossier courant. */
export function cheminFichierEnv(): string {
  return resolve(process.env.FICHIER_ENV || '.env');
}

/**
 * Remplace CLE_CHIFFREMENT dans le fichier de réglages (ajoutée si absente).
 * L'ancien fichier est gardé à côté (`….avant-restauration-<date>`, droits 600) ; renvoie son chemin, ou null s'il n'existait pas.
 */
export async function remplacerCleChiffrement(
  chemin: string,
  cle: string,
): Promise<string | null> {
  let texte = '';
  let copie: string | null = null;

  try {
    texte = await readFile(chemin, 'utf8');
    copie = `${chemin}.avant-restauration-${nomAuto(new Date()).slice(5, -11)}`;
    await writeFile(copie, texte, { mode: 0o600, flag: 'wx' });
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
  return copie;
}
