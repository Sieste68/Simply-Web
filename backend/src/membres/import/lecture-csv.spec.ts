import { lireCsv } from './lecture-csv';

describe('lireCsv', () => {
  it('lit un CSV de tableur français : point-virgule, guillemets, BOM, lignes vides', () => {
    const texte =
      '\uFEFFNom;Prénom;Notes\r\nMartin;Marie;"Dit ""Mimi"";\r\nseconde ligne"\r\n;;\r\n\r\nDurand;Paul;\r\n';
    const csv = lireCsv(Buffer.from(texte, 'utf8'));
    expect(csv.Encodage).toBe('UTF-8');
    expect(csv.Separateur).toBe(';');
    expect(csv.Titres).toEqual(['Nom', 'Prénom', 'Notes']);
    expect(csv.Lignes).toEqual([
      {
        Numero: 2,
        Valeurs: ['Martin', 'Marie', 'Dit "Mimi";\r\nseconde ligne'],
      },
      // La ligne 2 en occupe deux ; ;; et la ligne vide sont ignorées
      { Numero: 6, Valeurs: ['Durand', 'Paul', ''] },
    ]);
  });

  it('reconnaît Windows-1252 et la tabulation (fichier de 4D)', () => {
    const csv = lireCsv(Buffer.from('Nom\tPrénom\nLefèvre\tAndré', 'latin1'));
    expect(csv.Encodage).toBe('Windows-1252');
    expect(csv.Separateur).toBe('\t');
    expect(csv.Lignes[0].Valeurs).toEqual(['Lefèvre', 'André']);
  });

  it('reconnaît la virgule, même avec des points-virgules dans un champ', () => {
    const csv = lireCsv(
      Buffer.from('Nom,Notes,Ville\nA,"x;y;z",Paris', 'utf8'),
    );
    expect(csv.Separateur).toBe(',');
    expect(csv.Lignes[0].Valeurs).toEqual(['A', 'x;y;z', 'Paris']);
  });
});
