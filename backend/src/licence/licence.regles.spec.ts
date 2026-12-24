import {
  ajouterJours,
  ecarts,
  etatEssai,
  fusionnerFiches,
  jourRetenu,
  joursEntre,
  memeNom,
  serieInstallee,
} from './licence.regles';

const LICENCE = {
  numero: '0001',
  nom: 'Les Amis du Moulin',
  identifiant: 'W751234567',
  emise: '2026-12-24',
  serie: 0,
};

describe('Règles de la licence', () => {
  it('compte 60 jours d’essai, puis la lecture seule', () => {
    expect(etatEssai('2026-01-01', '2026-01-01')).toMatchObject({
      Statut: 'essai',
      JoursRestants: 60,
      FinEssai: '2026-03-02',
    });
    expect(etatEssai('2026-01-01', '2026-03-01')).toMatchObject({
      Statut: 'essai',
      JoursRestants: 1,
    });
    expect(etatEssai('2026-01-01', '2026-03-02')).toMatchObject({
      Statut: 'lecture-seule',
      JoursRestants: 0,
    });
    expect(etatEssai('2026-01-01', '2027-01-01').JoursRestants).toBe(0);
  });

  it('compte les jours sans être gêné par le changement d’heure', () => {
    expect(joursEntre('2026-03-28', '2026-03-30')).toBe(2);
    expect(joursEntre('2026-10-24', '2026-10-26')).toBe(2);
    expect(ajouterJours('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('ne recule jamais : une horloge remise en arrière ne prolonge pas l’essai', () => {
    expect(jourRetenu('2026-05-01', '2026-06-01')).toBe('2026-06-01');
    expect(jourRetenu('2026-07-01', '2026-06-01')).toBe('2026-07-01');
    expect(jourRetenu('2026-07-01', null)).toBe('2026-07-01');
  });

  it('prend la série majeure de la version installée', () => {
    expect(serieInstallee('0.4.1')).toBe(0);
    expect(serieInstallee('1.2.0')).toBe(1);
    expect(serieInstallee('dev')).toBe(0);
  });

  it('compare les noms sans accents, casse ni ponctuation', () => {
    expect(memeNom('Les Amis du Moulin', 'LES AMIS DU MOULIN')).toBe(true);
    expect(memeNom("Association d'Éducation", 'association d education')).toBe(
      true,
    );
    expect(memeNom('Les Amis du Moulin', 'Les Amis du Lavoir')).toBe(false);
  });

  it('signale les écarts avec les Paramètres, sauf les réglages vides', () => {
    expect(ecarts(LICENCE, 'RNA', { Nom: '', SIREN: '', RNA: '' })).toEqual([]);
    expect(
      ecarts(LICENCE, 'RNA', {
        Nom: 'les amis du moulin',
        SIREN: '',
        RNA: 'w751234567',
      }),
    ).toEqual([]);
    const liste = ecarts(LICENCE, 'RNA', {
      Nom: 'Autre',
      SIREN: '',
      RNA: 'W750000000',
    });
    expect(liste).toHaveLength(2);
    expect(liste[0]).toContain('Autre');
    expect(
      ecarts({ ...LICENCE, identifiant: '732829320' }, 'SIREN', {
        Nom: '',
        SIREN: '552100554',
        RNA: '',
      }),
    ).toHaveLength(1);
  });

  it('fusionne la fiche après une restauration sans relancer l’essai', () => {
    const avant = {
      debut: '2026-01-01',
      vue: '2026-05-01',
      cle: 'CLE-AVANT',
      par: 'AD',
    };
    const ancienne = {
      debut: '2026-04-01',
      vue: '2026-04-10',
      cle: '',
      par: '',
    };
    const valable = (cle: string) => cle !== 'MAUVAISE';

    expect(fusionnerFiches(avant, null, valable)).toEqual(avant);
    expect(fusionnerFiches(null, ancienne, valable)).toEqual(ancienne);
    expect(fusionnerFiches(avant, ancienne, valable)).toEqual({ ...avant });
    expect(
      fusionnerFiches(
        avant,
        { ...ancienne, cle: 'CLE-SAUVEGARDE', par: 'JD' },
        valable,
      ),
    ).toEqual({
      ...avant,
      cle: 'CLE-SAUVEGARDE',
      par: 'JD',
    });
    expect(
      fusionnerFiches(avant, { ...ancienne, cle: 'MAUVAISE' }, valable)?.cle,
    ).toBe('CLE-AVANT');
  });
});
