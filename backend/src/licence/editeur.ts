import type { Tarif } from './cle-licence';

/**
 * Éditeur, repris de Simply Asso (4D) le 24/12/2026 : formulaire `DLG_LettreAchat` du composant QualiSoft (adresse)
 * et message de fin d'essai (adresse électronique). Confirmé par l'éditeur le 24/12/2026.
 */
export const EDITEUR = {
  Nom: 'Association QualiSoft',
  Adresse: ['75 bis, rue de Cuire', '69004 LYON', 'FRANCE'],
  Email: 'info@association-qualisoft.eu',
};

/**
 * Tarif d'une licence pour une série majeure (décision C), inscrit dans l'application : repris de 4D
 * (`ZProcessDemarre`). Sert tant que le tarif publié (fichier signé, `tarif.service.ts`) n'a pas pu être lu.
 */
export const TARIF_INTEGRE: Tarif = {
  montant: 250,
  lettres: 'deux cent cinquante euros',
  date: '2026-12-24',
};

/** Fichier public du tarif, signé par l'éditeur (commande `tarif` du script `outils/licence/licence.sh`). */
export const ADRESSE_TARIF =
  'https://raw.githubusercontent.com/Sieste68/simply-asso-web-tarif/main/tarif.json';
