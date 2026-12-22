import {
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
  ) {}

  /** Aperçu marqué « SPÉCIMEN », sans numéro : possible même si les réglages sont incomplets. */
  async apercu(id: string): Promise<Buffer> {
    const reglages = await this.reglages.lire();
    const don = await this.dons.lire(id);
    const contenu = await this.contenu(don, reglages, '', aujourdhui());
    return construireRecuFiscal(contenu, await this.lireImages());
  }

  /** Délivre le reçu du don ; refusé si les réglages ou le don ne le permettent pas. */
  async emettre(id: string, par: string): Promise<Don> {
    const reglages = await this.reglages.lire();

    if (reglages.Manques.length > 0) {
      throw new ConflictException(
        `Reçu impossible, à compléter dans Paramètres, Reçus fiscaux : ${reglages.Manques.join(', ')}`,
      );
    }

    const images = await this.lireImages();
    let chemin: string | undefined;

    try {
      await this.prisma.$transaction(
        async (tx) => {
          await tx.$queryRaw`SELECT 1 FROM "Donateurs" WHERE "PK_UUID" = ${id} FOR UPDATE`;
          const don = await this.dons.relire(tx, id);

          if (don.Recu) {
            throw new ConflictException(
              `Ce don a déjà le reçu n° ${don.Recu.Numero}`,
            );
          }

          // Une seule émission à la fois : numéros et rangs sans trou ni doublon
          await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('Recus/numero'))`;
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
            don,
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
              Checksum: scellerRecu(scelle, pdf, dernier?.Checksum ?? ''),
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
          await tx.donateurs.update({
            where: { PK_UUID: id },
            data: { RecuUUID: PK_UUID },
          });
          this.journal.log(`Reçu fiscal ${contenu.Numero} délivré par ${par}`);
        },
        { maxWait: 10_000, timeout: 30_000 },
      );
    } catch (erreur) {
      await this.abandonner(chemin);
      throw erreur;
    }

    return this.dons.lire(id);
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
   * Reçu erroné : il ne vaut plus, son PDF et son numéro restent (décision F). Le don redevient modifiable ;
   * un nouveau reçu aura un nouveau numéro.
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

      await tx.donateurs.update({
        where: { PK_UUID: id },
        data: { RecuUUID: null },
      });
    });
    return this.dons.lire(id);
  }

  /** Tout ce qu'imprime le reçu ; refuse ce que le modèle officiel ne permet pas. */
  private async contenu(
    don: Don,
    r: RecusFiscaux,
    Numero: string,
    Date: string,
  ): Promise<ContenuRecu> {
    if (don.Annule) {
      throw new ConflictException('Ce don est annulé : pas de reçu');
    }

    if (!don.DateDuDon) {
      throw new ConflictException('Ce don est sans date');
    }

    if (!(don.Adresse1 && don.CP && don.Ville)) {
      throw new ConflictException(
        'Adresse du donateur incomplète (adresse, code postal et ville) : à compléter dans le don',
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

    const Montant = enCentimes(don.Montant);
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
      Dons: [
        {
          PK_UUID: don.PK_UUID,
          ID_Don: don.ID_Don,
          Date: don.DateDuDon,
          Montant,
        },
      ],
      Montant,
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
      ? contenuEntreprise(don, r, commun, adresse)
      : contenuParticulier(don, r, commun, adresse);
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
  | 'Forme'
  | 'Nature'
  | 'Detail'
  | 'Paiement'
>;

/** Mode de paiement saisi → case du modèle (« Autre » n'est jamais saisi). */
function forme(typePaiement: string): Exclude<FormeVersement, 'autre'> {
  return typePaiement === 'Espèce'
    ? 'especes'
    : typePaiement === 'Chèque'
      ? 'cheque'
      : 'virement';
}

/** Modèle 11580*05 : articles 200 et 978. */
function contenuParticulier(
  don: Don,
  r: RecusFiscaux,
  commun: Commun,
  adresse: AdresseRecu,
): ContenuRecuParticulier {
  const Article200 = r.Article200;
  const Article978 = r.Article978 && NATURES_IFI.includes(don.Nature);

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

  return {
    Modele: '11580*05',
    ...commun,
    Donateur: { Nom: don.Nom, Prenom: don.Prenom, ...adresse },
    DateDon: don.DateDuDon!,
    Article200,
    Article978,
    Forme: don.Forme,
    Nature: don.Nature,
    Detail: don.Nature === 'autres' ? don.Detail : '',
    Paiement: don.Nature === 'numeraire' ? forme(don.TypePaiement) : '',
  };
}

/** Modèle 16216*03 : article 238 bis ; dons en nature et versements séparés. */
function contenuEntreprise(
  don: Don,
  r: RecusFiscaux,
  commun: Commun,
  adresse: AdresseRecu,
): ContenuRecuEntreprise {
  if (!r.Article238 && (r.Article200 || r.Article978)) {
    throw new ConflictException(
      "L'article 238 bis n'est pas coché dans Paramètres, Reçus fiscaux : pas de reçu pour une entreprise",
    );
  }

  if (!don.SIREN || !don.FormeJuridique) {
    throw new ConflictException(
      "SIREN et forme juridique de l'entreprise obligatoires sur le reçu : à compléter dans le don",
    );
  }

  const numeraire = don.Nature === 'numeraire';
  return {
    Modele: '16216*03',
    ...commun,
    Donateur: {
      Nom: don.Nom,
      FormeJuridique: don.FormeJuridique,
      SIREN: don.SIREN,
      ...adresse,
    },
    Nature: numeraire ? 0 : commun.Montant,
    Description: numeraire ? '' : don.Detail,
    Versements: numeraire ? commun.Montant : 0,
    Formes: numeraire ? [forme(don.TypePaiement)] : [],
    Periode: don.DateDuDon!,
  };
}
