import { SetMetadata } from '@nestjs/common';
import { PERMIS_LECTURE_SEULE } from './licence.regles';

/**
 * Route d'écriture permise après l'essai sans licence (décision B) : connexion, réglages, utilisateurs,
 * sauvegardes et restauration, saisie de la clé, documents de pièces déjà enregistrées.
 */
export const PermisEnLectureSeule = () =>
  SetMetadata(PERMIS_LECTURE_SEULE, true);
