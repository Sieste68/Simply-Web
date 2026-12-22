import { appeler } from './api';
import { dateFr } from './dates';
import { echapper } from './impression';

/** Dernier sceau d'une suite : imprimé, il témoigne de toutes les pièces jusqu'à elle. */
export interface Empreinte {
  Suite: 'factures' | 'recus' | 'caisse';
  /** `XXXX-XXXX-XXXX`. */
  Code: string;
  Sceau: string;
  Rang: number;
  /** Facture ou reçu : numéro ; mouvement : description. */
  Piece: string;
  /** Facture : vrai pour un avoir. */
  Avoir: boolean;
  /** Facture : émise le ; reçu : délivré le ; mouvement : vérifié le. */
  Date: string | null;
  /** Mouvement : sa date. */
  DatePiece: string | null;
}

export const lireEmpreintes = () =>
  appeler<{
    Factures: Empreinte | null;
    Recus: Empreinte | null;
    Caisse: Empreinte | null;
  }>('GET', '/sceaux/empreintes');

/** Description de la pièce d'une empreinte, en texte. */
export const pieceEmpreinte = (e: Empreinte) =>
  e.Suite === 'factures'
    ? `${e.Avoir ? 'avoir' : 'facture'} n° ${e.Piece}, émis${e.Avoir ? '' : 'e'} le ${dateFr(e.Date)}`
    : e.Suite === 'recus'
      ? `reçu n° ${e.Piece}, délivré le ${dateFr(e.Date)}`
      : `mouvement « ${e.Piece} » du ${dateFr(e.DatePiece)}, vérifié le ${dateFr(e.Date)} (${e.Rang}e de la suite)`;

/** Cadre imprimé au bas de la liste des factures, du registre des reçus ou du journal de caisse. */
export function blocEmpreinte(
  e: Empreinte | null,
  suite: Empreinte['Suite'],
): string {
  const { quoi, document } = {
    factures: { quoi: 'des factures', document: 'cette liste' },
    recus: { quoi: 'des reçus fiscaux', document: 'ce registre' },
    caisse: { quoi: 'de la caisse', document: 'ce journal' },
  }[suite];
  const cadre =
    'margin-top:18px;border:1.5px solid #000;padding:10px 12px;font-size:12px;break-inside:avoid';

  if (!e) {
    return `<div style="${cadre}"><strong>Empreinte ${quoi}</strong> : aucune pièce scellée pour l'instant.</div>`;
  }

  const pieces =
    suite === 'factures'
      ? `<b>toutes</b> les factures et tous les avoirs émis jusqu'au n° ${echapper(e.Piece)}, brouillons exclus`
      : suite === 'recus'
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
