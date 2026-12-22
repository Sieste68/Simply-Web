import {
  createCipheriv,
  createDecipheriv,
  diffieHellman,
  generateKeyPairSync,
  hkdfSync,
  randomBytes,
} from 'node:crypto';
import type { KeyObject } from 'node:crypto';
import { once } from 'node:events';
import { createReadStream, createWriteStream } from 'node:fs';
import { open, stat } from 'node:fs/promises';
import { PassThrough, Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createGunzip, createGzip } from 'node:zlib';
import type { ClePriveeChiffree } from './cles';
import { lirePublique } from './cles';

/**
 * Fichier de sauvegarde (version 1) :
 * `MAGIE`, longueur de l'en-tête (4 octets), en-tête JSON en clair,
 * puis les entrées compressées (gzip) et chiffrées (AES-256-GCM), puis l'étiquette GCM (16 octets).
 * La clé AES vient d'un échange X25519 entre une clé jetable et la clé publique de l'association :
 * seule la clé privée, ouverte par la phrase secrète, la retrouve. L'en-tête est authentifié avec le reste.
 * Entrée : longueur du nom (4 octets), nom UTF-8, longueur des données (8 octets), données.
 */
export const MAGIE = Buffer.from('SIMPLYASSO-SAUVEGARDE\n');
const ETIQUETTE = 16;
const INFO = 'Simply Asso Web, sauvegarde v1';

export interface EnTete {
  Version: 1;
  /** Date et heure de la sauvegarde (ISO). */
  Date: string;
  /** Empreinte de la paire de clés de l'association. */
  Empreinte: string;
  /** Copie de la clé privée enfermée : le fichier et la phrase suffisent à restaurer. */
  Privee: ClePriveeChiffree;
  /** Clé publique jetable (SPKI DER, base64). */
  Jetable: string;
  Iv: string;
}

const cleAes = (secret: Buffer, iv: Buffer) =>
  Buffer.from(hkdfSync('sha256', secret, iv, INFO, 32));

/** Écrit une sauvegarde entrée par entrée, en flux : rien n'est gardé entier en mémoire. */
export class EcritureSauvegarde {
  private readonly entree = new PassThrough();
  private readonly fin: Promise<void>;
  private echec: unknown = null;

  private constructor(
    sortie: Writable,
    enTete: Buffer,
    cle: Buffer,
    iv: Buffer,
  ) {
    const chiffre = createCipheriv('aes-256-gcm', cle, iv);
    chiffre.setAAD(enTete);
    sortie.write(enTete);
    this.fin = pipeline(
      this.entree,
      createGzip(),
      chiffre,
      async function* (source) {
        for await (const morceau of source) yield morceau as Buffer;
        yield chiffre.getAuthTag();
      },
      sortie,
    );
    this.fin.catch((erreur: unknown) => {
      this.echec = erreur;
    });
  }

  static ouvrir(
    chemin: string,
    cles: { Publique: string; Privee: ClePriveeChiffree; Empreinte: string },
    date = new Date(),
  ): EcritureSauvegarde {
    const jetable = generateKeyPairSync('x25519');
    const iv = randomBytes(12);
    const secret = diffieHellman({
      privateKey: jetable.privateKey,
      publicKey: lirePublique(cles.Publique),
    });
    const json = Buffer.from(
      JSON.stringify({
        Version: 1,
        Date: date.toISOString(),
        Empreinte: cles.Empreinte,
        Privee: cles.Privee,
        Jetable: jetable.publicKey
          .export({ type: 'spki', format: 'der' })
          .toString('base64'),
        Iv: iv.toString('base64'),
      } satisfies EnTete),
    );
    const longueur = Buffer.alloc(4);
    longueur.writeUInt32BE(json.length);
    return new EcritureSauvegarde(
      createWriteStream(chemin, { flags: 'wx', mode: 0o600 }),
      Buffer.concat([MAGIE, longueur, json]),
      cleAes(secret, iv),
      iv,
    );
  }

  private async pousser(morceau: Buffer): Promise<void> {
    if (this.echec) throw this.echec;

    if (!this.entree.write(morceau)) {
      // Disque plein ou dossier partagé perdu : la chaîne s'arrête, on ne doit pas attendre « drain » sans fin
      await Promise.race([
        once(this.entree, 'drain'),
        this.fin.then(() => {
          throw new Error('Écriture de la sauvegarde interrompue');
        }),
      ]);
    }

    if (this.echec) throw this.echec;
  }

  async ajouter(nom: string, donnees: Buffer): Promise<void> {
    const n = Buffer.from(nom);
    const tetes = Buffer.alloc(12);
    tetes.writeUInt32BE(n.length, 0);
    tetes.writeBigUInt64BE(BigInt(donnees.length), 4);
    await this.pousser(
      Buffer.concat([tetes.subarray(0, 4), n, tetes.subarray(4)]),
    );
    await this.pousser(donnees);
  }

  async fermer(): Promise<void> {
    this.entree.end();
    await this.fin;
  }

  /** Abandon : le flux s'arrête ; le fichier partiel est à effacer par l'appelant. */
  async abandonner(): Promise<void> {
    this.entree.destroy(new Error('Sauvegarde abandonnée'));
    await this.fin.catch(() => undefined);
  }
}

export class SauvegardeIllisible extends Error {}

