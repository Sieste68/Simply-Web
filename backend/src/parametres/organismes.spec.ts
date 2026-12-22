import { manques } from './recus-fiscaux.service';
import { TYPES_ORGANISME } from './organismes';

const ifi = (code: string) => TYPES_ORGANISME.find((t) => t.Code === code)?.IFI;

describe('Réduction d’IFI par type d’organisme', () => {
  it('suit la liste limitative de l’article 978', () => {
    expect(ifi('loi1901')).toBe('non');
    expect(ifi('alsaceMoselle')).toBe('non');
    expect(ifi('recherche')).toBe('oui');
    expect(ifi('intermediaire')).toBe('oui');
    expect(ifi('utilitePublique')).toBe('selon');
    expect(
      TYPES_ORGANISME.filter((t) => t.IFI === 'selon').every(
        (t) => t.ConditionIFI,
      ),
    ).toBe(true);
  });

  it('signale un réglage IFI enregistré avant le contrôle', () => {
    const association = {
      Nom: 'Club',
      Adresse1: '1 rue',
      CP: '67000',
      Ville: 'Strasbourg',
      SIREN: '732829320',
    };
    const fiche = {
      NumeroRNA: '',
      Pays: 'France',
      Objet: 'Yoga',
      TypeOrganisme: 'loi1901',
      TypeAutre: '',
      DateDecret: '',
      DatePublication: '',
      DateArrete: '',
      DateAgrement: '',
      Article200: true,
      Article978: true,
      Article238: false,
      SignataireNom: 'Jean',
      SignataireQualite: 'Président',
      DroitConfirme: true,
      Confirmation: null,
    };
    expect(manques(fiche, association)).toEqual([
      "décocher l'article 978 (IFI), auquel ce type d'organisme n'ouvre pas droit",
    ]);
    expect(manques({ ...fiche, Article978: false }, association)).toEqual([]);
  });
});
