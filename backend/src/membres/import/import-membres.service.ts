import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import type { FichierRecu } from '../../fichiers/fichiers.service';
import { PrismaService } from '../../prisma/prisma.service';
import { nouvelUuid } from '../../utilisateurs/utilisateurs.regles';
import {
  aujourdhui,
  ecrireDate,
  lireDate,
  nomComplet,
  TYPES_CONTACT,
} from '../membres.regles';
import { cle, lireLigne, reconnaitreColonnes, titre } from './analyse-import';
import type { AdresseLue, Champ, LigneLue, MembreLu } from './analyse-import';
import { lireCsv } from './lecture-csv';

/** Au-delà, le fichier est à découper (une seule transaction pour tout l'import). */
export const LIGNES_MAX = 5000;

const TRACE = { XNom: 'Import membres', XType: 'Membre' };

export type ActionImport = 'creer' | 'completer' | 'rien' | 'refusee';

export interface LigneRapport {
  /** Rang de la ligne dans le tableur (titres = 1). */
  Numero: number;
  Nom: string;
  Action: ActionImport;
  /** Fiche complétée ou déjà à jour. */
  Fiche: { PK_UUID: string; NomComplet: string } | null;
  /** Ce qui sera ajouté (ou l'a été). */
  Ajouts: string[];
  /** Données du fichier non reprises (fiche déjà remplie autrement…). */
  Avertissements: string[];
  Erreurs: string[];
  /** Ligne refusée : ses cellules telles qu'elles sont dans le fichier, pour la corriger. */
  Valeurs?: string[];
}

export interface RapportImport {
  Encodage: string;
  Separateur: string;
  /** Titres du fichier, pour exporter les lignes refusées avec les mêmes colonnes. */
  Titres: string[];
  Colonnes: { Titre: string; Champ: string }[];
  Ignorees: string[];
  Lignes: LigneRapport[];
  Totaux: Record<ActionImport, number>;
  Enregistre: boolean;
}

/** Ce que l'aperçu a annoncé : l'enregistrement est refusé si cela a changé. */
export interface Attendu {
  Creer: number;
  Completer: number;
}

const CHAMPS_EXISTANT = {
  PK_UUID: true,
  Nom: true,
  Prenom: true,
  Entreprise: true,
  Regroupement: true,
  Civilite: true,
  Actif: true,
  EstUnProspect: true,
  DroitImage: true,
  Assurance: true,
  CM: true,
  DatedeNaissance: true,
  DateInscription: true,
  DateSortie: true,
  TypeProspect: true,
  SIREN: true,
  Licence: true,
  Notes: true,
} satisfies Prisma.MembresSelect;

type Existant = Prisma.MembresGetPayload<{ select: typeof CHAMPS_EXISTANT }>;

interface Base {
  membres: Existant[];
  /** Adresses par propriétaire (membre « Facturation à »). */
  adresses: Map<string, { cle: string; CP: string }[]>;
  /** Contacts par membre. */
  contacts: Map<string, { Nature: string; cle: string; Principal: boolean }[]>;
}

/** Ce qu'une ligne fera, calculé avant toute écriture. */
interface Plan {
  rapport: LigneRapport;
  lue: LigneLue;
  /** Fiche à compléter ; null pour une création. */
  existant: Existant | null;
  champs: Partial<MembreLu>;
  adresse: AdresseLue | null;
  contacts: { Nature: string; Coordonnee: string }[];
}

const CHAMPS_A_COMPLETER = [
  'DatedeNaissance',
  'DateInscription',
  'DateSortie',
  'TypeProspect',
  'SIREN',
  'Licence',
  'Notes',
  'Entreprise',
] as const;
const CHAMPS_OUI_NON = [
  'Civilite',
  'Actif',
  'EstUnProspect',
  'DroitImage',
  'Assurance',
  'CM',
] as const;

function cleAdresse(a: { Adresse1: string; CP: string; Ville: string }) {
  return `${cle(a.Adresse1)}|${cle(a.CP)}|${cle(a.Ville)}`;
}

/** Numéro de téléphone ou e-mail comparé sans espaces ni casse. */
function cleContact(coordonnee: string) {
  return coordonnee.replace(/\s/g, '').toLowerCase();
}

function cleMembre(m: { Nom: string; Prenom: string; Entreprise: string }) {
  return m.Nom !== ''
    ? `P|${cle(m.Nom)}|${cle(m.Prenom)}`
    : `E|${cle(m.Entreprise)}`;
}

