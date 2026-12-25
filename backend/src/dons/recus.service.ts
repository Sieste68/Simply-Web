import { CleSceauxService } from '../sceaux/cle-sceaux.service';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { caracteresAbsents, problemeImage } from '../factures/facture-pdf';
import { enCentimes } from '../factures/factures.regles';
import { FichiersService } from '../fichiers/fichiers.service';
import { Prisma } from '../generated/prisma/client';
import { aujourdhui, ecrireDate, lireDate } from '../membres/membres.regles';
import { ImagesParametresService } from '../parametres/images-parametres.service';
import type { NomImage } from '../parametres/images-parametres.service';
import { TYPES_ORGANISME } from '../parametres/organismes';
import { ParametresService } from '../parametres/parametres.service';
import type { RecusFiscaux } from '../parametres/recus-fiscaux.service';
import { RecusFiscauxService } from '../parametres/recus-fiscaux.service';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import { DonsService } from './dons.service';
import type { Don } from './dons.service';
import type {
  AdresseRecu,
  ContenuRecu,
  ContenuRecuEntreprise,
  ContenuRecuParticulier,
  FormeVersement,
} from './recu-fiscal-pdf';
import { construireRecuFiscal } from './recu-fiscal-pdf';
import { scellerRecu } from './sceau-recu';

/** `Documents.RefTable` des reçus fiscaux (20 = Donateurs dans 4D) ; `RefUUID` = reçu. */
export const TABLE_RECUS_FISCAUX = 20;

const ANNULE = ' annulé';

/** Natures ouvrant droit à la réduction d'IFI (renvoi 7 du modèle). */
const NATURES_IFI = ['numeraire', 'titres'];

/** Reçus fiscaux des particuliers (modèle 11580*05) : un reçu par don, jamais refait ; une erreur se corrige par annulation. */
@Injectable()
export class RecusService {
  private readonly journal = new Logger(RecusService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly dons: DonsService,
    private readonly parametres: ParametresService,
    private readonly reglages: RecusFiscauxService,
    private readonly images: ImagesParametresService,
    private readonly fichiers: FichiersService,
    private readonly cles: CleSceauxService,
  ) {}

  /** Aperçu marqué « SPÉCIMEN », sans numéro : possible même si les réglages sont incomplets. */
  async apercu(ids: string[]): Promise<Buffer> {
    const reglages = await this.reglages.lire();
    const dons = await Promise.all(
      [...new Set(ids)].map((id) => this.dons.lire(id)),
    );
    const contenu = await this.contenu(dons, reglages, '', aujourdhui());
    return construireRecuFiscal(contenu, await this.lireImages());
  }

  /**
   * Ce qui empêcherait de délivrer le reçu, tout réuni, pour le montrer avant l'émission.
   * `Apercu` : le spécimen peut être dessiné (seuls les réglages ou la caisse manquent).
   */
  async controle(
    id: string,
  ): Promise<{ Problemes: string[]; Apercu: boolean }> {
    const reglages = await this.reglages.lire();
    const don = await this.dons.lire(id);
    const Problemes: string[] = [];

    if (don.Recu) {
      Problemes.push(`Ce don a déjà le reçu n° ${don.Recu.Numero}`);
    }

    if (reglages.Manques.length > 0) {
      Problemes.push(
        `À compléter dans Paramètres, Reçus fiscaux : ${reglages.Manques.join(', ')}`,
      );
    }

    const caisse = nonVerifies([don]);

    if (caisse) {
      Problemes.push(caisse);
    }

    let Apercu = true;

    try {
      await this.contenu([don], reglages, '', aujourdhui());
    } catch (erreur) {
      if (!(erreur instanceof ConflictException)) {
        throw erreur;
      }

      Problemes.push(erreur.message);
      Apercu = false;
    }

    return { Problemes, Apercu };
  }

