import { createHash } from 'node:crypto';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { estFige } from '../factures/caisse-facture';
import { STATUT_EMISE, TYPE_AVOIR } from '../factures/factures.regles';
import {
  CHAMPS_DEDUITE,
  resteCentimes,
  STATUT_PARTIEL,
  ttcCentimes,
} from '../factures/reglements.regles';
import { jsonStable } from '../dons/sceau-recu';
import { FichiersService } from '../fichiers/fichiers.service';
import type { Prisma } from '../generated/prisma/client';
import { aujourdhui, ecrireDate, lireDate } from '../membres/membres.regles';
import { ParametresService } from '../parametres/parametres.service';
import { PrismaService } from '../prisma/prisma.service';
import { CleSceauxService } from '../sceaux/cle-sceaux.service';
import { cleDuSceau, empreinte } from '../sceaux/empreinte';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import { construireDossier, type ContenuCloture } from './cloture-pdf';
import {
  type Exercice,
  exerciceSuivant,
  exerciceTermine,
} from './cloture.regles';
import { FICHE_CLOTURE, finExerciceClos, type ObjetCloture } from './verrou';

/** Documents : dossier de clôture (numéro propre au web, absent de 4D). */
export const TABLE_CLOTURES = 101;

const centimes = (d: Prisma.Decimal) => Math.round(d.toNumber() * 100);

export interface ClotureListe {
  PK_UUID: string;
  Du: string;
  Au: string;
  Libelle: string;
  Par: string;
  Le: string;
  Rouverte: ObjetCloture['Rouverte'] | null;
  /** Sceau recalculé sur le PDF et le contenu enregistrés : vrai si rien n'a changé. */
  Intacte: boolean;
}

export interface EtatClotures {
  /** Fin du dernier exercice clos ; null s'il n'y en a pas. */
  FinClos: string | null;
  /** Prochain exercice à clôturer, s'il y a des pièces datées. */
  Prochain: (Exercice & { Possible: boolean; Raison: string | null }) | null;
  Clotures: ClotureListe[];
}

