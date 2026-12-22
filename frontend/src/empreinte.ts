import { appeler } from './api';
import { dateFr } from './dates';
import { echapper } from './impression';

/** Dernier sceau d'une suite : imprimé, il témoigne de toutes les pièces jusqu'à elle. */
export interface Empreinte {
  Suite: 'recus' | 'caisse';
  /** `XXXX-XXXX-XXXX`. */
  Code: string;
  Sceau: string;
  Rang: number;
  /** Reçu : numéro ; mouvement : description. */
  Piece: string;
  /** Reçu : délivré le ; mouvement : vérifié le. */
  Date: string | null;
  /** Mouvement : sa date. */
  DatePiece: string | null;
}

export const lireEmpreintes = () =>
  appeler<{ Recus: Empreinte | null; Caisse: Empreinte | null }>(
    'GET',
    '/sceaux/empreintes',
  );

/** Description de la pièce d'une empreinte, en texte. */
export const pieceEmpreinte = (e: Empreinte) =>
  e.Suite === 'recus'
    ? `reçu n° ${e.Piece}, délivré le ${dateFr(e.Date)}`
    : `mouvement « ${e.Piece} » du ${dateFr(e.DatePiece)}, vérifié le ${dateFr(e.Date)} (${e.Rang}e de la suite)`;

/** Cadre imprimé au bas du registre des reçus ou du journal de caisse. */
export function blocEmpreinte(
  e: Empreinte | null,
  suite: Empreinte['Suite'],
): string {
  const quoi = suite === 'recus' ? 'des reçus fiscaux' : 'de la caisse';
  const document = suite === 'recus' ? 'ce registre' : 'ce journal';
  const cadre =
    'margin-top:18px;border:1.5px solid #000;padding:10px 12px;font-size:12px;break-inside:avoid';

  if (!e) {
    return `<div style="${cadre}"><strong>Empreinte ${quoi}</strong> : aucune pièce scellée pour l'instant.</div>`;
  }

  const pieces =
    suite === 'recus'
      ? `<b>tous</b> les reçus délivrés jusqu'au n° ${echapper(e.Piece)}`
      : `<b>tous</b> les mouvements vérifiés jusqu'à ce dernier ; les mouvements non vérifiés n'en font pas partie : vérifiez la caisse avant d'imprimer`;
  return `<div style="${cadre}">
<strong style="display:block;font-size:13px;margin-bottom:6px">Empreinte ${quoi} au ${new Date().toLocaleDateString('fr-FR')} — à garder avec ${document}</strong>
<div style="display:grid;grid-template-columns:auto 1fr;gap:3px 12px;align-items:baseline">
<span>Code de contrôle</span><span style="font-family:ui-monospace,Menlo,monospace;font-size:20px;font-weight:700;letter-spacing:2px">${echapper(e.Code)}</span>
<span>Dernière pièce scellée</span><span>${echapper(pieceEmpreinte(e))}</span>
<span>Sceau complet</span><span style="font-family:ui-monospace,Menlo,monospace;font-size:10px;word-break:break-all">${echapper(e.Sceau)}</span>
</div>
<div style="margin-top:6px">Ce code résume ${pieces}. Plus tard, dans Paramètres, Contrôle des sceaux, saisissez-le : si une pièce ancienne a été modifiée ou supprimée depuis, il ne sera plus retrouvé.</div>
</div>`;
}
