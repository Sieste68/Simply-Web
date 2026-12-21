import { dateFr } from '../dates';
import { echapper, imprimer } from '../impression';
import type { Activite, Participant } from '../types';

/**
 * Feuille de présence d'une activité (Activite_impressionPresent dans 4D) :
 * logo, nom de l'association, participants et case de présence.
 */
export async function imprimerPresence(
  activite: Activite,
  participants: Participant[],
): Promise<void> {
  const titre = `Participation à ${activite.Description || activite.Code}${
    activite.DateDebut ? ` du ${dateFr(activite.DateDebut)}` : ''
  }`;
  const lignes = participants
    .map(
      (p) =>
        `<tr class="ligne"><td>${echapper(p.NomComplet)}</td><td class="case">${p.Present ? '☑' : '☐'}</td></tr>`,
    )
    .join('');

  await imprimer({
    titre,
    tableau: `<thead><tr><th>Participant</th><th class="case">Présent</th></tr></thead><tbody>${lignes}</tbody>`,
    styles:
      'td.case, th.case { width: 80px; text-align: center; font-size: 18px; }',
  });
}
