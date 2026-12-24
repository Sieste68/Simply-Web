import { generateKeyPairSync } from 'node:crypto';
import {
  signerLicence,
  signerTarif,
  textePublic,
  verifierTarif,
} from './cle-licence';
import { TARIF_INTEGRE } from './editeur';
import { TarifService } from './tarif.service';

/** Clés jetables : la vraie clé privée de l'éditeur n'est jamais dans le dépôt. */
const editeur = generateKeyPairSync('ed25519');
const autre = generateKeyPairSync('ed25519');
const publique = textePublic(editeur.privateKey);
const TARIF = {
  montant: 290,
  lettres: 'deux cent quatre-vingt-dix euros',
  date: '2027-03-01',
};

describe('Tarif signé', () => {
  it('accepte le tarif signé par l’éditeur, refuse tout autre', () => {
    const texte = signerTarif(TARIF, editeur.privateKey);

    expect(verifierTarif(texte, publique)).toEqual(TARIF);
    expect(
      verifierTarif(signerTarif(TARIF, autre.privateKey), publique),
    ).toBeNull();
    expect(
      verifierTarif(texte.replace('SAWT1.', 'SAWT1.A'), publique),
    ).toBeNull();
    // Une clé de licence n'est pas un tarif
    const licence = signerLicence(
      {
        numero: '1',
        nom: 'A',
        identifiant: 'W751234567',
        emise: '2027-01-01',
        serie: 0,
      },
      editeur.privateKey,
    );
    expect(verifierTarif(licence, publique)).toBeNull();
  });

  it('refuse de signer un tarif incorrect', () => {
    expect(() =>
      signerTarif({ ...TARIF, montant: 0 }, editeur.privateKey),
    ).toThrow('Montant');
    expect(() =>
      signerTarif({ ...TARIF, montant: 10.005 }, editeur.privateKey),
    ).toThrow('Montant');
    expect(() =>
      signerTarif({ ...TARIF, lettres: ' ' }, editeur.privateKey),
    ).toThrow('lettres');
    expect(() =>
      signerTarif({ ...TARIF, date: '1/3/2027' }, editeur.privateKey),
    ).toThrow('Date');
  });
});

describe('Tarif en vigueur', () => {
  const lecture = jest.spyOn(globalThis, 'fetch');
  const fichier = (contenu: unknown, statut = 200) =>
    lecture.mockResolvedValueOnce(
      new Response(JSON.stringify(contenu), { status: statut }),
    );
  const service = () =>
    new TarifService(publique, 'https://exemple.test/tarif.json');

  afterEach(() => lecture.mockReset());
  afterAll(() => lecture.mockRestore());

  it('prend le tarif publié, et ne relit pas avant le lendemain', async () => {
    const tarifs = service();
    fichier({ tarif: signerTarif(TARIF, editeur.privateKey) });

    expect(await tarifs.actuel()).toEqual(TARIF);
    expect(await tarifs.actuel()).toEqual(TARIF);
    expect(lecture).toHaveBeenCalledTimes(1);
  });

  it('garde le tarif de l’application si le fichier est faux, ancien ou absent', async () => {
    fichier({ tarif: signerTarif(TARIF, autre.privateKey) });
    expect(await service().actuel()).toEqual(TARIF_INTEGRE);

    fichier({
      tarif: signerTarif({ ...TARIF, date: '2020-01-01' }, editeur.privateKey),
    });
    expect(await service().actuel()).toEqual(TARIF_INTEGRE);

    fichier({}, 404);
    expect(await service().actuel()).toEqual(TARIF_INTEGRE);

    lecture.mockRejectedValueOnce(new Error('pas de réseau'));
    expect(await service().actuel()).toEqual(TARIF_INTEGRE);
  });

  it('ne lit rien quand la recherche est coupée', async () => {
    const avant = process.env.VERIFICATION_MISES_A_JOUR;
    process.env.VERIFICATION_MISES_A_JOUR = 'non';

    try {
      expect(await service().actuel()).toEqual(TARIF_INTEGRE);
      expect(lecture).not.toHaveBeenCalled();
    } finally {
      process.env.VERIFICATION_MISES_A_JOUR = avant;
    }
  });
});
