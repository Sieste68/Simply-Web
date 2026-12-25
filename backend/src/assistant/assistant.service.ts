import { ConflictException, Injectable } from '@nestjs/common';
import {
  CleFiche,
  FichesXDataService,
} from '../parametres/fiches-xdata.service';
import { ParametresService } from '../parametres/parametres.service';
import type { UtilisateurPublic } from '../utilisateurs/utilisateurs.service';
import {
  decision,
  type EtatAssistant,
  type FicheAssistant,
} from './assistant.regles';

const FICHE: CleFiche = { XNom: 'Assistant', XType: 'Configuration' };

export interface EtatPublic {
  /** Vrai : l'interface ouvre l'assistant (administrateur seulement). */
  AOuvrir: boolean;
  Etat: EtatAssistant | null;
  Par: string;
  Le: string;
}

/** État de l'assistant de première ouverture, dans une fiche XData (aucune migration). */
@Injectable()
export class AssistantService {
  constructor(
    private readonly fiches: FichesXDataService,
    private readonly parametres: ParametresService,
  ) {}

  async etat(connecte: UtilisateurPublic): Promise<EtatPublic> {
    let fiche = await this.lire();
    const choix = decision(
      fiche,
      connecte.Administrateur,
      fiche ? '' : (await this.parametres.lireAssociation()).Nom,
    );

    if (choix === 'creer') {
      fiche = await this.ecrire('en-cours', connecte);
    }

    return {
      AOuvrir: choix !== 'rien',
      Etat: fiche?.Etat ?? null,
      Par: fiche?.Par ?? '',
      Le: fiche?.Le ?? '',
    };
  }

  async modifier(
    Etat: EtatAssistant,
    connecte: UtilisateurPublic,
  ): Promise<EtatPublic> {
    // Nom de l'association obligatoire (demande du 25/12/2026) : l'assistant ne se ferme pas pour de bon sans lui
    if (
      Etat !== 'en-cours' &&
      !(await this.parametres.lireAssociation()).Nom.trim()
    ) {
      throw new ConflictException(
        "Le nom de l'association est obligatoire : saisissez-le et enregistrez-le à l'étape Association.",
      );
    }

    await this.ecrire(Etat, connecte);
    return this.etat(connecte);
  }

  private async lire(): Promise<FicheAssistant | null> {
    const fiche = await this.fiches.lireObjet<FicheAssistant>(FICHE);
    return fiche?.Etat ? (fiche as FicheAssistant) : null;
  }

  private async ecrire(
    Etat: EtatAssistant,
    connecte: UtilisateurPublic,
  ): Promise<FicheAssistant> {
    const fiche: FicheAssistant = {
      Etat,
      Par: `${connecte.Prenom} ${connecte.Nom}`.trim(),
      Le: new Date().toISOString(),
    };
    await this.fiches.ecrireObjet(FICHE, fiche);
    return fiche;
  }
}