  /** Délivre le reçu du don ; refusé si les réglages ou le don ne le permettent pas. */
  async emettre(id: string, par: string): Promise<Don> {
    await this.delivrer([id], par);
    return this.dons.lire(id);
  }

  /**
   * Dons d'une période sans reçu en vigueur, réunis par donateur (décision E : reçu annuel ou par période).
   * Chaque groupe dit ce qui empêcherait son reçu ; rien n'est enregistré.
   */
  async groupes(du: string, au: string): Promise<GroupeRecu[]> {
    exigerPeriode(du, au);
    const reglages = await this.reglages.lire();
    const dons = (await this.dons.periode(du, au)).filter(
      (d) => !d.Annule && !d.Recu,
    );
    const parDonateur = new Map<string, Don[]>();

    for (const d of dons) {
      const cle = cleDonateur(d);
      parDonateur.set(cle, [...(parDonateur.get(cle) ?? []), d]);
    }

    const groupes: GroupeRecu[] = [];

    for (const liste of parDonateur.values()) {
      const tries = trier(liste);
      const dernier = tries[tries.length - 1];
      let Probleme = nonVerifies(tries);

      try {
        await this.contenu(tries, reglages, '', aujourdhui());
      } catch (erreur) {
        if (!(erreur instanceof ConflictException)) {
          throw erreur;
        }

        Probleme ||= erreur.message;
      }

      groupes.push({
        Donateur: [dernier.Nom, dernier.Prenom].filter(Boolean).join(' '),
        Entreprise: dernier.Entreprise,
        MembreUUID: dernier.MembreUUID,
        CP: dernier.CP,
        Ville: dernier.Ville,
        Dons: tries.map((d) => ({
          PK_UUID: d.PK_UUID,
          ID_Don: d.ID_Don,
          DateDuDon: d.DateDuDon!,
          Montant: d.Montant,
        })),
        Montant:
          tries.reduce((total, d) => total + enCentimes(d.Montant), 0) / 100,
        Probleme,
      });
    }

    return groupes.sort((a, b) => a.Donateur.localeCompare(b.Donateur, 'fr'));
  }

  /**
   * Chiffres de la déclaration annuelle (article 222 bis du CGI) : dons perçus pendant la période qui ont un reçu
   * en vigueur, et nombre de ces reçus ; aucun nom. Signale ce qui fausserait la déclaration.
   */
  async recapitulatif(du: string, au: string): Promise<Recapitulatif> {
    exigerPeriode(du, au);
    const dons = (await this.dons.periode(du, au, true)).filter(
      (d) => !d.Annule,
    );
    const avecRecu = dons.filter((d) => d.Recu);
    const sansRecu = dons.filter((d) => !d.Recu);
    const recus = await this.prisma.recusFiscaux.findMany({
      where: {
        PK_UUID: { in: [...new Set(avecRecu.map((d) => d.Recu!.PK_UUID))] },
      },
      select: { PK_UUID: true, Numero: true, Entreprise: true, Contenu: true },
    });
    const total = (liste: Don[]) =>
      liste.reduce((t, d) => t + enCentimes(d.Montant), 0);
    const partie = (entreprise: boolean) => {
      const numeros = new Set(
        recus.filter((r) => r.Entreprise === entreprise).map((r) => r.PK_UUID),
      );
      return {
        Montant:
          total(avecRecu.filter((d) => numeros.has(d.Recu!.PK_UUID))) / 100,
        Recus: numeros.size,
      };
    };
    const centimes = total(avecRecu);
    return {
      Du: du,
      Au: au,
      Montant: centimes / 100,
      // Arrondi à l'euro le plus proche, comme le demande la déclaration
      MontantDeclare: Math.round(centimes / 100),
      Recus: recus.length,
      Particuliers: partie(false),
      Entreprises: partie(true),
      SansRecu: { Dons: sansRecu.length, Montant: total(sansRecu) / 100 },
      // Reçu d'une période plus large (entreprise) : compté une fois, seuls ses dons de la période s'additionnent
      HorsPeriode: recus
        .filter((r) =>
          (r.Contenu as { Dons?: { Date: string }[] }).Dons?.some(
            (d) => d.Date < du || d.Date > au,
          ),
        )
        .map((r) => r.Numero)
        .sort(),
    };
  }

