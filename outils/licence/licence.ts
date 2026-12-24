/**
 * Fabrication des clés de licence Simply Asso Web : pour l'éditeur seulement, sur son Mac.
 * Jamais dans l'image Docker (.dockerignore). Node 22.18 ou plus récent, par le lanceur :
 *
 *   sh outils/licence/licence.sh creer-cles --dossier <dossier>
 *   sh outils/licence/licence.sh emettre --dossier <dossier> --nom "<association>" --identifiant W751234567 --serie 0
 *   sh outils/licence/licence.sh publique --dossier <dossier>
 *   sh outils/licence/licence.sh tarif --dossier <dossier> --montant 250 --lettres "deux cent cinquante euros" --sortie tarif.json
 *
 * <dossier> : dossier privé, HORS du dépôt (par exemple sur une clé USB chiffrée). Il contient :
 *   prive.pem    : clé privée Ed25519 (droits 600). À garder aussi dans un gestionnaire de mots de passe.
 *                  Perdue : plus aucune clé ne peut être émise. Volée : n'importe qui peut en fabriquer.
 *   registre.csv : licences émises (numéro, date, association, identifiant, série).
 *
 * tarif : écrit le fichier tarif.json signé, à déposer dans le dépôt public Sieste68/simply-asso-web-tarif (branche
 * main). Les installations le lisent une fois par jour ; un fichier non signé ou modifié est ignoré.
 *
 * --identifiant : numéro RNA (W751234567), SIREN (732829320), ou, pour une association d'Alsace-Moselle sans RNA,
 * référence d'inscription au tribunal judiciaire entre guillemets (« TJ Mulhouse vol. 45 folio 12 »).
 */
import { generateKeyPairSync } from 'node:crypto';
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { isAbsolute, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import {
  erreurContenu,
  erreurTarif,
  lireClePrivee,
  normaliserIdentifiant,
  signerLicence,
  signerTarif,
  textePublic,
  typeIdentifiant,
  verifierLicence,
  verifierTarif,
  type Licence,
} from '../../backend/src/licence/cle-licence.ts';

/** Racine du dépôt : la clé privée ne doit jamais s'y trouver. */
const DEPOT = resolve(import.meta.dirname, '../..');
const ENTETE_REGISTRE = 'numero;emise;nom;identifiant;serie\n';

function arreter(message: string): never {
  console.error(`Erreur : ${message}`);
  process.exit(1);
}

/** Dossier privé de l'éditeur, refusé s'il est dans le dépôt. */
function dossierPrive(chemin: string | undefined): string {
  if (!chemin) arreter('indiquez le dossier privé avec --dossier <dossier>');

  const dossier = resolve(chemin);
  const dansDepot = relative(DEPOT, dossier);

  if (!dansDepot.startsWith('..') && !isAbsolute(dansDepot)) {
    arreter(
      `le dossier ${dossier} est dans le dépôt : choisissez un dossier privé en dehors`,
    );
  }

  return dossier;
}

function lireCle(dossier: string) {
  const fichier = join(dossier, 'prive.pem');

  if (!existsSync(fichier))
    arreter(`clé privée introuvable : ${fichier} (commande creer-cles ?)`);

  if (statSync(fichier).mode & 0o077) {
    console.warn(
      `Attention : ${fichier} est lisible par d'autres comptes. Corrigez avec : chmod 600 "${fichier}"`,
    );
  }

  return lireClePrivee(readFileSync(fichier, 'utf8'));
}

/** Champ CSV : entre guillemets s'il contient ; " ou un retour à la ligne. */
function champ(valeur: string | number): string {
  const texte = String(valeur);
  return /[;"\n]/.test(texte) ? `"${texte.replaceAll('"', '""')}"` : texte;
}

function aujourdhui(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    dossier: { type: 'string' },
    nom: { type: 'string' },
    identifiant: { type: 'string' },
    serie: { type: 'string' },
    numero: { type: 'string' },
    montant: { type: 'string' },
    lettres: { type: 'string' },
    date: { type: 'string' },
    sortie: { type: 'string' },
  },
});