function enTexte(valeur: Date | string | boolean | null | undefined): string {
  if (valeur instanceof Date) {
    return ecrireDate(valeur).split('-').reverse().join('/');
  }
  if (typeof valeur === 'boolean') {
    return valeur ? 'oui' : 'non';
  }
  return valeur ?? '';
}

function memeValeur(a: unknown, b: unknown): boolean {
  return a instanceof Date && b instanceof Date
    ? a.getTime() === b.getTime()
    : typeof a === 'string' && typeof b === 'string'
      ? cle(a) === cle(b)
      : a === b;
}

@Injectable()
export class ImportMembresService {
  constructor(private readonly prisma: PrismaService) {}

  /** Aperçu : rien n'est enregistré. */
  async analyser(fichier?: FichierRecu): Promise<RapportImport> {
    const csv = this.lire(fichier);
    const plans = this.planifier(
      csv.lignes,
      csv.colonnes,
      await this.base(this.prisma),
    );
    return this.rapport(csv, plans, false);
  }

  /**
   * Refait l'analyse dans la transaction, tables verrouillées, puis enregistre
   * les lignes valides. Refusé si le résultat diffère de l'aperçu.
   */
  async importer(
    fichier: FichierRecu | undefined,
    attendu: Attendu,
    par: string,
  ): Promise<RapportImport> {
    const csv = this.lire(fichier);

    return this.prisma.$transaction(
      async (tx) => {
        // Aucune autre écriture sur les membres pendant l'import
        await tx.$executeRaw`LOCK TABLE "Membres", "Adresses", "Contacts" IN SHARE ROW EXCLUSIVE MODE`;
        const plans = this.planifier(
          csv.lignes,
          csv.colonnes,
          await this.base(tx),
        );
        const rapport = this.rapport(csv, plans, true);

        if (
          rapport.Totaux.creer !== attendu.Creer ||
          rapport.Totaux.completer !== attendu.Completer
        ) {
          throw new ConflictException(
            "Les membres ont changé depuis l'aperçu : relancez l'aperçu",
          );
        }

        await this.ecrire(tx, plans);
        await tx.xData.create({
          data: {
            PK_UUID: nouvelUuid(),
            ...TRACE,
            XAlpha: (fichier?.originalname ?? '').slice(0, 255),
            XDate: lireDate(aujourdhui()),
            XObjet: {
              Par: par,
              Crees: rapport.Totaux.creer,
              Completes: rapport.Totaux.completer,
              Refuses: rapport.Totaux.refusee,
              Membres: plans
                .filter((p) =>
                  ['creer', 'completer'].includes(p.rapport.Action),
                )
                .map((p) => p.rapport.Fiche?.PK_UUID ?? ''),
            },
          },
        });
        return rapport;
      },
      { maxWait: 10_000, timeout: 5 * 60_000 },
    );
  }

  private lire(fichier?: FichierRecu) {
    if (!fichier) {
      throw new BadRequestException('Aucun fichier reçu (champ « fichier »)');
    }

    const csv = lireCsv(fichier.buffer);
    const colonnes = reconnaitreColonnes(csv.Titres);

    if (colonnes.Erreur) {
      throw new BadRequestException(colonnes.Erreur);
    }

    if (csv.Lignes.length === 0) {
      throw new BadRequestException(
        'Le fichier ne contient aucune ligne de membre',
      );
    }

    if (csv.Lignes.length > LIGNES_MAX) {
      throw new BadRequestException(
        `${LIGNES_MAX} lignes au plus par fichier : le découper`,
      );
    }

    return { ...csv, lignes: csv.Lignes, colonnes };
  }

  private async base(client: Prisma.TransactionClient): Promise<Base> {
    const [membres, adresses, contacts] = await Promise.all([
      client.membres.findMany({
        where: { DateSuppression: null },
        select: CHAMPS_EXISTANT,
      }),
      client.adresses.findMany({
        select: { MembreUUID: true, Adresse1: true, CP: true, Ville: true },
      }),
      client.contacts.findMany({
        select: {
          MembreUUID: true,
          Nature: true,
          Coordonnee: true,
          Principal: true,
        },
      }),
    ]);
    const base: Base = { membres, adresses: new Map(), contacts: new Map() };

    for (const a of adresses) {
      const liste = base.adresses.get(a.MembreUUID ?? '') ?? [];
      liste.push({ cle: cleAdresse(a), CP: cle(a.CP) });
      base.adresses.set(a.MembreUUID ?? '', liste);
    }

    for (const c of contacts) {
      const liste = base.contacts.get(c.MembreUUID ?? '') ?? [];
      liste.push({
        Nature: c.Nature,
        cle: cleContact(c.Coordonnee),
        Principal: c.Principal,
      });
      base.contacts.set(c.MembreUUID ?? '', liste);
    }

    return base;
  }

