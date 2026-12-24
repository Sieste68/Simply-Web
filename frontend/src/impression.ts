import { appeler } from './api';

/** Rend un texte sans effet dans une page HTML. */
export const echapper = (texte: string) =>
  texte.replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  );

/** Imprime un tableau avec le logo et le nom de l'association. */
export async function imprimer({
  titre,
  tableau,
  avant = '',
  apres = '',
  styles = '',
  paysage = false,
}: {
  titre: string;
  /** Contenu HTML du tableau, textes déjà échappés. */
  tableau: string;
  /** HTML placé entre le titre et le tableau. */
  avant?: string;
  /** HTML placé après le tableau (empreinte des sceaux). */
  apres?: string;
  styles?: string;
  paysage?: boolean;
}): Promise<void> {
  const [{ Nom }, images] = await Promise.all([
    appeler<{ Nom: string }>('GET', '/parametres/association'),
    appeler<{ logo: boolean }>('GET', '/parametres/images'),
  ]);
  // Marges de page à zéro : le navigateur n'a plus la place d'ajouter son
  // en-tête (« about:srcdoc »). Le tableau « feuille » rend les marges, car son
  // en-tête et son pied vides se répètent sur chaque page imprimée.
  const page = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">
<title>${echapper(titre)}</title>
<style>
  @page { margin: 0;${paysage ? ' size: A4 landscape;' : ''} }
  body { font-family: system-ui, sans-serif; margin: 0; color: #000; }
  .feuille > * > tr > td { border: 0; padding: 0 15mm; }
  .feuille > thead > tr > td, .feuille > tfoot > tr > td { height: 15mm; }
  tr.ligne { break-inside: avoid; }
  header { display: flex; align-items: center; gap: 16px; margin-bottom: 16px; }
  header img { max-height: 70px; max-width: 200px; }
  h1 { font-size: 18px; margin: 0 0 12px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { border: 1px solid #999; padding: 6px 8px; text-align: left; }
  footer { margin-top: 16px; font-size: 12px; color: #555; }
  ${styles}
</style></head><body>
<table class="feuille" role="presentation"><thead><tr><td></td></tr></thead>
<tfoot><tr><td></td></tr></tfoot><tbody><tr><td>
<header>${images.logo ? `<img src="/api/parametres/images/logo" alt="">` : ''}<strong>${echapper(Nom)}</strong></header>
<h1>${echapper(titre)}</h1>
${avant}<table>${tableau}</table>${apres}
<footer>Imprimé le ${new Date().toLocaleDateString('fr-FR')}</footer>
</td></tr></tbody></table>
</body></html>`;

  imprimerHtml(page);
}

/** Imprime une page HTML complète, dans un cadre invisible. */
export function imprimerHtml(page: string): void {
  document.getElementById('impression')?.remove();
  const cadre = document.createElement('iframe');
  cadre.id = 'impression';
  cadre.title = 'Impression';
  cadre.setAttribute('aria-hidden', 'true');
  cadre.style.cssText =
    'position:fixed;width:0;height:0;border:0;visibility:hidden';
  cadre.srcdoc = page;
  // Impression une fois le logo chargé
  cadre.onload = () => cadre.contentWindow?.print();
  document.body.append(cadre);
}
