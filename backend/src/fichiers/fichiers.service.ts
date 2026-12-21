import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';

/** Fichier reçu par Multer, gardé en mémoire. */
export interface FichierRecu {
  originalname: string;
  buffer: Buffer;
}

/**
 * Fichiers conservés hors de la base, dans DOSSIER_FICHIERS (« fichiers » par défaut).
 * La base ne garde que le chemin relatif ; le nom sur disque est toujours généré ici.
 */
@Injectable()
export class FichiersService {
  private readonly journal = new Logger(FichiersService.name);

  constructor(private readonly config: ConfigService) {}

  /** Renvoie le chemin relatif à enregistrer en base. */
  async enregistrer(
    dossier: 'photos' | 'documents' | 'images',
    contenu: Buffer,
  ): Promise<string> {
    const nom = nouvelUuid();
    const chemin = `${dossier}/${nom.slice(0, 2)}/${nom}`;
    const absolu = this.absolu(chemin);
    await mkdir(dirname(absolu), { recursive: true, mode: 0o700 });
    // `flush` : écrit sur le disque avant que la base ne s'y réfère, même en cas de coupure
    await writeFile(absolu, contenu, { flag: 'wx', mode: 0o600, flush: true });
    return chemin;
  }

  async lire(chemin: string): Promise<Buffer> {
    try {
      return await readFile(this.absolu(chemin));
    } catch (erreur) {
      if ((erreur as NodeJS.ErrnoException).code === 'ENOENT') {
        this.journal.error(`Fichier absent du disque : ${chemin}`);
        throw new NotFoundException('Fichier absent du disque');
      }

      throw erreur;
    }
  }

  /** À appeler une fois la base à jour : un échec est signalé, sans annuler l'opération. */
  async supprimer(chemins: (string | null)[]): Promise<void> {
    for (const chemin of chemins) {
      if (!chemin) {
        continue;
      }

      try {
        await rm(this.absolu(chemin), { force: true });
      } catch (erreur) {
        this.journal.error(`Fichier non supprimé : ${chemin}`, erreur);
      }
    }
  }

  private absolu(chemin: string): string {
    const racine = resolve(
      this.config.get<string>('DOSSIER_FICHIERS') || 'fichiers',
    );
    const absolu = resolve(racine, chemin);

    if (!absolu.startsWith(racine + sep)) {
      throw new Error('Chemin hors du dossier des fichiers');
    }

    return absolu;
  }
}