  private planifier(
    lignes: { Numero: number; Valeurs: string[] }[],
    colonnes: ReturnType<typeof reconnaitreColonnes>,
    base: Base,
  ): Plan[] {
    const parCle = new Map<string, Existant[]>();

    for (const m of base.membres) {
      const liste = parCle.get(cleMembre(m)) ?? [];
      liste.push(m);
      parCle.set(cleMembre(m), liste);
    }

    // Même membre deux fois dans le fichier : seule la première ligne compte
    const vues = new Map<string, number>();

    return lignes.map(({ Numero, Valeurs }) => {
      const lue = lireLigne(Valeurs, colonnes);
      const m = lue.Membre;
      const rapport: LigneRapport = {
        Numero,
        Nom: nomComplet(m) || '(sans nom)',
        Action: 'refusee',
        Fiche: null,
        Ajouts: [],
        Avertissements: [],
        Erreurs: [...lue.Erreurs],
      };
      const plan: Plan = {
        rapport,
        lue,
        existant: null,
        champs: {},
        adresse: null,
        contacts: [],
      };

      if (rapport.Erreurs.length > 0) {
        return plan;
      }

      const cp = cle(lue.Adresse?.CP ?? '');
      const cleLigne = `${cleMembre(m)}|${cp}`;
      const deja = vues.get(cleLigne);

      if (deja !== undefined) {
        rapport.Erreurs.push(`Même membre que la ligne ${deja}`);
        return plan;
      }

      vues.set(cleLigne, Numero);

      // Même nom (ou entreprise) ; si le fichier donne un code postal, la fiche doit l'avoir ou n'avoir aucune adresse
      const candidats = (parCle.get(cleMembre(m)) ?? []).filter((e) => {
        const adresses = base.adresses.get(e.Regroupement ?? e.PK_UUID) ?? [];
        return (
          cp === '' ||
          adresses.length === 0 ||
          adresses.some((a) => a.CP === cp)
        );
      });

      if (candidats.length > 1) {
        rapport.Erreurs.push(
          `${candidats.length} fiches correspondent : à compléter à la main`,
        );
        return plan;
      }

      const existant = candidats[0] ?? null;
      return existant ? this.completer(plan, existant, base) : this.creer(plan);
    });
  }

  private creer(plan: Plan): Plan {
    const { lue, rapport } = plan;
    rapport.Action = 'creer';
    rapport.Ajouts.push('nouvelle fiche');
    plan.champs = lue.Membre;
    plan.adresse = lue.Adresse;
    plan.contacts = lue.Contacts;

    if (lue.Adresse) {
      rapport.Ajouts.push('adresse');
    }

    rapport.Ajouts.push(...lue.Contacts.map((c) => c.Nature));
    return plan;
  }

  /** Seules les données vides de la fiche sont remplies ; rien n'est remplacé. */
  private completer(plan: Plan, existant: Existant, base: Base): Plan {
    const { lue, rapport } = plan;
    plan.existant = existant;
    rapport.Fiche = {
      PK_UUID: existant.PK_UUID,
      NomComplet: nomComplet(existant),
    };

    for (const champ of CHAMPS_A_COMPLETER) {
      const valeur = lue.Membre[champ];

      if (valeur === undefined || valeur === '') {
        continue;
      }

      const actuel = existant[champ];

      if (actuel === null || actuel === '') {
        Object.assign(plan.champs, { [champ]: valeur });
        rapport.Ajouts.push(titre(champ as Champ).toLowerCase());
      } else if (!memeValeur(actuel, valeur)) {
        rapport.Avertissements.push(
          `${titre(champ as Champ)} différent, gardé : ${enTexte(actuel)}`,
        );
      }
    }

    for (const champ of CHAMPS_OUI_NON) {
      const valeur = lue.Membre[champ];

      if (valeur !== undefined && valeur !== existant[champ]) {
        rapport.Avertissements.push(
          `${titre(champ)} différent, gardé : ${champ === 'Civilite' ? (existant.Civilite ? 'Monsieur' : 'Madame') : enTexte(existant[champ])}`,
        );
      }
    }

    const proprietaire = existant.Regroupement ?? existant.PK_UUID;

    if (lue.Adresse) {
      const adresses = base.adresses.get(proprietaire) ?? [];

      const nouvelle = lue.Adresse;
      const connue =
        adresses.some((a) => a.cle === cleAdresse(nouvelle)) ||
        // Sans rue, le code postal sert seulement à retrouver la fiche
        (nouvelle.Adresse1 === '' &&
          adresses.some((a) => a.CP === cle(nouvelle.CP)));

      if (connue) {
        // Déjà connue : rien à dire
      } else if (proprietaire !== existant.PK_UUID) {
        rapport.Avertissements.push(
          'Adresse non ajoutée : ce membre a les adresses de son « Facturation à »',
        );
      } else {
        plan.adresse = lue.Adresse;
        rapport.Ajouts.push('adresse');
      }
    }

    const contacts = base.contacts.get(existant.PK_UUID) ?? [];

    for (const contact of lue.Contacts) {
      if (!contacts.some((c) => c.cle === cleContact(contact.Coordonnee))) {
        plan.contacts.push(contact);
        rapport.Ajouts.push(contact.Nature);
      }
    }

    rapport.Action = rapport.Ajouts.length > 0 ? 'completer' : 'rien';
    return plan;
  }

