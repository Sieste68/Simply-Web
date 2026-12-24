import {
  attenteAvant,
  dureeEstimee,
  messageEchec,
  regrouperParAdresse,
  RYTHME,
} from './convocation.regles';

describe('Convocation : règles', () => {
  it('envoie un seul message par adresse, sans tenir compte des majuscules', () => {
    const envois = regrouperParAdresse([
      {
        MembreUUID: 'A',
        Nom: 'Martin Anne',
        Fonction: '',
        Email: 'famille@exemple.fr',
        EmailDe: null,
      },
      {
        MembreUUID: 'B',
        Nom: 'Martin Paul',
        Fonction: '',
        Email: 'Famille@Exemple.fr',
        EmailDe: 'Martin Anne',
      },
      {
        MembreUUID: 'C',
        Nom: 'Durand Luc',
        Fonction: '',
        Email: '',
        EmailDe: null,
      },
      {
        MembreUUID: 'D',
        Nom: 'Petit Eve',
        Fonction: 'Trésorière',
        Email: 'eve@exemple.fr',
        EmailDe: null,
      },
    ]);
    expect(envois).toEqual([
      {
        Adresse: 'famille@exemple.fr',
        Membres: [
          { MembreUUID: 'A', Nom: 'Martin Anne' },
          { MembreUUID: 'B', Nom: 'Martin Paul' },
        ],
      },
      {
        Adresse: 'eve@exemple.fr',
        Membres: [{ MembreUUID: 'D', Nom: 'Petit Eve' }],
      },
    ]);
  });

  it('respecte le rythme : pause courte, pause longue après chaque lot', () => {
    expect(attenteAvant(0, RYTHME)).toBe(0);
    expect(attenteAvant(1, RYTHME)).toBe(3000);
    expect(attenteAvant(30, RYTHME)).toBe(30_000);
    expect(attenteAvant(31, RYTHME)).toBe(3000);
    expect(dureeEstimee(1, RYTHME)).toBe(0);
    // 29 pauses courtes, puis une longue avant le 31e message
    expect(dureeEstimee(31, RYTHME)).toBe(29 * 3000 + 30_000);
  });

  it("garde l'explication d'un échec, sans le détail technique", () => {
    expect(
      messageEchec(
        new Error(
          "Échec de l'envoi. Adresse refusée.\nDétail technique : 550 5.1.1",
        ),
      ),
    ).toBe("Échec de l'envoi. Adresse refusée.");
    expect(messageEchec('autre')).toBe('autre');
  });
});
