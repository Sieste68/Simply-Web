import { createContext } from 'react';

/** Signal envoyé par Paramètres, Version (« Relancer l'assistant »). */
export const OUVRIR_ASSISTANT = 'simplyasso-ouvrir-assistant';

/**
 * Les formulaires des Paramètres y signalent une saisie non enregistrée : l'assistant demande alors confirmation
 * avant de changer d'étape. Hors de l'assistant, rien n'écoute. (Fichier à part : Formulaire et l'assistant
 * s'importeraient l'un l'autre.)
 */
export const SuiviSaisie = createContext<((modifie: boolean) => void) | null>(
  null,
);
