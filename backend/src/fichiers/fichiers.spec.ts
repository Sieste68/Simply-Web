import { ConfigService } from '@nestjs/config';
import {
  decouperNom,
  enTeteTelechargement,
  typeImage,
  typeJustificatif,
} from './fichiers.regles';
import { FichiersService } from './fichiers.service';

describe('Fichiers', () => {
  it('découpe et nettoie les noms', () => {
    expect(decouperNom('reçu.2024.pdf')).toEqual({
      Nom: 'reçu.2024',
      Extension: '.pdf',
    });
    expect(decouperNom('e\u0301te\u0301.txt').Nom).toBe('été');
    expect(decouperNom('../../a\n.pdf')).toEqual({
      Nom: '....a',
      Extension: '.pdf',
    });
    expect(decouperNom(' ')).toEqual({ Nom: 'document', Extension: '' });
  });

  it('reconnaît une image à son contenu et refuse le SVG', () => {
    expect(typeImage(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg');
    expect(typeImage(Buffer.from('RIFF0000WEBP', 'latin1'))).toBe('image/webp');
    expect(typeImage(Buffer.from('<svg></svg>'))).toBeNull();
    expect(typeImage(Buffer.alloc(0))).toBeNull();
  });

  it('reconnaît un justificatif à son contenu', () => {
    expect(typeJustificatif(Buffer.from('%PDF-1.7'))).toEqual({
      type: 'application/pdf',
      Extension: '.pdf',
    });
    expect(
      typeJustificatif(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))?.Extension,
    ).toBe('.jpg');
    expect(typeJustificatif(Buffer.from('<html>'))).toBeNull();
  });

  it('protège le nom dans l’en-tête', () => {
    expect(enTeteTelechargement(`l'été".pdf`)).toBe(
      "attachment; filename*=UTF-8''l%27%C3%A9t%C3%A9%22.pdf",
    );
  });

  it('refuse un chemin hors du dossier', async () => {
    const service = new FichiersService({
      get: () => '/tmp/inexistant-simplyweb',
    } as unknown as ConfigService);
    await expect(service.lire('../secret')).rejects.toThrow(/hors du dossier/);
    await expect(service.lire('/etc/hosts')).rejects.toThrow(/hors du dossier/);
  });
});
