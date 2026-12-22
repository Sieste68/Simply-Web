import {
  DECLARATION_VIDE,
  domicile,
  lireDeclaration,
  manques,
} from './declaration';

const complete = {
  ...DECLARATION_VIDE,
  Prenoms: 'Marie Louise',
  Profession: 'Infirmière',
  Nationalite: 'Française',
  Adresse1: '3 Rue Haute',
  CP: '67000',
  Ville: 'Strasbourg',
  Pays: 'France',
};
const personne = { Nom: 'MARTIN', Fonction: 'Président' };

describe('Déclaration des dirigeants', () => {
  it('loi 1901 : profession exigée, naissance non', () => {
    expect(manques(personne, complete, false)).toEqual([]);
    expect(manques(personne, { ...complete, Profession: ' ' }, false)).toEqual([
      'profession',
    ]);
  });

  it('droit local : naissance exigée, profession non', () => {
    expect(manques(personne, { ...complete, Profession: '' }, true)).toEqual([
      'date de naissance',
      'lieu de naissance',
    ]);
    expect(
      manques(
        personne,
        {
          ...complete,
          Profession: '',
          DateNaissance: '1970-05-02',
          LieuNaissance: 'Colmar',
        },
        true,
      ),
    ).toEqual([]);
  });

  it('sans informations : tout est signalé', () => {
    expect(manques(personne, null, false)).toEqual([
      'prénoms',
      'profession',
      'nationalité',
      'domicile',
    ]);
  });

  it('lit la colonne JSON avec prudence', () => {
    expect(lireDeclaration(null)).toBeNull();
    expect(lireDeclaration([1])).toBeNull();
    expect(lireDeclaration({ Prenoms: 'Paul', CP: 67000 })).toEqual({
      ...DECLARATION_VIDE,
      Prenoms: 'Paul',
    });
  });

  it('écrit le domicile sur une ligne', () => {
    expect(domicile(complete)).toBe('3 Rue Haute, 67000 Strasbourg');
    expect(domicile({ ...complete, Pays: 'Belgique' })).toBe(
      '3 Rue Haute, 67000 Strasbourg, Belgique',
    );
  });
});
