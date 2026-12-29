import { useEffect, useState } from 'react';
import { appeler } from '../api';

/** Statut de la licence (backend : src/licence/licence.regles.ts). */
export interface EtatLicence {
  Statut: 'essai' | 'licencie' | 'lecture-seule';
  DureeEssai: number;
  DebutEssai: string;
  FinEssai: string;
  JoursRestants: number;
  Licence: {
    numero: string;
    nom: string;
    identifiant: string;
    TypeIdentifiant: 'RNA' | 'SIREN' | 'registre' | null;
    emise: string;
    serie: number;
    Par: string;
  } | null;
  Probleme: string;
  Ecarts: string[];
}

export interface Commande {
  Editeur: {
    Nom: string;
    Adresse: string[];
    Email: string;
    Tarif: number;
    TarifEnLettres: string;
  };
  Association: {
    Nom: string;
    Adresse: string[];
    Email: string;
    RNA: string;
    SIREN: string;
  };
  Version: string;
  Serie: number;
  /** Copie cachée à l'association proposée (réglage par défaut) et son adresse (vide : impossible). */
  CopieAssociation: boolean;
  EmailAssociation: string;
  Objet: string;
  Texte: string;
  Manques: string[];
}

/** Signal envoyé après la saisie d'une clé : le bandeau se relit. */
export const LICENCE_MODIFIEE = 'simplyasso-licence-modifiee';

export function signalerLicenceModifiee(): void {
  window.dispatchEvent(new Event(LICENCE_MODIFIEE));
}

/** État de la licence, relu quand `cle` change (rubrique ouverte) et après la saisie d'une clé. */
export function useLicence(cle?: unknown): EtatLicence | undefined {
  const [etat, setEtat] = useState<EtatLicence>();

  useEffect(() => {
    let actif = true;
    const lire = () =>
      appeler<EtatLicence>('GET', '/licence')
        .then((lu) => actif && setEtat(lu))
        // Sans réponse : pas de bandeau, l'onglet Licence dira l'erreur
        .catch(() => undefined);

    void lire();
    window.addEventListener(LICENCE_MODIFIEE, lire);
    return () => {
      actif = false;
      window.removeEventListener(LICENCE_MODIFIEE, lire);
    };
  }, [cle]);

  return etat;
}

/** « 2027-02-22 » devient « 22 février 2027 ». */
export function dateLongue(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** Libellé de l'identifiant de la licence. */
export function libelleIdentifiant(
  licence: NonNullable<EtatLicence['Licence']>,
): string {
  return licence.TypeIdentifiant === 'registre'
    ? `Registre : ${licence.identifiant}`
    : `${licence.TypeIdentifiant ?? ''} ${licence.identifiant}`.trim();
}
