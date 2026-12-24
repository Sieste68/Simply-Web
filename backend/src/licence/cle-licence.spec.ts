import { generateKeyPairSync, sign } from 'node:crypto';
import {
  lireClePrivee,
  normaliserIdentifiant,
  signerLicence,
  textePublic,
  typeIdentifiant,
  verifierLicence,
  type Licence,
} from './cle-licence';

/** Clés jetables : la vraie clé privée de l'éditeur n'est jamais dans le dépôt. */
const editeur = generateKeyPairSync('ed25519');
const autre = generateKeyPairSync('ed25519');
const publique = textePublic(editeur.privateKey);

const LICENCE: Licence = {
  numero: '0001',
  nom: 'Les Amis du Vieux Moulin',
  identifiant: 'W751234567',
  emise: '2026-12-24',
  serie: 0,
};

describe('Clé de licence', () => {
  it('accepte une clé signée par l’éditeur, même recopiée avec des retours à la ligne', () => {
    const cle = signerLicence(LICENCE, editeur.privateKey);

    expect(cle.startsWith('SAW1.')).toBe(true);
    expect(verifierLicence(cle, publique, 0)).toEqual({
      valable: true,
      licence: LICENCE,
    });
    expect(
      verifierLicence(` ${cle.slice(0, 40)}\n${cle.slice(40)} `, publique, 0)
        .valable,
    ).toBe(true);
    // Accents et apostrophes du nom conservés
    const accents = { ...LICENCE, nom: "Association d'Éducation Populaire" };
    const resultat = verifierLicence(
      signerLicence(accents, editeur.privateKey),
      publique,
      0,
    );
    expect(resultat.valable && resultat.licence.nom).toBe(accents.nom);
  });

  it('refuse une clé modifiée d’un seul caractère, où qu’il soit', () => {
    const cle = signerLicence(LICENCE, editeur.privateKey);

    for (let i = 5; i < cle.length; i++) {
      if (cle[i] === '.') continue;
      const modifiee =
        cle.slice(0, i) + (cle[i] === 'A' ? 'B' : 'A') + cle.slice(i + 1);
      expect(verifierLicence(modifiee, publique, 0).valable).toBe(false);
    }
  });

  it('refuse une clé signée par une autre clé privée', () => {
    const cle = signerLicence(LICENCE, autre.privateKey);

    expect(verifierLicence(cle, publique, 0)).toMatchObject({
      valable: false,
      raison: 'signature',
    });
  });

  it('refuse un nom ou une série changés en gardant la signature', () => {
    const cle = signerLicence(LICENCE, editeur.privateKey);
    const [prefixe, , signature] = cle.split('.');
    const faux = Buffer.from(
      JSON.stringify({ ...LICENCE, nom: 'Autre association', serie: 9 }),
    ).toString('base64url');

    expect(
      verifierLicence(`${prefixe}.${faux}.${signature}`, publique, 0),
    ).toMatchObject({
      valable: false,
      raison: 'signature',
    });
  });

  it('vaut pour sa série et les précédentes, pas pour les suivantes', () => {
    const cle = signerLicence({ ...LICENCE, serie: 1 }, editeur.privateKey);

    expect(verifierLicence(cle, publique, 0).valable).toBe(true);
    expect(verifierLicence(cle, publique, 1).valable).toBe(true);
    expect(verifierLicence(cle, publique, 2)).toMatchObject({
      valable: false,
      raison: 'serie',
    });
  });

  it('refuse un texte qui n’est pas une clé', () => {
    for (const texte of [
      '',
      'SAW1',
      'SAW1..',
      'SAW2.abc.def',
      '123456789012345',
      'SAW1.a.b.c',
      'SAW1.a+b.c',
    ]) {
      expect(verifierLicence(texte, publique, 0)).toMatchObject({
        valable: false,
        raison: 'format',
      });
    }
  });

  it('refuse un contenu signé mais incorrect', () => {
    // Signé avec la bonne clé, mais sans identifiant : seul un éditeur distrait pourrait le faire
    const contenu = Buffer.from(
      JSON.stringify({ ...LICENCE, identifiant: 42 }),
    ).toString('base64url');
    const signe = `SAW1.${contenu}`;
    const cle = `${signe}.${sign(null, Buffer.from(signe), editeur.privateKey).toString('base64url')}`;

    expect(verifierLicence(cle, publique, 0)).toMatchObject({
      valable: false,
      raison: 'contenu',
    });
  });

  it('refuse de signer un contenu incorrect', () => {
    expect(() =>
      signerLicence(
        { ...LICENCE, identifiant: '751234567' },
        editeur.privateKey,
      ),
    ).toThrow('Identifiant');
    expect(() =>
      signerLicence({ ...LICENCE, nom: ' ' }, editeur.privateKey),
    ).toThrow('Nom');
    expect(() =>
      signerLicence({ ...LICENCE, serie: -1 }, editeur.privateKey),
    ).toThrow('Série');
  });

  it('accepte un RNA, un SIREN ou une référence au registre du tribunal', () => {
    expect(typeIdentifiant('W751234567')).toBe('RNA');
    expect(typeIdentifiant('W2A1000123')).toBe('RNA');
    expect(typeIdentifiant('732829320')).toBe('SIREN');
    expect(typeIdentifiant('TJ Mulhouse vol. 45 folio 12')).toBe('registre');
    for (const faux of [
      'w751234567',
      'W75123456',
      '732829321',
      '75123456',
      'Mulhouse',
      '12345 6',
      ' TJ Metz 4',
      '',
    ]) {
      expect(typeIdentifiant(faux)).toBeNull();
    }
    const cle = signerLicence(
      { ...LICENCE, identifiant: 'TJ Strasbourg vol. 12 n° 345' },
      editeur.privateKey,
    );
    expect(verifierLicence(cle, publique, 0).valable).toBe(true);
  });

  it('écrit l’identifiant de façon habituelle', () => {
    expect(normaliserIdentifiant(' w751234567 ')).toBe('W751234567');
    expect(normaliserIdentifiant('732 829 320')).toBe('732829320');
    expect(normaliserIdentifiant('  TJ  Metz   vol. 3  ')).toBe(
      'TJ Metz vol. 3',
    );
  });

  it('lit seulement une clé privée Ed25519', () => {
    const pem = editeur.privateKey
      .export({ format: 'pem', type: 'pkcs8' })
      .toString();
    expect(textePublic(lireClePrivee(pem))).toBe(publique);

    const rsa = generateKeyPairSync('rsa', { modulusLength: 2048 });
    expect(() =>
      lireClePrivee(
        rsa.privateKey.export({ format: 'pem', type: 'pkcs8' }).toString(),
      ),
    ).toThrow('Ed25519');
  });
});
