import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import * as argon2 from 'argon2';
import {
  mkdir,
  readdir,
  readFile,
  rm,
  stat,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { ChiffrementService } from '../chiffrement/chiffrement.service';
import type { FichierRecu } from '../fichiers/fichiers.service';
import { FichiersService } from '../fichiers/fichiers.service';
import { typeImage } from '../fichiers/fichiers.regles';
import type { Reglages } from '../factures/emission.service';
import { EmissionService, TABLE_FACTURES } from '../factures/emission.service';
import { CHAMPS_SCELLES, sceller } from '../factures/sceau';
import { Prisma } from '../generated/prisma/client';
import type {
  Association,
  Facturation,
} from '../parametres/parametres.service';
import { ParametresService } from '../parametres/parametres.service';
import { PrismaService } from '../prisma/prisma.service';
import { CleSceauxService } from '../sceaux/cle-sceaux.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import type { Donnees, PlanTables } from './conversion-tables';
import { planifierTables } from './conversion-tables';
import type { Ligne, Plan } from './conversion-xdata';
import { ExportInvalide, lireExport, planifier } from './conversion-xdata';
import { cheminDepot, DEPOT_VALIDE } from './depot-reprise';
import { ecrireXData, FICHE_REPRISE, obstaclesBase } from './ecriture-xdata';
import { lireManifeste, lireTables, TABLES_4D } from './tables-4d';

export interface RapportReprise {
  /** Date de l'export 4D. */
  Export: string;
  Repris: Ligne[];
  Ignores: Ligne[];
  Avertissements: string[];
  /** Ce qui empêche la reprise (base déjà utilisée, fichier manquant…) ; vide : possible. */
  Obstacles: string[];
}

export interface EtatReprise {
  Etape:
    | 'aucune'
    | 'preparation'
    | 'fichiers'
    | 'base'
    | 'pdf'
    | 'sceaux'
    | 'terminee'
    | 'erreur';
  Fait: number;
  Total: number;
  Message?: string;
  /** Erreur : rien n'a été écrit dans la base (fichiers déjà enregistrés effacés). */
  RienModifie?: boolean;
  Rapport?: RapportReprise;
}

/** Dépôts en attente, hors du dossier des fichiers : données sensibles en clair (mots de passe, IBAN). */
const DOSSIER_DEPOTS = join(tmpdir(), 'simplyasso-reprise');
/** Un dépôt abandonné est effacé au bout de ce délai. */
const DUREE_DEPOT = 12 * 3600 * 1000;
/** Lignes par insertion groupée. */
const LOT = 1000;

interface Preparation {
  export4D: string;
  xdata: Plan;
  tables: PlanTables;
  manquants: string[];
}

/**
 * Reprise complète d'une base Simply Asso 4D dans une installation neuve (docs/ANALYSE_REPRISE.md, décisions A à H et §7) :
 * dossier export-reprise déposé par paquets, aperçu, puis une seule opération en arrière-plan, tout ou rien.
 * Fichiers enregistrés d'abord (effacés en cas d'échec), puis une transaction : fiches XData, tables, PDF reconstitués,
 * factures scellées, trace « Reprise 4D ». Le dépôt est effacé après la reprise (données sensibles).
 */
@Injectable()
export class RepriseService {
  private readonly journal = new Logger('Reprise 4D');
  private etatCourant: EtatReprise = { Etape: 'aucune', Fait: 0, Total: 0 };

  constructor(
    private readonly prisma: PrismaService,
    private readonly fichiers: FichiersService,
    private readonly emission: EmissionService,
    private readonly cles: CleSceauxService,
    private readonly chiffrement: ChiffrementService,
    private readonly parametres: ParametresService,
  ) {}

  etat(): EtatReprise {
    return { ...this.etatCourant };
  }

  /**
   * Faux dès que la reprise a été faite ou que la base contient des données : l'onglet Reprise 4D disparaît alors.
   * Vrai pendant une reprise ; l'onglet déjà ouvert garde le compte rendu jusqu'au rechargement de la page.
   */
  async possible(): Promise<boolean> {
    if (this.enCours()) return true;
    return (await obstaclesBase(this.prisma)).length === 0;
  }

  private enCours(): boolean {
    return !['aucune', 'terminee', 'erreur'].includes(this.etatCourant.Etape);
  }

  // --- Dépôt

  /** Nouveau dépôt vide ; les dépôts abandonnés depuis plus de 12 heures sont effacés. */
  async ouvrirDepot(): Promise<{ Depot: string }> {
    await mkdir(DOSSIER_DEPOTS, { recursive: true, mode: 0o700 });
    for (const nom of await readdir(DOSSIER_DEPOTS)) {
      const chemin = join(DOSSIER_DEPOTS, nom);
      const { mtimeMs } = await stat(chemin);
      if (Date.now() - mtimeMs > DUREE_DEPOT && !this.enCours()) {
        await rm(chemin, { recursive: true, force: true });
      }
    }
    const Depot = nouvelUuid();
    await mkdir(join(DOSSIER_DEPOTS, Depot), { mode: 0o700 });
    return { Depot };
  }

  /** Paquet de fichiers ; `chemins` : chemin relatif de chacun, dans l'ordre. Renvoie ceux gardés. */
  async deposer(
    depot: string,
    recus: FichierRecu[],
    chemins: string[],
  ): Promise<{ Gardes: number; Ecartes: number }> {
    const dossier = await this.dossierDepot(depot);
    if (chemins.length !== recus.length) {
      throw new BadRequestException(
        'Un chemin est attendu pour chaque fichier envoyé',
      );
    }
    let Gardes = 0;
    for (const [i, recu] of recus.entries()) {
      const chemin = cheminDepot(chemins[i]);
      if (!chemin) continue;
      const cible = join(dossier, chemin);
      await mkdir(dirname(cible), { recursive: true, mode: 0o700 });
      await writeFile(cible, recu.buffer, { mode: 0o600 });
      Gardes++;
    }
    return { Gardes, Ecartes: recus.length - Gardes };
  }

  async fermerDepot(depot: string): Promise<void> {
    if (this.enCours()) {
      throw new ConflictException('Une reprise est en cours');
    }
    await rm(await this.dossierDepot(depot), { recursive: true, force: true });
  }

  private async dossierDepot(depot: string): Promise<string> {
    if (!DEPOT_VALIDE.test(depot)) {
      throw new BadRequestException('Dépôt inconnu');
    }
    const dossier = join(DOSSIER_DEPOTS, depot);
    try {
      await stat(dossier);
    } catch {
      throw new NotFoundException(
        'Dépôt introuvable (effacé ou serveur redémarré) : choisissez de nouveau le dossier',
      );
    }
    return dossier;
  }

  // --- Aperçu et reprise

  /** Aperçu : rien n'est enregistré. */
  async analyser(depot: string): Promise<RapportReprise> {
    const p = await this.preparer(depot);
    return this.rapport(p, await this.obstacles(p));
  }

  /** Lance la reprise en arrière-plan (202) ; l'avancement se lit dans `etat`. */
  async lancer(depot: string, par: string): Promise<EtatReprise> {
    if (this.enCours()) {
      throw new ConflictException('Une reprise est déjà en cours');
    }
    const p = await this.preparer(depot);
    const obstacles = await this.obstacles(p);
    if (obstacles.length) {
      throw new ConflictException(obstacles.join(' '));
    }
    this.etatCourant = { Etape: 'preparation', Fait: 0, Total: 0 };
    void this.travailler(depot, p, par);
    return this.etat();
  }

  private async travailler(
    depot: string,
    p: Preparation,
    par: string,
  ): Promise<void> {
    const ecrits: string[] = [];
    const dossier = join(DOSSIER_DEPOTS, depot);
    const avancer = (e: Partial<EtatReprise>) => {
      this.etatCourant = { ...this.etatCourant, ...e };
    };
    try {
      const D = p.tables.Donnees;

      // Mots de passe de 4D hachés, RIB chiffrés : hors de la transaction
      const hashes = new Map<string, string>();
      for (const [id, mdp] of p.tables.MotsDePasse) {
        hashes.set(id, await argon2.hash(mdp));
      }
      const ribs = p.tables.RIB.map((r) => ({
        PK_UUID: r.PK_UUID,
        Infos: Buffer.from(
          this.chiffrement.chiffrer(
            JSON.stringify({ Banque: r.Banque, IBAN: r.IBAN, BIC: r.BIC }),
          ),
        ),
      }));

      // Fichiers enregistrés avant la base (effacés si elle échoue)
      const aEcrire = p.tables.Fichiers;
      avancer({ Etape: 'fichiers', Fait: 0, Total: aEcrire.length });
      const chemins = new Map<string, string>();
      for (const [i, f] of aEcrire.entries()) {
        const chemin = await this.fichiers.enregistrer(
          f.Dossier,
          await readFile(join(dossier, f.Source)),
        );
        ecrits.push(chemin);
        chemins.set(`${f.Table}/${f.PK_UUID}`, chemin);
        if (i % 20 === 0) avancer({ Fait: i + 1 });
      }
      const logo = await this.lireLogo(dossier, p.xdata);
      const cheminLogo = logo
        ? await this.fichiers.enregistrer('images', logo)
        : null;
      if (cheminLogo) ecrits.push(cheminLogo);
      const reglages = await this.reglagesFactures(p.xdata, logo);

      for (const m of D.Membres)
        m.Photo = chemins.get(`Membres/${m.PK_UUID}`) ?? null;
      for (const d of D.Documents)
        d.Doc = chemins.get(`Documents/${d.PK_UUID}`) ?? null;
      for (const u of D.XUtilisateurs) u.Passoire = hashes.get(u.PK_UUID) ?? '';

      avancer({ Etape: 'base', Fait: 0, Total: 1 });
      let ancienLogo: string | null = null;
      await this.prisma.$transaction(
        async (tx) => {
          await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('Reprise 4D'))`;
          const obstacles = await obstaclesBase(tx);
          if (obstacles.length) {
            throw new ConflictException(obstacles.join(' '));
          }

          ancienLogo = await ecrireXData(tx, p.xdata, cheminLogo);
          await this.inserer(tx, D);
          for (const r of ribs) await tx.infoBancaire.create({ data: r });

          // PDF des factures émises sans PDF dans 4D (décision 3 du §7)
          const pdfs = new Map<string, Buffer>();
          const aSceller = new Set(p.tables.ASceller);
          const numeros = new Map(
            D.Factures.map((f) => [f.PK_UUID, f.IDFacture ?? '']),
          );
          avancer({
            Etape: 'pdf',
            Fait: 0,
            Total: p.tables.PdfAReconstituer.length,
          });
          for (const [i, id] of p.tables.PdfAReconstituer.entries()) {
            const pdf = await this.emission.reconstituer(tx, id, reglages);
            const chemin = await this.fichiers.enregistrer('documents', pdf);
            ecrits.push(chemin);
            await tx.documents.create({
              data: {
                PK_UUID: nouvelUuid(),
                RefTable: TABLE_FACTURES,
                RefUUID: id,
                Nom: `${numeros.get(id)} - reconstitution 4D`,
                Doc: chemin,
                Extension: '.pdf',
              },
            });
            if (aSceller.has(id)) pdfs.set(id, pdf);
            if (i % 10 === 0) avancer({ Fait: i + 1 });
          }

          // Factures AAAA-NNNNN émises sans sceau (décision 4 du §7) : chaînées comme le contrôle des sceaux
          avancer({ Etape: 'sceaux', Fait: 0, Total: aSceller.size });
          if (aSceller.size) {
            const cle = await this.cles.pourSceller(tx);
            const suite = await tx.$queryRaw<
              { PK_UUID: string; Checksum: string }[]
            >`SELECT "PK_UUID", "Checksum" FROM "Factures"
              WHERE "IDFacture" COLLATE "C" ~ '^[0-9]{4}-[0-9]{5}$'
              ORDER BY "IDFacture" COLLATE "C", "PK_UUID"`;
            let precedent = '';
            let fait = 0;
            for (const f of suite) {
              if (!aSceller.has(f.PK_UUID)) {
                precedent = f.Checksum;
                continue;
              }
              const facture = await tx.factures.findUniqueOrThrow({
                where: { PK_UUID: f.PK_UUID },
                select: CHAMPS_SCELLES,
              });
              const pdf =
                pdfs.get(f.PK_UUID) ??
                (await this.pdfEnregistre(tx, f.PK_UUID));
              const Checksum = sceller(facture, pdf, precedent, cle);
              await tx.factures.update({
                where: { PK_UUID: f.PK_UUID },
                data: { Checksum },
              });
              precedent = Checksum;
              avancer({ Fait: ++fait });
            }
          }

          await tx.xData.create({
            data: {
              PK_UUID: nouvelUuid(),
              ...FICHE_REPRISE,
              XDate: new Date(
                new Date().toISOString().slice(0, 10) + 'T00:00:00Z',
              ),
              XAlpha: par,
              XObjet: {
                Export: p.export4D,
                Repris: [...p.xdata.Repris, ...p.tables.Repris],
                Ignores: [...p.xdata.Ignores, ...p.tables.Ignores],
                Avertissements: [
                  ...p.xdata.Avertissements,
                  ...p.tables.Avertissements,
                ],
                PdfReconstitues: p.tables.PdfAReconstituer.length,
                Scellees: p.tables.ASceller.length,
              } as unknown as Prisma.InputJsonObject,
            },
          });
        },
        { maxWait: 10_000, timeout: 60 * 60 * 1000 },
      );

      await this.fichiers.supprimer([ancienLogo]);
      await rm(dossier, { recursive: true, force: true });
      this.etatCourant = {
        Etape: 'terminee',
        Fait: 1,
        Total: 1,
        Rapport: this.rapport(p, []),
      };
      this.journal.log(`Reprise faite par ${par}`);
    } catch (erreur) {
      await this.fichiers.supprimer(ecrits);
      this.journal.error(erreur);
      this.etatCourant = {
        Etape: 'erreur',
        Fait: 0,
        Total: 0,
        RienModifie: true,
        Message:
          erreur instanceof Error
            ? erreur.message
            : 'Erreur inconnue pendant la reprise',
      };
    }
  }

  /** Insère toutes les tables, par lots. */
  private async inserer(
    tx: Prisma.TransactionClient,
    D: Donnees,
  ): Promise<void> {
    const parLots = async <T>(
      lignes: T[],
      creer: (data: T[]) => Promise<unknown>,
    ) => {
      for (let i = 0; i < lignes.length; i += LOT) {
        await creer(lignes.slice(i, i + LOT));
      }
    };
    await parLots(D.XUtilisateurs, (data) =>
      tx.xUtilisateurs.createMany({ data }),
    );
    await parLots(D.Membres, (data) => tx.membres.createMany({ data }));
    await parLots(D.Adresses, (data) => tx.adresses.createMany({ data }));
    await parLots(D.Contacts, (data) => tx.contacts.createMany({ data }));
    await parLots(D.Interactions, (data) =>
      tx.interactions.createMany({ data }),
    );
    await parLots(D.Activites, (data) => tx.activites.createMany({ data }));
    await parLots(D.Participations, (data) =>
      tx.participations.createMany({ data }),
    );
    await parLots(D.Factures, (data) => tx.factures.createMany({ data }));
    await parLots(D.LignesFacture, (data) =>
      tx.lignesFacture.createMany({ data }),
    );
    await parLots(D.Reglements, (data) => tx.reglements.createMany({ data }));
    await parLots(D.Caisse, (data) => tx.caisse.createMany({ data }));
    await parLots(D.Devis, (data) => tx.devis.createMany({ data }));
    await parLots(D.LignesDevis, (data) => tx.lignesDevis.createMany({ data }));
    await parLots(D.Donateurs, (data) => tx.donateurs.createMany({ data }));
    await parLots(D.CA, (data) => tx.cA.createMany({ data }));
    await parLots(D.CA_Membres, (data) => tx.cA_Membres.createMany({ data }));
    await parLots(D.Groupes, (data) => tx.groupes.createMany({ data }));
    await parLots(D.Associations, (data) =>
      tx.associations.createMany({ data }),
    );
    await parLots(D.Messages, (data) => tx.messages.createMany({ data }));
    await parLots(D.Destinataires, (data) =>
      tx.destinataires.createMany({ data }),
    );
    await parLots(D.Documents, (data) => tx.documents.createMany({ data }));
  }

  /** PDF de 4D d'une facture (hors « …_imp »), déjà enregistré dans cette transaction. */
  private async pdfEnregistre(
    tx: Prisma.TransactionClient,
    id: string,
  ): Promise<Buffer> {
    const documents = await tx.documents.findMany({
      where: { RefUUID: id, RefTable: TABLE_FACTURES },
      select: { Nom: true, Doc: true },
      orderBy: { PK_UUID: 'asc' },
    });
    const chemin = documents.find((d) => !/_imp$/i.test(d.Nom))?.Doc;
    if (!chemin) throw new Error(`PDF introuvable pour la facture ${id}`);
    return this.fichiers.lire(chemin);
  }

  /** Lit le dépôt et construit les plans (XData et tables). */
  private async preparer(depot: string): Promise<Preparation> {
    const dossier = await this.dossierDepot(depot);
    const lire = async (chemin: string) => {
      try {
        return await readFile(join(dossier, chemin), 'utf8');
      } catch {
        return undefined;
      }
    };
    try {
      const texteManifeste = await lire('manifeste.json');
      if (texteManifeste === undefined) {
        throw new ExportInvalide(
          'Le fichier manifeste.json est introuvable : choisissez le dossier « export-reprise » écrit par Export_Reprise',
        );
      }
      const manifeste = lireManifeste(texteManifeste);
      const textes: Record<string, string | undefined> = {};
      for (const t of TABLES_4D) textes[t] = await lire(`tables/${t}.json`);
      const tables = lireTables(manifeste, textes);
      const texteXData = await lire('export-xdata/xdata.json');
      if (texteXData === undefined) {
        throw new ExportInvalide(
          'Le fichier export-xdata/xdata.json manque : choisissez tout le dossier « export-reprise »',
        );
      }
      const xdata = planifier(lireExport(texteXData));
      const facturation = this.ficheXData(xdata, 'Facturation') as
        Partial<Facturation> | undefined;
      const courante = await this.parametres.lireFacturation();
      const existants = await this.prisma.xUtilisateurs.findMany({
        select: { Initiales: true },
      });
      const plan = planifierTables(tables, {
        ExonerationTVA: facturation?.ExonerationTVA ?? courante.ExonerationTVA,
        MotifExoneration:
          facturation?.MotifExoneration ?? courante.MotifExoneration,
        InitialesExistantes: existants.map((u) => u.Initiales),
      });
      const attendus = [
        ...plan.Fichiers.map((f) => f.Source),
        ...(xdata.Logo ? [`export-xdata/${xdata.Logo}`] : []),
      ];
      const manquants: string[] = [];
      for (const chemin of attendus) {
        try {
          await stat(join(dossier, chemin));
        } catch {
          manquants.push(chemin);
        }
      }
      return {
        export4D: manifeste.Le,
        xdata,
        tables: plan,
        manquants,
      };
    } catch (erreur) {
      if (erreur instanceof ExportInvalide) {
        throw new BadRequestException(erreur.message);
      }
      throw erreur;
    }
  }

  private async obstacles(p: Preparation): Promise<string[]> {
    const obstacles = await obstaclesBase(this.prisma);
    if (this.enCours()) obstacles.push('Une reprise est déjà en cours.');
    if (p.manquants.length) {
      obstacles.push(
        `${p.manquants.length} fichier(s) de l'export manquent (${p.manquants
          .slice(0, 3)
          .join(
            ', ',
          )}${p.manquants.length > 3 ? '…' : ''}) : choisissez tout le dossier « export-reprise ».`,
      );
    }
    return obstacles;
  }

  private rapport(p: Preparation, Obstacles: string[]): RapportReprise {
    return {
      Export: p.export4D,
      Repris: [...p.xdata.Repris, ...p.tables.Repris],
      Ignores: [...p.xdata.Ignores, ...p.tables.Ignores],
      Avertissements: [...p.xdata.Avertissements, ...p.tables.Avertissements],
      Obstacles,
    };
  }

  private ficheXData(plan: Plan, nom: string) {
    return plan.Reglages.find((r) => r.Cle.XNom === nom)?.XObjet;
  }

  /** Logo PNG ou JPEG de l'export ; null s'il n'y en a pas. */
  private async lireLogo(dossier: string, plan: Plan): Promise<Buffer | null> {
    if (!plan.Logo) return null;
    const contenu = await readFile(join(dossier, 'export-xdata', plan.Logo));
    if (!['image/png', 'image/jpeg'].includes(typeImage(contenu) ?? '')) {
      throw new Error("L'image du logo de 4D n'est ni PNG ni JPEG");
    }
    return contenu;
  }

  /** Réglages du PDF des factures reconstituées : ceux qui seront enregistrés par la reprise. */
  private async reglagesFactures(
    plan: Plan,
    Logo: Buffer | null,
  ): Promise<Reglages> {
    const association = {
      ...(await this.parametres.lireAssociation()),
      ...(this.ficheXData(plan, 'Association') as Partial<Association>),
    };
    association.SIREN = (association.SIRET ?? '').slice(0, 9);
    const facturation = {
      ...(await this.parametres.lireFacturation()),
      ...(this.ficheXData(plan, 'Facturation') as Partial<Facturation>),
    };
    return {
      association,
      facturation,
      Logo: Logo ?? undefined,
      Problemes: [],
    };
  }
}