  /**
   * Registre des reçus émis pendant la période, dans l'ordre des numéros, annulés compris : la suite doit être sans trou
   * (pièces à garder six ans, article L. 102 E du livre des procédures fiscales).
   */
  async registre(du: string, au: string): Promise<LigneRegistre[]> {
    exigerPeriode(du, au);
    const recus = await this.prisma.recusFiscaux.findMany({
      where: { DateEmission: { gte: new Date(du), lte: new Date(au) } },
      orderBy: { Rang: 'asc' },
    });
    return recus.map((r) => {
      const contenu = r.Contenu as unknown as ContenuRecu;
      const annulation = r.Annulation as { Par: string; Motif: string } | null;
      return {
        Numero: r.Numero,
        DateEmission: ecrireDate(r.DateEmission),
        Entreprise: r.Entreprise,
        Donateur: [
          contenu.Donateur.Nom,
          contenu.Modele === '11580*05' ? contenu.Donateur.Prenom : '',
        ]
          .filter(Boolean)
          .join(' '),
        Dons: (contenu.Dons ?? []).map((d) => d.ID_Don),
        Montant: r.Montant.toNumber(),
        Annulation: r.DateAnnulation
          ? {
              Date: ecrireDate(r.DateAnnulation),
              Par: annulation?.Par ?? '',
              Motif: annulation?.Motif ?? '',
            }
          : null,
      };
    });
  }

  /** Un seul reçu pour plusieurs dons d'un même donateur ; renvoie son numéro. */
  async emettreGroupe(ids: string[], par: string): Promise<{ Numero: string }> {
    return { Numero: await this.delivrer(ids, par) };
  }