switch (positionals[0]) {
  case 'creer-cles': {
    const dossier = dossierPrive(values.dossier);
    const fichier = join(dossier, 'prive.pem');

    if (existsSync(fichier)) {
      arreter(
        `${fichier} existe déjà : une seule paire de clés, jamais remplacée (les licences émises en dépendent)`,
      );
    }

    mkdirSync(dossier, { recursive: true, mode: 0o700 });
    const { privateKey } = generateKeyPairSync('ed25519');
    // « wx » : jamais d'écrasement, même en cas de course
    writeFileSync(
      fichier,
      privateKey.export({ format: 'pem', type: 'pkcs8' }),
      { flag: 'wx', mode: 0o600 },
    );
    console.log(`Clé privée écrite dans ${fichier} (droits 600).`);
    console.log(
      'Mettez-en une copie dans un gestionnaire de mots de passe, et une hors ligne.',
    );
    console.log(
      "\nClé publique, à inscrire dans Simply Asso Web (elle n'est pas secrète) :",
    );
    console.log(textePublic(privateKey));
    break;
  }

  case 'tarif': {
    const cle = lireCle(dossierPrive(values.dossier));
    const montant = Number((values.montant ?? '').replace(',', '.'));
    const tarif = {
      montant,
      lettres: (values.lettres ?? '').trim(),
      date: values.date ?? aujourdhui(),
    };
    const erreur = erreurTarif(tarif);

    if (erreur)
      arreter(
        `${erreur} (--montant 250 --lettres "deux cent cinquante euros")`,
      );

    const texte = signerTarif(tarif, cle);

    if (!verifierTarif(texte, textePublic(cle)))
      arreter('tarif signé refusé au contrôle');

    // Champs lisibles pour l'éditeur ; seul « tarif » (signé) est lu par l'application
    const fichier = `${JSON.stringify({ tarif: texte, montant: tarif.montant, lettres: tarif.lettres, date: tarif.date }, null, 2)}\n`;

    if (values.sortie) {
      writeFileSync(values.sortie, fichier);
      console.log(
        `Tarif de ${tarif.montant} € (${tarif.lettres}) du ${tarif.date} écrit dans ${resolve(values.sortie)}.`,
      );
      console.log(
        'À déposer à la place de tarif.json dans le dépôt Sieste68/simply-asso-web-tarif.',
      );
    } else {
      process.stdout.write(fichier);
    }
    break;
  }

  case 'publique': {
    console.log(textePublic(lireCle(dossierPrive(values.dossier))));
    break;
  }

  case 'emettre': {
    const dossier = dossierPrive(values.dossier);
    const cle = lireCle(dossier);
    const registre = join(dossier, 'registre.csv');
    const lignes = existsSync(registre)
      ? readFileSync(registre, 'utf8')
          .split('\n')
          .slice(1)
          .filter((ligne) => ligne.trim())
      : [];
    const numeros = new Set(lignes.map((ligne) => ligne.split(';')[0]));
    const numero = values.numero ?? String(lignes.length + 1).padStart(4, '0');

    if (numeros.has(numero))
      arreter(`le numéro de licence ${numero} est déjà dans le registre`);
    if (values.serie === undefined || !/^\d+$/.test(values.serie))
      arreter('indiquez la série avec --serie (0 pour 0.x)');

    const licence: Licence = {
      numero,
      nom: (values.nom ?? '').trim(),
      identifiant: normaliserIdentifiant(values.identifiant ?? ''),
      emise: aujourdhui(),
      serie: Number(values.serie),
    };
    const erreur = erreurContenu(licence);

    if (erreur) arreter(erreur);

    const texte = signerLicence(licence, cle);
    // Contrôle avant de l'envoyer : la clé émise doit être acceptée par l'application
    const controle = verifierLicence(texte, textePublic(cle), licence.serie);

    if (!controle.valable)
      arreter(`clé émise refusée au contrôle (${controle.message})`);

    if (!existsSync(registre))
      writeFileSync(registre, ENTETE_REGISTRE, { mode: 0o600 });
    appendFileSync(
      registre,
      `${[licence.numero, licence.emise, licence.nom, licence.identifiant, licence.serie].map(champ).join(';')}\n`,
    );
    console.log(
      `Licence ${numero} pour « ${licence.nom} » (${typeIdentifiant(licence.identifiant)} ${licence.identifiant}), série ${licence.serie}.x :\n`,
    );
    console.log(texte);
    break;
  }

  default:
    arreter(
      'commande attendue : creer-cles, emettre, tarif ou publique (voir le début du fichier)',
    );
}
