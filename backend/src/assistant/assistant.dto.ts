import { IsIn } from 'class-validator';
import { ETATS_ASSISTANT, type EtatAssistant } from './assistant.regles';

/** `en-cours` : relancer ; `termine` ; `ecarte` (« Ne plus afficher »). */
export class EtatAssistantDto {
  @IsIn(ETATS_ASSISTANT)
  Etat: EtatAssistant;
}