  /** Émission, tout ou rien : un reçu numéroté et scellé, relié à chacun des dons. */
  private async delivrer(liste: string[], par: string): Promise<string> {
    const ids = [...new Set(liste)].sort();
    const reglages = await this.reglages.lire();

    if (reglages.Manques.length > 0) {
      throw new ConflictException(
        `Reçu impossible, à compléter dans Paramètres, Reçus fiscaux : ${reglages.Manques.join(', ')}`,
      );
    }

    const images = await this.lireImages();
    let chemin: string | undefined;
    let numero = '';

    try {
      await this.prisma.$transaction(
        async (tx) => {
          // Dons verrouillés dans un ordre fixe : pas d'interblocage entre deux émissions
          await tx.$queryRaw`SELECT 1 FROM "Donateurs" WHERE "PK_UUID" = ANY(${ids}) ORDER BY "PK_UUID" FOR UPDATE`;
          const dons: Don[] = [];

          for (const id of ids) {
            const don = await this.dons.relire(tx, id);

            if (don.Recu) {
              throw new ConflictException(
                `Le don n° ${don.ID_Don} a déjà le reçu n° ${don.Recu.Numero}`,
              );
            }

            dons.push(don);
          }

          if (new Set(dons.map(cleDonateur)).size > 1) {
            throw new ConflictException(
              "Ces dons ne sont pas tous du même donateur : un reçu n'en couvre qu'un",
            );
          }

          const caisse = nonVerifies(dons);

          if (caisse) {
            throw new ConflictException(caisse);
          }

          // Une seule émission à la fois : numéros et rangs sans trou ni doublon
          await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('Recus/numero'))`;
          const cle = await this.cles.pourSceller(tx);
          const jour = aujourdhui();
          const dernier = await tx.recusFiscaux.findFirst({
            orderBy: { Rang: 'desc' },
            select: { Rang: true, Checksum: true, DateEmission: true },
          });

          if (dernier && ecrireDate(dernier.DateEmission) > jour) {
            throw new ConflictException(
              "Le dernier reçu est daté après aujourd'hui : vérifier la date du serveur",
            );
          }

          const contenu = await this.contenu(
            trier(dons),
            reglages,
            await numeroSuivant(tx, jour.slice(0, 4)),
            jour,
          );
          const pdf = await construireRecuFiscal(contenu, images);
          chemin = await this.fichiers.enregistrer('documents', pdf);
          const PK_UUID = nouvelUuid();
          const scelle = {
            PK_UUID,
            Numero: contenu.Numero,
            Rang: (dernier?.Rang ?? 0) + 1,
            Entreprise: contenu.Modele === '16216*03',
            DateEmission: jour,
            Montant: contenu.Montant,
            Contenu: contenu,
          };
          await tx.recusFiscaux.create({
            data: {
              ...scelle,
              DateEmission: lireDate(jour)!,
              Montant: contenu.Montant / 100,
              Contenu: contenu as unknown as Prisma.InputJsonObject,
              Checksum: scellerRecu(scelle, pdf, dernier?.Checksum ?? '', cle),
            },
          });
          await tx.documents.create({
            data: {
              PK_UUID: nouvelUuid(),
              RefTable: TABLE_RECUS_FISCAUX,
              RefUUID: PK_UUID,
              // Sans le nom du donateur, comme les factures
              Nom: `Reçu fiscal ${contenu.Numero}`,
              Extension: '.pdf',
              Doc: chemin,
            },
          });
          await tx.donateurs.updateMany({
            where: { PK_UUID: { in: ids } },
            data: { RecuUUID: PK_UUID },
          });
          numero = contenu.Numero;
          this.journal.log(`Reçu fiscal ${numero} délivré par ${par}`);
        },
        { maxWait: 10_000, timeout: 30_000 },
      );
    } catch (erreur) {
      await this.abandonner(chemin);
      throw erreur;
    }

    return numero;
  }

  /** PDF du reçu en vigueur du don. */
  async pdf(id: string): Promise<{ nom: string; contenu: Buffer }> {
    const don = await this.dons.lire(id);

    if (!don.Recu) {
      throw new NotFoundException("Ce don n'a pas de reçu fiscal en vigueur");
    }

    const document = await this.prisma.documents.findFirst({
      where: { RefTable: TABLE_RECUS_FISCAUX, RefUUID: don.Recu.PK_UUID },
    });

    if (!document?.Doc) {
      throw new NotFoundException('PDF du reçu introuvable');
    }

    return {
      nom: `${document.Nom}.pdf`,
      contenu: await this.fichiers.lire(document.Doc),
    };
  }

  /**
   * Reçu erroné : il ne vaut plus, son PDF et son numéro restent (décision F). Tous les dons qu'il couvrait
   * redeviennent modifiables ; un nouveau reçu aura un nouveau numéro.
   */
  async annuler(id: string, motif: string, par: string): Promise<Don> {
    await this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT 1 FROM "Donateurs" WHERE "PK_UUID" = ${id} FOR UPDATE`;
      const don = await tx.donateurs.findUnique({ where: { PK_UUID: id } });

      if (!don) {
        throw new NotFoundException('Don introuvable');
      }

      if (!don.RecuUUID) {
        throw new ConflictException("Ce don n'a pas de reçu fiscal en vigueur");
      }

      await tx.recusFiscaux.update({
        where: { PK_UUID: don.RecuUUID },
        data: {
          DateAnnulation: lireDate(aujourdhui()),
          Annulation: { Par: par, Motif: motif },
        },
      });
      const documents = await tx.documents.findMany({
        where: { RefTable: TABLE_RECUS_FISCAUX, RefUUID: don.RecuUUID },
      });

      for (const d of documents.filter((d) => !d.Nom.endsWith(ANNULE))) {
        await tx.documents.update({
          where: { PK_UUID: d.PK_UUID },
          data: { Nom: d.Nom + ANNULE },
        });
      }

      await tx.donateurs.updateMany({
        where: { RecuUUID: don.RecuUUID },
        data: { RecuUUID: null },
      });
    });
    return this.dons.lire(id);
  }