/** Lit l'en-tête en clair : version, date, empreinte, clé privée enfermée. */
export async function lireEnTete(
  chemin: string,
): Promise<{ enTete: EnTete; brut: Buffer; taille: number }> {
  const fichier = await open(chemin, 'r');

  try {
    const debut = Buffer.alloc(MAGIE.length + 4);
    await fichier.read(debut, 0, debut.length, 0);

    if (!debut.subarray(0, MAGIE.length).equals(MAGIE)) {
      throw new SauvegardeIllisible(
        "Ce fichier n'est pas une sauvegarde de Simply Asso Web",
      );
    }

    const longueur = debut.readUInt32BE(MAGIE.length);
    const { size } = await fichier.stat();

    if (longueur > 64 * 1024 || debut.length + longueur + ETIQUETTE > size) {
      throw new SauvegardeIllisible('Sauvegarde abîmée (en-tête)');
    }

    const json = Buffer.alloc(longueur);
    await fichier.read(json, 0, longueur, debut.length);
    const enTete = JSON.parse(json.toString()) as EnTete;

    if (enTete.Version !== 1) {
      throw new SauvegardeIllisible(
        `Version de sauvegarde inconnue (${String(enTete.Version)}) : restaurer avec une version plus récente`,
      );
    }

    return { enTete, brut: Buffer.concat([debut, json]), taille: size };
  } finally {
    await fichier.close();
  }
}

/**
 * Parcourt les entrées d'une sauvegarde. Le dernier appel de `surEntree` peut précéder
 * le contrôle de l'étiquette : ne rien appliquer avant que la promesse ne soit tenue
 * (d'où deux lectures à la restauration : vérifier, puis appliquer).
 */
export async function lireSauvegarde(
  chemin: string,
  privee: KeyObject,
  surEntree: (nom: string, donnees: Buffer) => Promise<void> | void,
): Promise<EnTete> {
  const { enTete, brut, taille } = await lireEnTete(chemin);
  const iv = Buffer.from(enTete.Iv, 'base64');
  const secret = diffieHellman({
    privateKey: privee,
    publicKey: lirePublique(enTete.Jetable),
  });
  const dechiffre = createDecipheriv('aes-256-gcm', cleAes(secret, iv), iv);
  dechiffre.setAAD(brut);
  const etiquette = Buffer.alloc(ETIQUETTE);
  const fichier = await open(chemin, 'r');
  await fichier.read(etiquette, 0, ETIQUETTE, taille - ETIQUETTE);
  await fichier.close();
  dechiffre.setAuthTag(etiquette);

  const lecteur = new LecteurEntrees(surEntree);

  try {
    await pipeline(
      createReadStream(chemin, {
        start: brut.length,
        end: taille - ETIQUETTE - 1,
      }),
      dechiffre,
      createGunzip(),
      lecteur,
    );
  } catch (erreur) {
    if (erreur instanceof SauvegardeIllisible) throw erreur;
    throw new SauvegardeIllisible(
      'Sauvegarde abîmée ou modifiée : son contenu ne correspond plus à son sceau de chiffrement',
    );
  }

  if (!lecteur.complet()) {
    throw new SauvegardeIllisible('Sauvegarde abîmée (fin incomplète)');
  }

  return enTete;
}

/** Taille d'un fichier, ou null s'il n'existe pas. */
export async function tailleFichier(chemin: string): Promise<number | null> {
  try {
    return (await stat(chemin)).size;
  } catch {
    return null;
  }
}

/** Découpe le flux déchiffré en entrées, sans recopier ce qui est déjà lu. */
class LecteurEntrees extends Writable {
  private morceaux: Buffer[] = [];
  private disponible = 0;
  /** Nom et taille de l'entrée en cours, une fois sa tête lue. */
  private courante: { nom: string; taille: number } | null = null;

  constructor(
    private readonly surEntree: (
      nom: string,
      donnees: Buffer,
    ) => Promise<void> | void,
  ) {
    super();
  }

  /** Retire `n` octets du début (n <= disponible). */
  private prendre(n: number): Buffer {
    const sortie = Buffer.allocUnsafe(n);
    let copie = 0;

    while (copie < n) {
      const tete = this.morceaux[0];
      const part = Math.min(tete.length, n - copie);
      tete.copy(sortie, copie, 0, part);
      copie += part;

      if (part === tete.length) this.morceaux.shift();
      else this.morceaux[0] = tete.subarray(part);
    }

    this.disponible -= n;
    return sortie;
  }

  /** Premiers octets sans les retirer. */
  private regarder(n: number): Buffer {
    const sortie = this.prendre(n);
    this.morceaux.unshift(sortie);
    this.disponible += n;
    return sortie;
  }

  override _write(
    morceau: Buffer,
    _codage: BufferEncoding,
    suite: (erreur?: Error | null) => void,
  ): void {
    this.morceaux.push(morceau);
    this.disponible += morceau.length;
    this.avancer().then(() => suite(), suite);
  }

  private async avancer(): Promise<void> {
    for (;;) {
      if (!this.courante) {
        if (this.disponible < 4) return;
        const n = this.regarder(4).readUInt32BE(0);
        if (n > 4096)
          throw new SauvegardeIllisible('Sauvegarde abîmée (entrée)');
        if (this.disponible < 4 + n + 8) return;
        const tete = this.prendre(4 + n + 8);
        this.courante = {
          nom: tete.subarray(4, 4 + n).toString(),
          taille: Number(tete.readBigUInt64BE(4 + n)),
        };
      }

      if (this.disponible < this.courante.taille) return;
      const { nom, taille } = this.courante;
      this.courante = null;
      await this.surEntree(nom, this.prendre(taille));
    }
  }

  complet(): boolean {
    return !this.courante && this.disponible === 0;
  }
}
