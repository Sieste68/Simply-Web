import {
  ajouterMois,
  cleComposition,
  suiviDeclaration,
} from './suivi-declaration';

const base = {
  DateDeclaration: null,
  DateRecepisse: null,
  reference: '2026-03-14',
  plusRecent: true,
  inchange: false,
  droitLocal: false,
  aujourdhui: '2026-05-01',
};

describe('Suivi des déclarations', () => {
  it('ajoute 3 mois, fin de mois ramenée au dernier jour', () => {
    expect(ajouterMois('2026-03-14', 3)).toBe('2026-06-14');
    expect(ajouterMois('2026-11-30', 3)).toBe('2027-02-28');
    expect(ajouterMois('2027-11-30', 3)).toBe('2028-02-29');
    expect(ajouterMois('2026-10-31', 3)).toBe('2027-01-31');
  });

  it('à faire, puis en retard après 3 mois', () => {
    expect(suiviDeclaration(base)).toEqual({
      Etat: 'a-faire',
      Echeance: '2026-06-14',
    });
    expect(suiviDeclaration({ ...base, aujourdhui: '2026-06-14' }).Etat).toBe(
      'a-faire',
    );
    expect(suiviDeclaration({ ...base, aujourdhui: '2026-06-15' }).Etat).toBe(
      'en-retard',
    );
  });

  it('déclarée, puis récépissé reçu', () => {
    const declaree = { ...base, DateDeclaration: '2026-04-02' };
    expect(suiviDeclaration(declaree).Etat).toBe('declaree');
    expect(
      suiviDeclaration({ ...declaree, DateRecepisse: '2026-04-20' }).Etat,
    ).toBe('recue');
  });

  it('composition inchangée : rien à déclarer, sauf en droit local', () => {
    expect(suiviDeclaration({ ...base, inchange: true }).Etat).toBe(
      'sans-objet',
    );
    expect(
      suiviDeclaration({ ...base, inchange: true, droitLocal: true }).Etat,
    ).toBe('a-faire');
  });

  it("ancien mandat sans date : rien n'est signalé", () => {
    expect(
      suiviDeclaration({
        ...base,
        plusRecent: false,
        aujourdhui: '2030-01-01',
      }).Etat,
    ).toBe('non-renseignee');
  });

  it('compare les compositions sans tenir compte de l’ordre ni des variantes', () => {
    const a = [
      { MembreUUID: 'A', Nom: 'X', Prenom: 'Y', Fonction: 'Président' },
      {
        MembreUUID: null,
        Nom: 'Durand',
        Prenom: 'Paul',
        Fonction: 'Trésorier',
      },
    ];
    const b = [
      {
        MembreUUID: null,
        Nom: 'DURAND',
        Prenom: 'paul',
        Fonction: 'trésorier',
      },
      { MembreUUID: 'A', Nom: 'Z', Prenom: 'Y', Fonction: 'president' },
    ];
    expect(cleComposition(a)).toBe(cleComposition(b));
    expect(cleComposition(a)).not.toBe(
      cleComposition([{ ...a[0], Fonction: 'Secrétaire' }, a[1]]),
    );
  });
});