  /**
   * Tout ce qu'imprime le reçu ; refuse ce que le modèle officiel ne permet pas.
   * `dons` : triés par date, d'un même donateur ; ses coordonnées sont celles du don le plus récent.
   */
  private async contenu(
    dons: Don[],
    r: RecusFiscaux,
    Numero: string,
    Date: string,
  ): Promise<ContenuRecu> {
    for (const d of dons) {
      if (d.Annule) {
        throw new ConflictException(
          `Le don n° ${d.ID_Don} est annulé : pas de reçu`,
        );
      }

      if (!d.DateDuDon) {
        throw new ConflictException(`Le don n° ${d.ID_Don} est sans date`);
      }
    }

    const don = dons[dons.length - 1];
    const premier = dons[0].DateDuDon!;
    const dernier = don.DateDuDon!;

    // Réduction d'impôt sur le revenu : année du versement (BOI-IR-RICI-250-30)
    if (!don.Entreprise && premier.slice(0, 4) !== dernier.slice(0, 4)) {
      throw new ConflictException(
        "Les dons d'un particulier sur un même reçu doivent être de la même année civile",
      );
    }

    if (!(don.Adresse1 && don.CP && don.Ville)) {
      throw new ConflictException(
        `Adresse du donateur incomplète (adresse, code postal et ville) : à compléter dans le don n° ${don.ID_Don}`,
      );
    }

    const association = await this.parametres.lireAssociation();
    const type = TYPES_ORGANISME.find((t) => t.Code === r.TypeOrganisme);
    const texte = don.Entreprise ? type?.Entreprises : type?.Particuliers;

    if (type && !texte) {
      throw new ConflictException(
        `Ce type d'organisme ne figure pas sur le reçu des ${don.Entreprise ? 'entreprises' : 'particuliers'}`,
      );
    }

    const Montant = dons.reduce((t, d) => t + enCentimes(d.Montant), 0);
    const commun = {
      Numero,
      Date,
      Organisme: {
        Nom: association.Nom,
        Identifiant: association.SIREN
          ? `SIREN ${association.SIREN}`
          : r.NumeroRNA,
        Adresse1: association.Adresse1,
        Adresse2: association.Adresse2,
        CP: association.CP,
        Ville: association.Ville,
        Pays: r.Pays,
        Objet: r.Objet,
        InteretGeneral: type?.InteretGeneral ?? false,
        Type: texte ? texteType(texte, r) : '',
      },
      Dons: dons.map((d) => ({
        PK_UUID: d.PK_UUID,
        ID_Don: d.ID_Don,
        Date: d.DateDuDon!,
        Montant: enCentimes(d.Montant),
        ...(dons.length > 1 && { Libelle: libelleDon(d) }),
      })),
      Montant,
      // Un don : sa date ; plusieurs : la période, détaillée en annexe
      Periode:
        dons.length === 1
          ? dernier
          : `${premier === dernier ? `le ${jj(premier)}` : `du ${jj(premier)} au ${jj(dernier)}`} (${dons.length} dons, détail joint)`,
      Signataire: { Nom: r.SignataireNom, Qualite: r.SignataireQualite },
    };
    const adresse = {
      Adresse1: don.Adresse1,
      Adresse2: don.Adresse2,
      CP: don.CP,
      Ville: don.Ville,
      Pays: don.Pays || 'France',
    };
    const contenu: ContenuRecu = don.Entreprise
      ? contenuEntreprise(dons, r, commun, adresse)
      : contenuParticulier(dons, r, commun, adresse);
    const absents = caracteresAbsents(JSON.stringify(contenu));

    if (absents.length > 0) {
      throw new ConflictException(
        `Caractère impossible à écrire dans le PDF, à retirer du don ou des réglages : ${absents.join(' ')}`,
      );
    }

    return contenu;
  }

