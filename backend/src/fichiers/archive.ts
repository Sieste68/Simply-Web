import { NotFoundException, StreamableFile } from '@nestjs/common';
import { Zip, ZipPassThrough } from 'fflate';
import { PassThrough } from 'node:stream';
import { enTeteTelechargement } from './fichiers.regles';

/** Un fichier de l'archive : son chemin dans le ZIP (« Interactions/… /devis.pdf ») et la lecture de son contenu. */
export interface EntreeArchive {
  chemin: string;
  lire: () => Promise<Buffer>;
}

/** Caractères refusés par Windows ou macOS dans un nom de fichier, remplacés par « _ ». */
export function nomSur(nom: string): string {
  // eslint-disable-next-line no-control-regex
  const propre = nom.replace(/[\u0000-\u001f/\\:*?"<>|]/g, '_').trim();
  return propre.replace(/^\.+/, '_').slice(0, 150) || 'document';
}

/** « devis.pdf », puis « devis (2).pdf »… dans un même dossier de l'archive ; casse ignorée (Windows). */
export function nomsUniques(): (chemin: string) => string {
  const pris = new Set<string>();

  return (chemin) => {
    const coupure = chemin.lastIndexOf('/');
    const dossier = chemin.slice(0, coupure + 1);
    const fichier = chemin.slice(coupure + 1);
    const point = fichier.lastIndexOf('.');
    const [base, extension] =
      point > 0
        ? [fichier.slice(0, point), fichier.slice(point)]
        : [fichier, ''];
    let libre = chemin;

    for (let i = 2; pris.has(libre.toLowerCase()); i++) {
      libre = `${dossier}${base} (${i})${extension}`;
    }

    pris.add(libre.toLowerCase());
    return libre;
  };
}

/**
 * Archive ZIP envoyée au fur et à mesure (fichiers lus un à un, jamais tous en mémoire), sans compression :
 * les documents (PDF, images, bureautique) le sont déjà. Un fichier absent du disque ne bloque pas le reste :
 * il est nommé dans « Fichiers absents.txt ». Aucun document : 404.
 */
export function archiveZip(
  nomArchive: string,
  entrees: EntreeArchive[],
): StreamableFile {
  if (entrees.length === 0) {
    throw new NotFoundException('Aucun document à télécharger');
  }

  const sortie = new PassThrough();
  const zip = new Zip((erreur, morceau, fin) => {
    if (erreur) {
      sortie.destroy(erreur);
      return;
    }

    sortie.write(Buffer.from(morceau));
    if (fin) sortie.end();
  });
  const ajouter = (chemin: string, contenu: Uint8Array) => {
    const fichier = new ZipPassThrough(chemin);
    zip.add(fichier);
    fichier.push(contenu, true);
  };

  void (async () => {
    const unique = nomsUniques();
    const absents: string[] = [];

    for (const entree of entrees) {
      let contenu: Buffer;

      try {
        contenu = await entree.lire();
      } catch {
        absents.push(entree.chemin);
        continue;
      }

      ajouter(unique(entree.chemin), contenu);
    }

    if (absents.length > 0) {
      const texte = `Fichiers introuvables sur le serveur :\r\n${absents.join('\r\n')}\r\n`;
      ajouter(unique('Fichiers absents.txt'), Buffer.from(texte, 'utf8'));
    }

    zip.end();
  })().catch((erreur: unknown) =>
    sortie.destroy(
      erreur instanceof Error ? erreur : new Error(String(erreur)),
    ),
  );

  return new StreamableFile(sortie, {
    type: 'application/zip',
    disposition: enTeteTelechargement(`${nomSur(nomArchive)}.zip`),
  });
}
