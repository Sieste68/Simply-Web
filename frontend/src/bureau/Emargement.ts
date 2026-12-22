import { dateFr } from '../dates';
import { echapper, imprimer } from '../impression';

export interface ReglagesEmargement {
  /** « Réunion du bureau », « Assemblée générale »… */
  Objet: string;
  /** AAAA-MM-JJ ; vide : à remplir à la main. */
  Date: string | null;
  /** Vide : à remplir à la main. */
  Lieu: string;
  /** Lignes sans nom en bas de la feuille (invités, personnes ajoutées). */
  LignesVides: number;
  /** Assemblée générale seulement : membres inactifs imprimés aussi. */
  AvecInactifs: boolean;
}

/** Une personne à faire signer. */
export interface LigneEmargement {
  Nom: string;
  /** Fonction dans le bureau ; vide pour un simple membre. */
  Fonction: string;
}

/** Vrai si la réunion est une assemblée générale, ordinaire ou extraordinaire : tous les membres signent. */
export function estAssembleeGenerale(objet: string): boolean {
  return /assembl[ée]e\s+g[ée]n[ée]rale|^\s*ag[eo]?\b/i.test(objet);
}

const BLANC = '<span class="blanc"></span>';

/**
 * Feuille d'émargement (CA_Emargement dans 4D) : logo, nom de l'association,
 * date de la réunion, puis chaque personne, sa fonction et une case pour la signature.
 */
export async function imprimerEmargement(
  personnes: LigneEmargement[],
  { Objet, Date, Lieu, LignesVides }: ReglagesEmargement,
): Promise<void> {
  const lignes = [
    ...personnes.map(
      (p) =>
        `<tr class="ligne"><td>${echapper(p.Nom)}</td><td>${echapper(
          p.Fonction,
        )}</td><td></td></tr>`,
    ),
    ...Array.from(
      { length: LignesVides },
      () => '<tr class="ligne"><td></td><td></td><td></td></tr>',
    ),
  ].join('');

  await imprimer({
    titre: Objet.trim() || 'Feuille d’émargement',
    avant: `<p class="reunion">Réunion du : ${
      Date ? echapper(dateFr(Date)) : BLANC
    }</p><p class="reunion">Lieu : ${
      Lieu.trim() ? echapper(Lieu.trim()) : BLANC
    }</p>`,
    tableau: `<thead><tr><th>Nom</th><th>Fonction</th><th class="signature">Signature</th></tr></thead><tbody>${lignes}</tbody>`,
    styles: `
      p.reunion { margin: 0 0 10px; }
      .blanc { display: inline-block; width: 70mm; border-bottom: 1px dotted #000; }
      tbody td { height: 14mm; }
      th.signature { width: 40%; }`,
  });
}