  /** Un logo ou une signature illisible n'empêche pas le reçu. */
  private async lireImages(): Promise<{ Logo?: Buffer; Signature?: Buffer }> {
    const presentes = await this.images.presentes();
    const lire = async (nom: NomImage) => {
      try {
        if (!presentes[nom]) {
          return undefined;
        }

        const { contenu } = await this.images.lire(nom);
        return problemeImage(contenu) ? undefined : contenu;
      } catch {
        return undefined;
      }
    };
    return { Logo: await lire('logo'), Signature: await lire('signature') };
  }

  /** Efface le PDF d'une émission annulée, sauf si la base l'a finalement enregistré. */
  private async abandonner(chemin?: string): Promise<void> {
    if (!chemin) {
      return;
    }

    try {
      if ((await this.prisma.documents.count({ where: { Doc: chemin } })) > 0) {
        return;
      }
    } catch {
      this.journal.error(`PDF à vérifier, base injoignable : ${chemin}`);
      return;
    }

    await this.fichiers.supprimer([chemin]);
  }
}

/**
 * Don en argent passé en caisse : le reçu attend que le mouvement soit vérifié (argent réellement encaissé,
 * chèque crédité), demandé le 22/12/2026. Sans mouvement (option `DonSansCaisse`, ou autre nature) : rien à attendre.
 */
function nonVerifies(dons: Don[]): string {
  const attente = dons.filter((d) => d.Mouvement && !d.Mouvement.Verifie);

  if (attente.length === 0) {
    return '';
  }

  return attente.length === 1
    ? `Le don n° ${attente[0].ID_Don} n'est pas encore vérifié en caisse : vérifier d'abord que l'argent est encaissé (Caisse, Vérifier)`
    : `Dons pas encore vérifiés en caisse (n° ${attente.map((d) => d.ID_Don).join(', ')}) : vérifier d'abord que l'argent est encaissé (Caisse, Vérifier)`;
}

/** Période d'un an au plus, dans l'ordre. */
function exigerPeriode(du: string, au: string): void {
  if (au < du) {
    throw new BadRequestException('La fin de la période est avant son début');
  }

  if (au >= `${Number(du.slice(0, 4)) + 1}${du.slice(4)}`) {
    throw new BadRequestException('La période dépasse un an');
  }
}

/** Numéro d'ordre AAAA-NNNNN : suite propre à l'année d'émission, reçus annulés compris. */
async function numeroSuivant(
  tx: Prisma.TransactionClient,
  annee: string,
): Promise<string> {
  const [{ dernier }] = await tx.$queryRaw<{ dernier: number }[]>`
    SELECT COALESCE(MAX(substring("Numero" COLLATE "C" FROM 6)::int), 0)::int AS dernier
    FROM "RecusFiscaux" WHERE "Numero" COLLATE "C" LIKE ${`${annee}-%`}`;
  return `${annee}-${String(dernier + 1).padStart(5, '0')}`;
}

const jj = (date: string) => date.split('-').reverse().join('/');

/** Texte du type d'organisme, avec ses précisions, comme sur le modèle. */
export function texteType(texte: string, r: RecusFiscaux): string {
  return [
    r.TypeAutre ? `${texte} : ${r.TypeAutre}` : texte,
    r.DateDecret && ` par décret en date du ${jj(r.DateDecret)}`,
    r.DatePublication &&
      ` publié au Journal officiel du ${jj(r.DatePublication)}`,
    r.DateArrete && ` par arrêté en date du ${jj(r.DateArrete)}`,
    r.DateAgrement && ` (agrément du ${jj(r.DateAgrement)})`,
  ]
    .filter(Boolean)
    .join('');
}

type Commun = Omit<
  ContenuRecuParticulier,
  | 'Modele'
  | 'Donateur'
  | 'DateDon'
  | 'Article200'
  | 'Article978'
  | 'Formes'
  | 'Natures'
  | 'Detail'
  | 'Paiements'
  | 'PaiementsAutres'
