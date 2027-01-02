import { nomSur, nomsUniques } from './archive';

describe('archive', () => {
  it('remplace les caractères interdits dans un nom de fichier', () => {
    expect(nomSur('a/b\\c:d*e?f"g<h>i|j.pdf')).toBe('a_b_c_d_e_f_g_h_i_j.pdf');
    expect(nomSur('..caché')).toBe('_caché');
    expect(nomSur('   ')).toBe('document');
  });

  it('numérote un nom déjà pris dans le même dossier, casse ignorée', () => {
    const unique = nomsUniques();
    expect(unique('devis.pdf')).toBe('devis.pdf');
    expect(unique('Devis.pdf')).toBe('Devis (2).pdf');
    expect(unique('devis.pdf')).toBe('devis (3).pdf');
    expect(unique('A/devis.pdf')).toBe('A/devis.pdf');
    expect(unique('notes')).toBe('notes');
    expect(unique('notes')).toBe('notes (2)');
  });
});
