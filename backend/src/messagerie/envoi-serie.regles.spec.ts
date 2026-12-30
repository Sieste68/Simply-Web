import {
  ADRESSES_PAR_MESSAGE,
  grouperEnLots,
  nombreMessages,
} from './envoi-serie.regles';

const envoi = (n: number) => ({
  Adresse: `m${n}@exemple.fr`,
  Membres: [{ MembreUUID: `M${n}`, Nom: `Membre ${n}` }],
});

describe('Envoi en série : lots en copie cachée', () => {
  it('répartit les adresses par 50, dans l’ordre', () => {
    const envois = Array.from({ length: 120 }, (_, i) => envoi(i));
    const lots = grouperEnLots(envois);
    expect(ADRESSES_PAR_MESSAGE).toBe(50);
    expect(lots.map((l) => l.Adresses.length)).toEqual([50, 50, 20]);
    expect(lots[1].Adresses[0]).toBe('m50@exemple.fr');
    expect(lots[2].Envois[19]).toBe(envois[119]);
    expect(grouperEnLots([])).toEqual([]);
  });

  it('compte une adresse par famille, 50 adresses par message', () => {
    const personnes = Array.from({ length: 101 }, (_, i) => ({
      MembreUUID: `M${i}`,
      Nom: `Membre ${i}`,
      // Deux personnes par adresse : 51 adresses
      Email: `f${Math.floor(i / 2)}@exemple.fr`,
      EmailDe: null,
    }));
    expect(nombreMessages(personnes)).toBe(2);
    expect(nombreMessages(personnes, 10)).toBe(6);
    expect(nombreMessages([])).toBe(0);
  });
});