  private rapport(
    csv: ReturnType<ImportMembresService['lire']>,
    plans: Plan[],
    enregistre: boolean,
  ): RapportImport {
    const totaux: Record<ActionImport, number> = {
      creer: 0,
      completer: 0,
      rien: 0,
      refusee: 0,
    };

    for (const p of plans) {
      totaux[p.rapport.Action]++;
    }

    return {
      Encodage: csv.Encodage,
      Separateur: csv.Separateur === '\t' ? 'tabulation' : csv.Separateur,
      Titres: csv.Titres,
      Colonnes: csv.colonnes.Reconnues,
      Ignorees: csv.colonnes.Ignorees,
      Lignes: plans.map((p, i) =>
        p.rapport.Action === 'refusee'
          ? { ...p.rapport, Valeurs: csv.lignes[i].Valeurs }
          : p.rapport,
      ),
      Totaux: totaux,
      Enregistre: enregistre,
    };
  }

  private async ecrire(
    tx: Prisma.TransactionClient,
    plans: Plan[],
  ): Promise<void> {
    const membres: Prisma.MembresCreateManyInput[] = [];
    const adresses: Prisma.AdressesCreateManyInput[] = [];
    const contacts: Prisma.ContactsCreateManyInput[] = [];
    const principaux = new Map<string, Set<string>>();

    for (const plan of plans) {
      const { rapport, existant } = plan;

      if (rapport.Action !== 'creer' && rapport.Action !== 'completer') {
        continue;
      }

      const id = existant?.PK_UUID ?? nouvelUuid();
      rapport.Fiche ??= {
        PK_UUID: id,
        NomComplet: nomComplet(plan.lue.Membre),
      };

      if (!existant) {
        const m = plan.lue.Membre;
        membres.push({
          ...m,
          PK_UUID: id,
          Regroupement: id,
          Famille: id,
          // Monsieur par défaut, comme une saisie à la main ; actif si rien n'est dit
          Civilite: m.Civilite ?? true,
          Actif: m.Actif ?? true,
          EstUnProspect: m.EstUnProspect ?? false,
        });
      } else if (Object.keys(plan.champs).length > 0) {
        await tx.membres.update({ where: { PK_UUID: id }, data: plan.champs });
      }

      if (plan.adresse) {
        // Première adresse du membre : elle sert au courrier et à la facturation
        const premiere =
          !existant ||
          (await tx.adresses.count({ where: { MembreUUID: id } })) === 0;
        adresses.push({
          ...plan.adresse,
          PK_UUID: nouvelUuid(),
          MembreUUID: id,
          DefautCourrier: premiere,
          DefautFacturation: premiere,
        });
      }

      // Un principal par type : le premier du fichier, si le membre n'en a pas déjà un
      const pris =
        principaux.get(id) ??
        new Set(
          existant
            ? (
                await tx.contacts.findMany({
                  where: { MembreUUID: id, Principal: true },
                  select: { Nature: true },
                })
              ).flatMap((c) =>
                TYPES_CONTACT.filter((t) => c.Nature.startsWith(t)),
              )
            : [],
        );
      principaux.set(id, pris);

      for (const contact of plan.contacts) {
        const type =
          TYPES_CONTACT.find((t) => contact.Nature.startsWith(t)) ?? 'Autre';
        contacts.push({
          ...contact,
          PK_UUID: nouvelUuid(),
          MembreUUID: id,
          Principal: !pris.has(type),
        });
        pris.add(type);
      }
    }

    await tx.membres.createMany({ data: membres });
    await tx.adresses.createMany({ data: adresses });
    await tx.contacts.createMany({ data: contacts });
  }
}
