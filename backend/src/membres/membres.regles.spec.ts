import {
  emailEnvoi,
  ecrireDate,
  lireDate,
  nomComplet,
  normaliserTelephone,
} from './membres.regles';

describe('Règles des membres', () => {
  it("affiche l'entreprise, sinon nom et prénom", () => {
    expect(nomComplet({ Nom: 'DUPONT', Prenom: 'Jean', Entreprise: '' })).toBe(
      'DUPONT Jean',
    );
    expect(nomComplet({ Nom: 'DUPONT', Prenom: '', Entreprise: '' })).toBe(
      'DUPONT',
    );
    expect(
      nomComplet({ Nom: 'DUPONT', Prenom: 'Jean', Entreprise: 'ACME' }),
    ).toBe('ACME');
  });

  it.each([
    ['0601020304', '06 01 02 03 04'],
    ['06.01.02.03.04', '06 01 02 03 04'],
    ['+33 6 01 02 03 04', '06 01 02 03 04'],
    ['0692871051', '+262 692 87 10 51'], // La Réunion, saisi comme en métropole
    ['+262 692 87 10 51', '+262 692 87 10 51'],
    ['06 92 87 10 51', '+262 692 87 10 51'], // ancienne forme, convertie
    ['0690123456', '+590 690 12 34 56'], // Guadeloupe
    ['0596701234', '+596 596 70 12 34'], // Martinique, fixe
    ['0639012345', '+262 639 01 23 45'], // Mayotte
    ['+261 34 12 345 67', '+261 34 12 345 67'], // Madagascar
    ['0 800 12 34 56', '08 00 12 34 56'], // numéro vert
    ['0556123456', '05 56 12 34 56'], // Bordeaux : reste en métropole
    ['0262123456', '+262 262 12 34 56'], // La Réunion, fixe
    ['0594201234', '+594 594 20 12 34'], // Guyane, fixe
    ['09 70 12 34 56', '09 70 12 34 56'],
    ['+32 2 555 12 12', '+32 2 555 12 12'],
    ['06 01 02 03', null],
    ['06 01 02 03 04 05', null],
    ['00 00 00 00 00', null],
    ['jean@exemple.fr', null],
  ])('vérifie le téléphone %s', (saisie, attendu) => {
    expect(normaliserTelephone(saisie)).toBe(attendu);
  });

  it('refuse les dates impossibles', () => {
    const date = lireDate('2024-02-29');
    expect(date && ecrireDate(date)).toBe('2024-02-29');
    expect(lireDate('2023-02-29')).toBeNull();
    expect(lireDate('2024-13-01')).toBeNull();
  });
});

describe("Adresse d'envoi d'un membre", () => {
  const lien = (
    PK_UUID: string,
    Nom: string,
    adresse = '',
    supprime = false,
  ) => ({
    PK_UUID,
    Nom,
    Prenom: '',
    Entreprise: '',
    DateSuppression: supprime ? new Date() : null,
    allContacts: adresse ? [{ Coordonnee: adresse }] : [],
  });
  const membre = (
    propre: string,
    associe: ReturnType<typeof lien> | null,
    payeur: ReturnType<typeof lien> | null,
  ) => ({
    PK_UUID: 'M',
    allContacts: propre ? [{ Coordonnee: propre }] : [],
    FamilleToMembres: associe,
    billTo: payeur,
  });

  it("prend la sienne, sinon celle de l'Associé à, sinon celle du Facturation à", () => {
    const tete = lien('T', 'TETE', 't@exemple.fr');
    const payeur = lien('P', 'PAYEUR', 'p@exemple.fr');
    expect(emailEnvoi(membre('m@exemple.fr', tete, payeur))).toEqual({
      Email: 'm@exemple.fr',
      EmailDe: null,
    });
    expect(emailEnvoi(membre('', tete, payeur))).toEqual({
      Email: 't@exemple.fr',
      EmailDe: 'TETE',
    });
    expect(emailEnvoi(membre('', lien('T', 'TETE'), payeur))).toEqual({
      Email: 'p@exemple.fr',
      EmailDe: 'PAYEUR',
    });
  });

  it('ignore la fiche elle-même et les fiches supprimées', () => {
    expect(
      emailEnvoi(
        membre(
          '',
          lien('M', 'LUI', 'm@exemple.fr'),
          lien('P', 'PAYEUR', 'p@exemple.fr', true),
        ),
      ),
    ).toEqual({ Email: '', EmailDe: null });
  });
});
