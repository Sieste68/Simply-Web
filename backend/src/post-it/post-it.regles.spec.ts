import { jourLimite, quandTexte, texteSansStyle } from './post-it.regles';

describe('Post-it', () => {
  it('jour limite : délai compté en jours, changement de mois et d’année compris', () => {
    expect(jourLimite('2026-12-23', 30)).toBe('2026-11-23');
    expect(jourLimite('2026-03-01', 1)).toBe('2026-02-28');
    expect(jourLimite('2027-01-05', 10)).toBe('2026-12-26');
  });

  it('date et heure écrites comme dans 4D', () => {
    expect(quandTexte('2026-12-23', 18 * 3600 + 5 * 60 + 7)).toBe(
      '23/12/2026 à 18:05:07',
    );
  });

  it('texte stylé de 4D ramené à du texte simple', () => {
    expect(
      texteSansStyle(
        '<SPAN STYLE="font-weight:bold">Réunion</SPAN> jeudi<br/>Salle &lt;B&gt; &amp; café\r\nFin',
      ),
    ).toBe('Réunion jeudi\nSalle <B> & café\nFin');
  });
});
