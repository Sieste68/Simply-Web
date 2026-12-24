/**
 * Commande d'une licence (décision G) : texte du bon de commande imprimable, repris de la lettre d'achat de 4D
 * (`Resources/achat.txt` du composant QualiSoft) et adapté : licence pour une série majeure (décision C),
 * identifiant de l'association (décision D), sans la question Mac ou Windows.
 */
import type { Tarif } from './cle-licence';
import { EDITEUR } from './editeur';

export interface CoordonneesCommande {
  Nom: string;
  Adresse: string[];
  Email: string;
  /** RNA (ou référence au registre en Alsace-Moselle) des Paramètres, Reçus fiscaux ; '' si absent. */
  RNA: string;
  /** SIREN des Paramètres, Association ; '' si absent. */
  SIREN: string;
}

export interface Commande {
  Editeur: typeof EDITEUR & { Tarif: number; TarifEnLettres: string };
  Association: CoordonneesCommande;
  Version: string;
  Serie: number;
  Objet: string;
  /** Corps de la lettre, sans les évolutions souhaitées (ajoutées à l'envoi ou laissées en blanc à l'impression). */
  Texte: string;
  /** Ce qui manque pour que la licence puisse être émise ; vide si rien. */
  Manques: string[];
}

export function identifiantCommande(c: CoordonneesCommande): string {
  return [c.RNA && `RNA ${c.RNA}`, c.SIREN && `SIREN ${c.SIREN}`]
    .filter(Boolean)
    .join(', ');
}

export function preparerCommande(
  association: CoordonneesCommande,
  version: string,
  serie: number,
  tarif: Tarif,
): Commande {
  const Editeur = {
    ...EDITEUR,
    Tarif: tarif.montant,
    TarifEnLettres: tarif.lettres,
  };
  const montant = tarif.montant.toLocaleString('fr-FR', {
    minimumFractionDigits: Number.isInteger(tarif.montant) ? 0 : 2,
  });

  const Manques = [
    !association.Nom.trim() &&
      "le nom de l'association (Paramètres, Association)",
    !association.RNA &&
      !association.SIREN &&
      'le numéro RNA (Paramètres, Reçus fiscaux) ou le SIRET (Paramètres, Association) : il figurera sur la licence',
  ].filter((m): m is string => !!m);

  const Texte = [
    'Madame, Monsieur,',
    '',
    `Notre association utilise Simply Asso Web (version ${version}) et souhaite acquérir une licence. Nous vous ` +
      `faisons parvenir un règlement de ${montant} € TTC (${tarif.lettres}) correspondant au prix ` +
      `d'une licence pour une utilisation complète et non limitée dans le temps de la série ${serie}.x de ` +
      'Simply Asso Web.',
    '',
    `Licence à établir au nom de : ${association.Nom.trim() || '…'}`,
    `Identifiant de l'association : ${identifiantCommande(association) || '…'}`,
    '',
    'Une facture nous sera adressée aux coordonnées ci-dessus.',
  ].join('\n');

  return {
    Editeur,
    Association: association,
    Version: version,
    Serie: serie,
    Objet: `Commande d'une licence Simply Asso Web : ${association.Nom.trim() || 'association'}`,
    Texte,
    Manques,
  };
}

/** Message envoyé à l'éditeur : coordonnées, lettre, évolutions souhaitées, formule de politesse. */
export function messageCommande(
  commande: Commande,
  evolutions: string,
  informee: boolean,
): string {
  const a = commande.Association;
  return [
    a.Nom,
    ...a.Adresse,
    ...(a.Email ? [`Courriel : ${a.Email}`] : []),
    '',
    commande.Texte,
    '',
    evolutions.trim()
      ? `Évolutions souhaitées :\n${evolutions.trim()}`
      : 'Évolutions souhaitées : aucune pour le moment.',
    '',
    `Nous souhaitons être tenus informés des évolutions de Simply Asso Web par courriel : ${informee ? 'oui' : 'non'}.`,
    '',
    "Dans l'attente, veuillez agréer, Madame, Monsieur, l'expression de nos salutations distinguées.",
  ].join('\n');
}
