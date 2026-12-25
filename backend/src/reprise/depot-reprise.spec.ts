import { cheminDepot } from './depot-reprise';

describe('cheminDepot', () => {
  it('ramène le chemin à sa place dans l’export', () => {
    expect(cheminDepot('export-reprise/tables/Membres.json')).toBe(
      'tables/Membres.json',
    );
    expect(cheminDepot('autre nom/manifeste.json')).toBe('manifeste.json');
    expect(cheminDepot('export-reprise/fichiers/A-Photo.png')).toBe(
      'fichiers/A-Photo.png',
    );
    expect(cheminDepot('export-reprise/export-xdata/images/L.png')).toBe(
      'export-xdata/images/L.png',
    );
    expect(cheminDepot('export-reprise\\export-xdata\\xdata.json')).toBe(
      'export-xdata/xdata.json',
    );
  });

  it('écarte les fichiers inutiles et les chemins dangereux', () => {
    for (const recu of [
      'export-reprise/export-xdata/blobs/x.bin',
      'export-reprise/.DS_Store',
      'export-reprise/tables/../../etc/passwd',
      '/etc/passwd',
      'fichiers/sous/dossier.pdf',
      'tables/Membres.txt',
      '../fichiers/x.pdf',
    ])
      expect(cheminDepot(recu)).toBeNull();
  });
});
