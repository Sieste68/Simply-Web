import type { Prisma } from '../generated/prisma/client';
import { ecrireDate } from '../membres/membres.regles';
import { empreinte } from '../sceaux/empreinte';

type Ligne = Prisma.CaisseGetPayload<object>;

const jour = (d: Date | null) => (d ? ecrireDate(d) : '');

/**
 * Sceau d'un mouvement vérifié : empreinte SHA-256 de son contenu, sens compris (absent dans 4D),
 * et du sceau du mouvement vérifié juste avant. Le code d'imputation n'en fait pas partie : simple
 * classement, il doit pouvoir être renommé.
 * « v1 » sans clé, « v2 » avec la clé des sceaux (même contenu) ; changer la composition demande un autre préfixe.
 */
export function scellerMouvement(
  m: Ligne,
  sceauPrecedent: string,
  cle: Buffer | null = null,
): string {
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
  return empreinte(contenu, cle);
}
