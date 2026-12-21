import { appeler } from '../api';
import { dateFr } from '../dates';
import type { Activite, Participant } from '../types';

const echapper = (texte: string) =>
  texte.replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  );

/**
 * Feuille de présence d'une activité (Activite_impressionPresent dans 4D) :
 * logo, nom de l'association, participants et case de présence.
 */
export async function imprimerPresence(
  activite: Activite,
  participants: Participant[],
): Promise<void> {
  const [{ Nom }, images] = await Promise.all([
    appeler<{ Nom: string }>('GET', '/parametres/association'),
    appeler<{ logo: boolean }>('GET', '/parametres/images'),
  ]);
  const titre = `Participation à ${activite.Description || activite.Code}${
    activite.DateDebut ? ` du ${dateFr(activite.DateDebut)}` : ''
  }`;
  const lignes = participants
    .map(
      (p) =>
        `<tr class="ligne"><td>${echapper(p.NomComplet)}</td><td class="case">${p.Present ? '☑' : '☐'}</td></tr>`,
    )
    .join('');
  // Marges de page à zéro : le navigateur n'a plus la place d'ajouter son
  // en-tête (« about:srcdoc »). Le tableau « feuille » rend les marges, car son
  // en-tête et son pied vides se répètent sur chaque page imprimée.
  const page = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">
<title>${echapper(titre)}</title>
<style>
  @page { margin: 0; }
  body { font-family: system-ui, sans-serif; margin: 0; color: #000; }
  .feuille > * > tr > td { border: 0; padding: 0 15mm; }
  .feuille > thead > tr > td, .feuille > tfoot > tr > td { height: 15mm; }
  tr.ligne { break-inside: avoid; }
  header { display: flex; align-items: center; gap: 16px; margin-bottom: 16px; }
  header img { max-height: 70px; max-width: 200px; }
  h1 { font-size: 18px; margin: 0 0 12px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { border: 1px solid #999; padding: 6px 8px; text-align: left; }
  td.case, th.case { width: 80px; text-align: center; font-size: 18px; }
  footer { margin-top: 16px; font-size: 12px; color: #555; }
</style></head><body>
<table class="feuille" role="presentation"><thead><tr><td></td></tr></thead>
<tfoot><tr><td></td></tr></tfoot><tbody><tr><td>
<header>${images.logo ? `<img src="/api/parametres/images/logo" alt="">` : ''}<strong>${echapper(Nom)}</strong></header>
<h1>${echapper(titre)}</h1>
<table><thead><tr><th>Participant</th><th class="case">Présent</th></tr></thead>
<tbody>${lignes}</tbody></table>
<footer>Imprimé le ${new Date().toLocaleDateString('fr-FR')}</footer>
</td></tr></tbody></table>
</body></html>`;

  document.getElementById('feuille-presence')?.remove();
  const cadre = document.createElement('iframe');
  cadre.id = 'feuille-presence';
  cadre.title = 'Feuille de présence';
  cadre.setAttribute('aria-hidden', 'true');
  cadre.style.cssText =
    'position:fixed;width:0;height:0;border:0;visibility:hidden';
  cadre.srcdoc = page;
  // Impression une fois le logo chargé
  cadre.onload = () => cadre.contentWindow?.print();
  document.body.append(cadre);
}
