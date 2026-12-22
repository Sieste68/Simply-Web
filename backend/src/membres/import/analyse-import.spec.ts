import { NATURES_CONTACT } from '../membres.regles';
import { dateImport, lireLigne, reconnaitreColonnes } from './analyse-import';

describe('reconnaitreColonnes', () => {
  it('reconnaît les titres sans casse ni accents, signale les inconnus', () => {
    const c = reconnaitreColonnes([
      'NOM',
      'prenom',
      'E-mail',
      'Portable',
      'Code Postal',
      'Pointure',
    ]);
    expect(c.Erreur).toBeNull();
    expect(c.Rangs).toEqual({
      Nom: 0,
      Prenom: 1,
      'Mail perso': 2,
      'Tél mobile': 3,
      CP: 4,
    });
    expect(c.Ignorees).toEqual(['Pointure']);
  });

  it('exige une colonne Nom ou Entreprise, et refuse un champ en double', () => {
    expect(reconnaitreColonnes(['Prénom', 'Ville']).Erreur).toMatch(/Nom/);
    expect(reconnaitreColonnes(['Nom', 'Mail', 'E-mail']).Erreur).toMatch(
      /Mail perso/,
    );
  });
});

describe('dateImport', () => {
  it('lit les dates des tableurs', () => {
    expect(dateImport('12/04/1975')).toBe('1975-04-12');
    expect(dateImport('2/4/1975')).toBe('1975-04-02');
    expect(dateImport('12.04.1975')).toBe('1975-04-12');
    expect(dateImport('1975-04-12')).toBe('1975-04-12');
    expect(dateImport('12/04/1975 00:00')).toBe('1975-04-12');
    expect(dateImport('31/02/1975')).toBeNull();
    expect(dateImport('12/04/75')).toBeNull();
  });
});

describe('lireLigne', () => {
  const colonnes = reconnaitreColonnes([
    'Nom',
    'Prénom',
    'Civilité',
    'Actif',
    'Date de naissance',
    'Adresse',
    'CP',
    'Ville',
    'Pays',
    'Téléphone',
    'Mail',
    'SIREN',
  ]);

  it('met en forme comme une saisie à la main', () => {
    const l = lireLigne(
      [
        '  martin ',
        'marie-claire',
        'Mme',
        'oui',
        '12/04/1975',
        '3 rue haute',
        '67000',
        'strasbourg',
        '',
        '0601020304',
        'Marie@Exemple.FR',
        '',
      ],
      colonnes,
    );
    expect(l.Erreurs).toEqual([]);
    expect(l.Membre).toMatchObject({
      Nom: 'MARTIN',
      Prenom: 'Marie-Claire',
      Civilite: false,
      Actif: true,
    });
    expect(l.Membre.DatedeNaissance?.toISOString()).toBe(
      '1975-04-12T00:00:00.000Z',
    );
    expect(l.Adresse).toEqual({
      Adresse1: '3 Rue Haute',
      Adresse2: '',
      CP: '67000',
      Ville: 'Strasbourg',
      Pays: 'France',
    });
    expect(l.Contacts).toEqual([
      { Nature: 'Tél perso', Coordonnee: '06 01 02 03 04' },
      { Nature: 'Mail perso', Coordonnee: 'marie@exemple.fr' },
    ]);
  });

  it('liste chaque erreur de la ligne', () => {
    const l = lireLigne(
      [
        '',
        '',
        'Docteur',
        'peut-être',
        '01/01/2999',
        '',
        '',
        '',
        '',
        '12',
        'marie@',
        '123',
      ],
      colonnes,
    );
    expect(l.Erreurs).toEqual([
      "Civilité : « Docteur » n'est pas compris",
      "Actif : « peut-être » n'est pas compris",
      'Date de naissance : la date est dans le futur',
      'Le nom ou l’entreprise est obligatoire',
      "SIREN : « 123 » n'est pas valide (9 chiffres)",
      expect.stringMatching(/^Tél perso : « 12 »/),
      expect.stringMatching(/^Mail perso : « marie@ »/),
    ]);
    expect(l.Adresse).toBeNull();
  });

  it('laisse vides les champs absents (ni civilité ni actif imposés)', () => {
    const l = lireLigne(['Durand'], colonnes);
    expect(l.Erreurs).toEqual([]);
    expect(l.Membre.Civilite).toBeUndefined();
    expect(l.Membre.Actif).toBeUndefined();
    expect(l.Contacts).toEqual([]);
  });
});

describe('colonnes de contact', () => {
  it('reprennent toutes les natures de la fiche', () => {
    const c = reconnaitreColonnes(NATURES_CONTACT);
    expect(Object.keys(c.Rangs)).toEqual(NATURES_CONTACT);
  });
});