> & { Periode: string };

/** Paiements de la case « Virement, prélèvement, carte bancaire ». */
const VIREMENTS = ['Virement', 'CB', 'Prélèvement'];

/**
 * Mode de paiement → case du modèle. « autre » : sans case sur le reçu des particuliers (chèques-vacances,
 * coupons sport… d'une cotisation), écrit en clair ; case « Autre » sur celui des entreprises.
 */
function forme(typePaiement: string): FormeVersement {
  return typePaiement === 'Espèce'
    ? 'especes'
    : typePaiement === 'Chèque'
      ? 'cheque'
      : VIREMENTS.includes(typePaiement)
        ? 'virement'
        : 'autre';
}

/** Paiements des particuliers : cases du modèle, et les autres en clair (clé absente s'il n'y en a pas). */
function paiementsParticulier(numeraire: Don[]): {
  Paiements: Exclude<FormeVersement, 'autre'>[];
  PaiementsAutres?: string;
} {
  const Paiements = uniques(numeraire.map((d) => forme(d.TypePaiement))).filter(
    (f): f is Exclude<FormeVersement, 'autre'> => f !== 'autre',
  );
  const autres = uniques(
    numeraire
      .filter((d) => forme(d.TypePaiement) === 'autre')
      .map((d) => d.TypePaiement),
  ).join(', ');
  return autres ? { Paiements, PaiementsAutres: autres } : { Paiements };
}

const uniques = <T>(valeurs: T[]): T[] => [...new Set(valeurs)];

/** Précisions des dons hors numéraire, sans doublon. */
const details = (dons: Don[]) =>
  uniques(dons.map((d) => d.Detail.trim()).filter(Boolean)).join(' ; ');

const NATURES: Record<string, string> = {
  numeraire: 'Numéraire',
  titres: 'Titres cotés',
  abandon: 'Abandon de revenus',
  frais: 'Frais de bénévole',
  autres: 'En nature ou autre',
};

/** Ligne de l'annexe : nature, et paiement d'un don en numéraire. */
function libelleDon(d: Don): string {
  const nature = NATURES[d.Nature] ?? d.Nature;
  return d.Nature === 'numeraire' && d.TypePaiement
    ? `${nature} (${d.TypePaiement.toLowerCase()})`
    : nature;
}

/** Même membre ; sinon même nom, prénom et code postal (dénomination et SIREN pour une entreprise). */
export function cleDonateur(d: Don): string {
  const n = (t: string) =>
    t
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  return d.MembreUUID
    ? `membre:${d.MembreUUID}:${d.Entreprise}`
    : d.Entreprise
      ? `entreprise:${n(d.Nom)}:${d.SIREN.replace(/\s/g, '')}`
      : `particulier:${n(d.Nom)}:${n(d.Prenom)}:${n(d.CP)}`;
}

/** Par date, puis par numéro. */
const trier = (dons: Don[]) =>
  [...dons].sort(
    (a, b) =>
      (a.DateDuDon ?? '').localeCompare(b.DateDuDon ?? '') ||
      a.ID_Don.localeCompare(b.ID_Don),
  );

