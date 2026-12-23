import { randomBytes } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { creerPaire, ouvrirPrivee, PhraseIncorrecte } from './cles';
import {
  EcritureSauvegarde,
  lireSauvegarde,
  SauvegardeIllisible,
} from './format';

describe('Fichier de sauvegarde', () => {
  const phrase = 'une phrase assez longue';
  let paire: Awaited<ReturnType<typeof creerPaire>>;
  let dossier: string;

  beforeAll(async () => {
    dossier = await mkdtemp(join(tmpdir(), 'sauvegarde-'));
    paire = await creerPaire(phrase);
  });

  afterAll(() => rm(dossier, { recursive: true, force: true }));

  const ecrire = async (nom: string, entrees: [string, Buffer][]) => {
    const chemin = join(dossier, nom);
    const e = EcritureSauvegarde.ouvrir(chemin, paire);
    for (const [n, d] of entrees) await e.ajouter(n, d);
    await e.fermer();
    return chemin;
  };

  const relire = async (chemin: string, p = phrase) => {
    const lues: [string, Buffer][] = [];
    await lireSauvegarde(
      chemin,
      await ouvrirPrivee(paire.Privee, p),
      (n, d) => {
        lues.push([n, d]);
      },
    );
    return lues;
  };

  it('relit à l’identique, gros fichier et entrée vide compris', async () => {
    const gros = randomBytes(3 * 1024 * 1024 + 7);
    const entrees: [string, Buffer][] = [
      ['base/Membres/000001.json', Buffer.from('[{"Nom":"ÉLOI"}]')],
      ['vide', Buffer.alloc(0)],
      ['fichiers/documents/AB/ABCDEF', gros],
    ];
    const chemin = await ecrire('a.sauvegarde', entrees);
    expect(await relire(chemin)).toEqual(entrees);
    // Rien en clair dans le fichier
    expect((await readFile(chemin)).includes(Buffer.from('ÉLOI'))).toBe(false);
  }, 30_000); // scrypt + 3 Mo : plus de 5 s quand la machine est chargée

  it('refuse une mauvaise phrase', async () => {
    await expect(
      ouvrirPrivee(paire.Privee, 'une autre phrase'),
    ).rejects.toThrow(PhraseIncorrecte);
  });

  it('refuse un fichier modifié, même d’un seul octet, ou tronqué', async () => {
    const chemin = await ecrire('b.sauvegarde', [
      ['x', Buffer.from('contenu à protéger')],
    ]);
    const original = await readFile(chemin);

    for (const position of [original.length - 30, original.length - 3]) {
      const abime = Buffer.from(original);
      abime[position] ^= 1;
      await writeFile(chemin, abime);
      await expect(relire(chemin)).rejects.toThrow(SauvegardeIllisible);
    }

    // En-tête modifié (authentifié lui aussi)
    const enTete = Buffer.from(original);
    const i = enTete.indexOf('"Date":"') + 9;
    enTete[i] = enTete[i] === 0x31 ? 0x32 : 0x31;
    await writeFile(chemin, enTete);
    await expect(relire(chemin)).rejects.toThrow(SauvegardeIllisible);

    await writeFile(chemin, original.subarray(0, original.length - 40));
    await expect(relire(chemin)).rejects.toThrow(SauvegardeIllisible);
    await writeFile(chemin, 'pas une sauvegarde');
    await expect(relire(chemin)).rejects.toThrow(SauvegardeIllisible);
  });
});