/** Clôture des exercices : verrou des pièces datées dedans et dossier scellé (décisions du 25/12/2026). */
@Injectable()
export class ClotureService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
    private readonly fichiers: FichiersService,
    private readonly cles: CleSceauxService,
  ) {}

  async etat(): Promise<EtatClotures> {
    const prochain = await this.prochain(this.prisma);
    const jour = aujourdhui();
    return {
      FinClos: await finExerciceClos(this.prisma),
      Prochain: prochain && {
        ...prochain,
        Possible: exerciceTermine(prochain, jour),
        Raison: exerciceTermine(prochain, jour)
          ? null
          : `L'exercice ${prochain.Libelle} n'est pas terminé (il finit le ${prochain.Au.split('-').reverse().join('/')})`,
      },
      Clotures: await this.lister(),
    };
  }

  /** Ce que contiendrait le dossier du prochain exercice ; rien n'est enregistré. */
  async apercu(): Promise<ContenuCloture> {
    const prochain = await this.prochain(this.prisma);
    if (!prochain) throw new NotFoundException('Aucun exercice à clôturer');
    return this.contenu(this.prisma, prochain);
  }

  /** Clôture le prochain exercice (`Au` : sa fin affichée, refus s'il a changé). */
  async cloturer(Au: string, par: string): Promise<EtatClotures> {
    const association = (await this.parametres.lireAssociation()).Nom;
    let chemin: string | undefined;

    try {
      await this.prisma.$transaction(
        async (tx) => {
          // Exclusif : aucune écriture datée ne passe pendant le calcul du dossier
          await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('Cloture'))`;
          const exercice = await this.prochain(tx);

          if (!exercice || exercice.Au !== Au) {
            throw new ConflictException(
              "L'exercice à clôturer a changé depuis l'affichage : rouvrir l'écran",
            );
          }

          if (!exerciceTermine(exercice, aujourdhui())) {
            throw new ConflictException(
              `L'exercice ${exercice.Libelle} n'est pas terminé`,
            );
          }

          const contenu = await this.contenu(tx, exercice);
          const Le = aujourdhui();
          const pdf = await construireDossier(contenu, association, {
            Le,
            Par: par,
          });
          chemin = await this.fichiers.enregistrer('documents', pdf);
          const PK_UUID = nouvelUuid();
          const objet: ObjetCloture = {
            ...exercice,
            Par: par,
            Le,
            Sceau: sceller(contenu, pdf, await this.cles.pourSceller(tx)),
            Contenu: contenu,
          };
          await tx.xData.create({
            data: {
              PK_UUID,
              ...FICHE_CLOTURE,
              XAlpha: exercice.Libelle,
              XDate: lireDate(exercice.Au),
              XObjet: objet as unknown as Prisma.InputJsonValue,
            },
          });
          await tx.documents.create({
            data: {
              PK_UUID: nouvelUuid(),
              RefTable: TABLE_CLOTURES,
              RefUUID: PK_UUID,
              Nom: `Clôture ${exercice.Libelle}`,
              Extension: '.pdf',
              Doc: chemin,
            },
          });
        },
        { maxWait: 10_000, timeout: 120_000 },
      );
    } catch (erreur) {
      if (chemin) await this.fichiers.supprimer([chemin]).catch(() => {});
      throw erreur;
    }

    return this.etat();
  }

  /** Rouvre le dernier exercice clos (administrateur, motif) : trace gardée, dossier marqué. */
  async rouvrir(id: string, motif: string, par: string): Promise<EtatClotures> {
    await this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('Cloture'))`;
      const fiches = await this.fiches(tx);
      const actives = fiches.filter((f) => !f.objet.Rouverte);
      const derniere = actives.sort((a, b) =>
        b.objet.Au.localeCompare(a.objet.Au),
      )[0];
      const cible = fiches.find((f) => f.PK_UUID === id);

      if (!cible) throw new NotFoundException('Clôture introuvable');

      if (!derniere || derniere.PK_UUID !== id) {
        throw new ConflictException(
          'Seul le dernier exercice clos peut être rouvert',
        );
      }

      await tx.xData.update({
        where: { PK_UUID: id },
        data: {
          XObjet: {
            ...cible.objet,
            Rouverte: { Par: par, Le: aujourdhui(), Motif: motif },
          } as unknown as Prisma.InputJsonValue,
        },
      });
      await tx.documents.updateMany({
        where: { RefTable: TABLE_CLOTURES, RefUUID: id },
        data: { Nom: `Clôture ${cible.objet.Libelle} (rouverte)` },
      });
    });
    return this.etat();
  }

  async pdf(id: string): Promise<{ nom: string; contenu: Buffer }> {
    const document = await this.prisma.documents.findFirst({
      where: { RefTable: TABLE_CLOTURES, RefUUID: id },
      select: { Nom: true, Doc: true },
    });
    if (!document?.Doc) throw new NotFoundException('Dossier introuvable');
    return {
      nom: `${document.Nom}.pdf`,
      contenu: await this.fichiers.lire(document.Doc),
    };
  }

  private async lister(): Promise<ClotureListe[]> {
    const fiches = await this.fiches(this.prisma);
    const { cle } = await this.cles.lire();
    const documents = await this.prisma.documents.findMany({
      where: { RefTable: TABLE_CLOTURES },
      select: { RefUUID: true, Doc: true },
    });
    const liste: ClotureListe[] = [];

    for (const { PK_UUID, objet } of fiches) {
      const doc = documents.find((d) => d.RefUUID === PK_UUID);
      let Intacte = false;

      try {
        const pdf = doc?.Doc ? await this.fichiers.lire(doc.Doc) : null;
        Intacte =
          !!pdf &&
          sceller(objet.Contenu, pdf, cleDuSceau(objet.Sceau, cle)) ===
            objet.Sceau;
      } catch {
        Intacte = false;
      }

      liste.push({
        PK_UUID,
        Du: objet.Du,
        Au: objet.Au,
        Libelle: objet.Libelle,
        Par: objet.Par,
        Le: objet.Le,
        Rouverte: objet.Rouverte ?? null,
        Intacte,
      });
    }

    return liste.sort(
      (a, b) => b.Au.localeCompare(a.Au) || b.Le.localeCompare(a.Le),
    );
  }

  private async fiches(db: Prisma.TransactionClient) {
    const lignes = await db.xData.findMany({
      where: FICHE_CLOTURE,
      select: { PK_UUID: true, XObjet: true },
    });
    return lignes.map((l) => ({
      PK_UUID: l.PK_UUID,
      objet: l.XObjet as unknown as ObjetCloture,
    }));
  }

  /** Prochain exercice : après le dernier clos, sinon saison de la plus ancienne pièce datée. */
  private async prochain(
    db: Prisma.TransactionClient,
  ): Promise<Exercice | null> {
    const [{ DebutSaison }, fin, caisse, factures, dons] = await Promise.all([
      this.parametres.lireOptions(),
      finExerciceClos(db),
      db.caisse.aggregate({ _min: { DateEmission: true } }),
      db.factures.aggregate({
        _min: { DateEmission: true },
        where: { Statut: { gte: STATUT_EMISE } },
      }),
      db.donateurs.aggregate({ _min: { DateDuDon: true } }),
    ]);
    const dates = [
      caisse._min.DateEmission,
      factures._min.DateEmission,
      dons._min.DateDuDon,
    ]
      .filter((d): d is Date => !!d)
      .map(ecrireDate)
      .sort();
    return exerciceSuivant(fin, dates[0] ?? null, DebutSaison);
  }

  /** Totaux du dossier, lus dans la transaction de la clôture. Aucun nom de personne. */
  private async contenu(
    db: Prisma.TransactionClient,
    e: Exercice,
  ): Promise<ContenuCloture> {
    const periode = { gte: lireDate(e.Du)!, lte: lireDate(e.Au)! };
    const [mouvements, emises, nonSoldees, dons] = await Promise.all([
      db.caisse.findMany({
        where: { DateEmission: periode },
        select: {
          Recette: true,
          MontantTTC: true,
          CodeImputation: true,
          Verifie: true,
          DateCloture: true,
        },
      }),
      db.factures.findMany({
        where: { DateEmission: periode, Statut: { gte: STATUT_EMISE } },
        select: { Type: true, ...CHAMPS_DEDUITE },
      }),
      db.factures.findMany({
        where: {
          DateEmission: { lte: periode.lte },
          Statut: { in: [STATUT_EMISE, STATUT_PARTIEL] },
          Type: { not: TYPE_AVOIR },
        },
        select: {
          IDFacture: true,
          DateEmission: true,
          Statut: true,
          Type: true,
          Acompte: true,
          allReglements: { select: { Montant: true } },
          allAcomptesDeduits: { select: CHAMPS_DEDUITE },
          ...CHAMPS_DEDUITE,
        },
        orderBy: { IDFacture: 'asc' },
      }),
      db.donateurs.findMany({
        where: { DateDuDon: periode },
        select: {
          PK_UUID: true,
          Montant: true,
          Entreprise: true,
          RecuUUID: true,
        },
      }),
    ]);

    // Caisse : par imputation, montants signés (un mouvement inverse est négatif)
    const imputations = new Map<
      string,
      { Recettes: number; Depenses: number }
    >();
    for (const m of mouvements) {
      const i = imputations.get(m.CodeImputation) ?? {
        Recettes: 0,
        Depenses: 0,
      };
      if (m.Recette) i.Recettes += centimes(m.MontantTTC);
      else i.Depenses += centimes(m.MontantTTC);
      imputations.set(m.CodeImputation, i);
    }
    const Imputations = [...imputations]
      .map(([Code, t]) => ({ Code, ...t }))
      .sort((a, b) => a.Code.localeCompare(b.Code, 'fr'));
    const Recettes = Imputations.reduce((s, i) => s + i.Recettes, 0);
    const Depenses = Imputations.reduce((s, i) => s + i.Depenses, 0);

    // Factures et avoirs émis (les annulées comptent : leur avoir aussi)
    const factures = emises.filter((f) => f.Type !== TYPE_AVOIR);
    const avoirs = emises.filter((f) => f.Type === TYPE_AVOIR);
    const NonSoldees = nonSoldees
      .map((f) => ({
        Numero: f.IDFacture,
        Date: f.DateEmission ? ecrireDate(f.DateEmission) : '',
        TTC: ttcCentimes(f),
        Reste: resteCentimes({ ...f, oneOrigine: null }),
      }))
      .filter((f) => f.Reste > 0);

    // Dons : ceux dont le mouvement de caisse a été annulé sont exclus
    const annules = new Set(
      (
        await db.caisse.findMany({
          where: {
            ReglementUUID: { in: dons.map((d) => d.PK_UUID) },
            AnnuleUUID: { not: null },
          },
          select: { ReglementUUID: true },
        })
      ).map((c) => c.ReglementUUID),
    );
    const valides = dons.filter((d) => !annules.has(d.PK_UUID));
    const somme = (liste: typeof valides) =>
      liste.reduce((s, d) => s + centimes(d.Montant), 0);
    const sansRecu = valides.filter((d) => !d.RecuUUID);

    return {
      ...e,
      Caisse: {
        Recettes,
        Depenses,
        Resultat: Recettes - Depenses,
        Mouvements: mouvements.length,
        NonVerifies: mouvements.filter((m) => !estFige(m)).length,
        Imputations,
      },
      Factures: {
        Emises: factures.length,
        TotalEmis: factures.reduce((s, f) => s + ttcCentimes(f), 0),
        Avoirs: avoirs.length,
        TotalAvoirs: avoirs.reduce((s, f) => s + ttcCentimes(f), 0),
        NonSoldees,
        TotalNonSolde: NonSoldees.reduce((s, f) => s + f.Reste, 0),
      },
      Dons: {
        Nombre: valides.length,
        Total: somme(valides),
        Particuliers: somme(valides.filter((d) => !d.Entreprise)),
        Entreprises: somme(valides.filter((d) => d.Entreprise)),
        SansRecu: sansRecu.length,
        TotalSansRecu: somme(sansRecu),
      },
    };
  }
}

/** Sceau du dossier : contenu (JSON aux clés triées, jsonb ne garde pas l'ordre) et empreinte du PDF. */
function sceller(contenu: unknown, pdf: Buffer, cle: Buffer | null): string {
  const pdfHash = createHash('sha256').update(pdf).digest('hex');
  return empreinte(jsonStable({ Contenu: contenu, Pdf: pdfHash }), cle);
}
