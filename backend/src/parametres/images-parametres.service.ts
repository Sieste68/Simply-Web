import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { typeImage } from '../fichiers/fichiers.regles';
import type { FichierRecu } from '../fichiers/fichiers.service';
import { FichiersService } from '../fichiers/fichiers.service';
import { FichesXDataService } from './fiches-xdata.service';

/** Mêmes fiches XData que dans 4D. */
const FICHES = {
  logo: { XNom: 'Logo', XType: 'Configuration' },
  rib: { XNom: 'RIB', XType: 'Configuration' },
  // Absente de 4D : signature imprimée sur les reçus fiscaux
  signature: { XNom: 'Signature', XType: 'Configuration' },
};

export type NomImage = keyof typeof FICHES;

/** Formats que l'on sait placer dans un PDF de facture ; WebP exclu. */
const TYPES_ACCEPTES = ['image/jpeg', 'image/png'];

/** Logo et image du RIB de l'association, imprimés sur les factures et les devis. */
@Injectable()
export class ImagesParametresService {
  constructor(
    private readonly fiches: FichesXDataService,
    private readonly fichiers: FichiersService,
  ) {}

  async presentes(): Promise<Record<NomImage, boolean>> {
    const [logo, rib, signature] = await Promise.all([
      this.fiches.lireImage(FICHES.logo),
      this.fiches.lireImage(FICHES.rib),
      this.fiches.lireImage(FICHES.signature),
    ]);
    return {
      logo: logo !== null,
      rib: rib !== null,
      signature: signature !== null,
    };
  }

  async lire(nom: string): Promise<{ contenu: Buffer; type: string }> {
    const chemin = await this.fiches.lireImage(this.fiche(nom));

    if (!chemin) {
      throw new NotFoundException('Aucune image enregistrée');
    }

    const contenu = await this.fichiers.lire(chemin);
    return { contenu, type: typeImage(contenu) ?? 'application/octet-stream' };
  }

  async enregistrer(nom: string, fichier?: FichierRecu): Promise<void> {
    const fiche = this.fiche(nom);

    if (
      !fichier ||
      !TYPES_ACCEPTES.includes(typeImage(fichier.buffer) ?? '')
    ) {
      throw new BadRequestException("L'image doit être un JPEG ou un PNG");
    }

    const chemin = await this.fichiers.enregistrer('images', fichier.buffer);

    try {
      const ancien = await this.fiches.remplacerImage(fiche, chemin);
      await this.fichiers.supprimer([ancien]);
    } catch (erreur) {
      await this.fichiers.supprimer([chemin]);
      throw erreur;
    }
  }

  async supprimer(nom: string): Promise<void> {
    const ancien = await this.fiches.remplacerImage(this.fiche(nom), null);
    await this.fichiers.supprimer([ancien]);
  }

  private fiche(nom: string) {
    if (!Object.hasOwn(FICHES, nom)) {
      throw new NotFoundException('Image inconnue');
    }

    return FICHES[nom as NomImage];
  }
}
