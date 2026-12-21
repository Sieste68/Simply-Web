import { createHash } from 'node:crypto';
import type { Prisma } from '../generated/prisma/client';
import { ecrireDate } from '../membres/membres.regles';

type Ligne = Prisma.CaisseGetPayload<object>;

const jour = (d: Date | null) => (d ? ecrireDate(d) : '');

/**
 * Sceau d'un mouvement vérifié : empreinte SHA-256 de son contenu, sens compris (absent dans 4D),
 * et du sceau du mouvement vérifié juste avant. Le code d'imputation n'en fait pas partie : simple
 * classement, il doit pouvoir être renommé.
 * « v1 » : à changer avec la composition, pour que les anciens sceaux restent vérifiables.
 */
export function scellerMouvement(m: Ligne, sceauPrecedent: string): string {
  const contenu = JSON.stringify([
    m.PK_UUID,
    m.RangVerification,
    m.Recette,
    jour(m.DateEmission),
    jour(m.DateCloture),
    m.Description,
    m.MontantHT.toFixed(2),
    m.MontantTVA.toFixed(2),
    m.MontantTTC.toFixed(2),
    m.TypePaiement,
    m.NumeroCheque,
    m.PieceNumero,
    m.CotisationSociale,
    m.ReglementUUID ?? '',
    m.AnnuleUUID ?? '',
    sceauPrecedent,
  ]);
  return `v1:${createHash('sha256').update(contenu).digest('hex')}`;
}