/** Modèle 11580*05 : articles 200 et 978. */
function contenuParticulier(
  dons: Don[],
  r: RecusFiscaux,
  { Periode, ...commun }: Commun,
  adresse: AdresseRecu,
): ContenuRecuParticulier {
  const don = dons[dons.length - 1];
  const Article200 = r.Article200;
  // L'IFI ne vaut que si chaque don du reçu y ouvre droit (renvoi 7)
  const Article978 =
    r.Article978 && dons.every((d) => NATURES_IFI.includes(d.Nature));

  // Aucun article coché : réglages incomplets, le spécimen reste possible (l'émission l'exige)
  if (!r.Article200 && !r.Article978 && r.Article238) {
    throw new ConflictException(
      "Les réglages ne prévoient que le reçu des entreprises (article 238 bis) : cocher l'article 200 ou 978 pour les particuliers",
    );
  }

  if (!Article200 && !Article978 && r.Article978) {
    throw new ConflictException(
      "Seule la réduction d'IFI est cochée dans les réglages : elle ne vaut que pour les dons en numéraire et les titres cotés",
    );
  }

  const numeraire = dons.filter((d) => d.Nature === 'numeraire');
  return {
    Modele: '11580*05',
    ...commun,
    Donateur: { Nom: don.Nom, Prenom: don.Prenom, ...adresse },
    DateDon: Periode,
    Article200,
    Article978,
    Formes: uniques(dons.map((d) => d.Forme)),
    Natures: uniques(dons.map((d) => d.Nature)),
    Detail: details(dons.filter((d) => d.Nature === 'autres')),
    ...paiementsParticulier(numeraire),
  };
}

/** Modèle 16216*03 : article 238 bis ; dons en nature et versements séparés. */
function contenuEntreprise(
  dons: Don[],
  r: RecusFiscaux,
  commun: Commun,
  adresse: AdresseRecu,
): ContenuRecuEntreprise {
  const don = dons[dons.length - 1];

  if (!r.Article238 && (r.Article200 || r.Article978)) {
    throw new ConflictException(
      "L'article 238 bis n'est pas coché dans Paramètres, Reçus fiscaux : pas de reçu pour une entreprise",
    );
  }

  if (!don.SIREN || !don.FormeJuridique) {
    throw new ConflictException(
      `SIREN et forme juridique de l'entreprise obligatoires sur le reçu : à compléter dans le don n° ${don.ID_Don}`,
    );
  }

  const numeraire = dons.filter((d) => d.Nature === 'numeraire');
  const nature = dons.filter((d) => d.Nature !== 'numeraire');
  const somme = (liste: Don[]) =>
    liste.reduce((t, d) => t + enCentimes(d.Montant), 0);
  return {
    Modele: '16216*03',
    ...commun,
    Donateur: {
      Nom: don.Nom,
      FormeJuridique: don.FormeJuridique,
      SIREN: don.SIREN,
      ...adresse,
    },
    Nature: somme(nature),
    Description: details(nature),
    Versements: somme(numeraire),
    Formes: uniques(numeraire.map((d) => forme(d.TypePaiement))),
  };
}

/** Groupe de dons d'un même donateur, pour un reçu annuel ou par période. */
export interface GroupeRecu {
  Donateur: string;
  Entreprise: boolean;
  MembreUUID: string | null;
  CP: string;
  Ville: string;
  Dons: {
    PK_UUID: string;
    ID_Don: string;
    DateDuDon: string;
    Montant: number;
  }[];
  /** Total en euros. */
  Montant: number;
  /** Ce qui empêche le reçu ; vide s'il peut être délivré. */
  Probleme: string;
}

/** Déclaration annuelle des dons (article 222 bis du CGI) ; montants en euros. */
export interface Recapitulatif {
  Du: string;
  Au: string;
  /** Dons perçus pendant la période et couverts par un reçu en vigueur. */
  Montant: number;
  /** À l'euro le plus proche : le chiffre à déclarer. */
  MontantDeclare: number;
  /** Reçus en vigueur délivrés pour ces dons. */
  Recus: number;
  Particuliers: { Montant: number; Recus: number };
  Entreprises: { Montant: number; Recus: number };
  /** Dons de la période sans reçu en vigueur : hors déclaration. */
  SansRecu: { Dons: number; Montant: number };
  /** Reçus qui couvrent aussi des dons d'avant ou d'après la période. */
  HorsPeriode: string[];
}

/** Ligne du registre des reçus fiscaux. */
export interface LigneRegistre {
  Numero: string;
  DateEmission: string;
  Entreprise: boolean;
  Donateur: string;
  /** Numéros des dons couverts. */
  Dons: string[];
  Montant: number;
  Annulation: { Date: string; Par: string; Motif: string } | null;
}
