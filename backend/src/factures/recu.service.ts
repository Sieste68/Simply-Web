import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { FichiersService } from '../fichiers/fichiers.service';
import { Prisma } from '../generated/prisma/client';
import {
  aujourdhui,
  ecrireDate,
  lireDate,
  nomComplet,
} from '../membres/membres.regles';
import { ImagesParametresService } from '../parametres/images-parametres.service';
import { ParametresService } from '../parametres/parametres.service';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import { codePays } from './pays';
import { nettoyerTexte as n } from './document-facture';
import { caracteresAbsents, problemeImage } from './facture-pdf';
import { enCentimes, TYPE_AVOIR } from './factures.regles';
import { construireRecu } from './recu-pdf';
import {
  CHAMPS_DEDUITE,
  deduitCentimes,
  sansAnnulations,
  STATUT_PAYEE,
  TABLE_RECUS,
  ttcCentimes,
} from './reglements.regles';

/** `Factures.QuittanceNumero` est un entier court. */
const NUMERO_MAX = 32_767;

/** Reçu d'une facture entièrement payée (Facture_quittance) : PDF enregistré, jamais refait. */
@Injectable()
export class RecuService {
  private readonly journal = new Logger(RecuService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
    private readonly images: ImagesParametresService,
    private readonly fichiers: FichiersService,
  ) {}

  /** Crée le reçu s'il n'existe pas encore. */
  async creer(id: string): Promise<void> {
    const association = await this.parametres.lireAssociation();
    const logo = await this.lireLogo();
    let chemin: string | undefined;

    try {
      await this.prisma.$transaction(
        async (tx) => {
          await tx.$queryRaw`SELECT 1 FROM "Factures" WHERE "PK_UUID" = ${id} FOR UPDATE`;
          const facture = await this.lireFacture(tx, id);

          if (facture.Statut !== STATUT_PAYEE || facture.Type === TYPE_AVOIR) {
            throw new ConflictException(
              "Un reçu n'est possible que pour une facture entièrement payée",
            );
          }

          if (await this.document(tx, id)) {
            return;
          }

          const client = facture.oneRegroupement;

          if (!client || client.DateSuppression) {
            throw new ConflictException(
              'Reçu impossible : le client a été supprimé, son nom ne figure plus que dans le PDF de la facture',
            );
          }

          if (!association.Nom) {
            throw new ConflictException(
              "Nom de l'association absent (Paramètres, Association)",
            );
          }

          // Une seule création à la fois : numéros sans doublon
          await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('Factures/recu'))`;
          const numero = facture.QuittanceNumero || (await this.suivant(tx));
          const jour = aujourdhui();
          const adresse = client.allAdresses[0];
          const pays = adresse?.Pays ?? '';
          const acomptes = await tx.caisse.findMany({
            where: { ReglementUUID: id },
          });
          // Paiements annulés, un chèque refusé par exemple : absents du reçu
          const toutes = [...acomptes, ...facture.allReglements];
          const textes = {
            Association: {
              Nom: n(association.Nom),
              Adresse: [
                association.Adresse1,
                association.Adresse2,
                `${association.CP} ${association.Ville}`.trim(),
                association.SIRET && `SIRET ${association.SIRET}`,
              ]
                .filter(Boolean)
                .map(n),
            },
            Client: {
              Nom: n(nomComplet(client)),
              Adresse: adresse
                ? [
                    adresse.Adresse1,
                    adresse.Adresse2,
                    `${adresse.CP} ${adresse.Ville}`.trim(),
                    codePays(pays) === 'FR' ? '' : pays,
                  ]
                    .filter(Boolean)
                    .map(n)
                : [],
            },
            Reglements: [
              ...sansAnnulations(acomptes, toutes).map((m) => ({
                Date: m.DateEmission ? ecrireDate(m.DateEmission) : '',
                Nature: n(
                  `Acompte, ${m.TypePaiement} ${m.NumeroCheque}`.trim(),
                ),
                Montant: enCentimes(m.MontantTTC.toNumber()),
              })),
              ...sansAnnulations(facture.allReglements, toutes).map((r) => ({
                Date: r.DateEmission ? ecrireDate(r.DateEmission) : '',
                Nature: n(`${r.TypePaiement} ${r.NumeroCheque}`.trim()),
                Montant: enCentimes(r.Montant.toNumber()),
              })),
            ].sort((a, b) => a.Date.localeCompare(b.Date)),
          };
          const absents = caracteresAbsents(
            JSON.stringify(textes).replace(/\\n/g, ''),
          );

          if (absents.length > 0) {
            throw new ConflictException(
              `Caractère impossible à écrire dans le PDF, à retirer du nom ou de l'adresse : ${absents.join(' ')}`,
            );
          }

          const contenu = await construireRecu({
            Numero: numeroAffiche(numero),
            Date: jour,
            Facture: facture.IDFacture,
            DateFacture: facture.DateEmission
              ? ecrireDate(facture.DateEmission)
              : '',
            // Facture finale : les factures d'acompte déduites se paient sur elles-mêmes
            Total:
              ttcCentimes(facture) -
              deduitCentimes(facture.allAcomptesDeduits).TTC,
            AcomptesDeduits: facture.allAcomptesDeduits.map((a) => a.IDFacture),
            Logo: logo,
            ...textes,
          });
          chemin = await this.fichiers.enregistrer('documents', contenu);
          await tx.documents.create({
            data: {
              PK_UUID: nouvelUuid(),
              RefTable: TABLE_RECUS,
              RefUUID: id,
              Nom: `Reçu ${numeroAffiche(numero)}`,
              Extension: '.pdf',
              Doc: chemin,
            },
          });
          await tx.factures.update({
            where: { PK_UUID: id },
            data: { QuittanceNumero: numero, dateQuittance: lireDate(jour) },
          });
        },
        { maxWait: 10_000, timeout: 30_000 },
      );
    } catch (erreur) {
      await this.abandonner(chemin);
      throw erreur;
    }
  }

  async pdf(id: string): Promise<{ nom: string; contenu: Buffer }> {
    const facture = await this.lireFacture(this.prisma, id);
    const document = await this.document(this.prisma, id);

    if (!document?.Doc) {
      throw new NotFoundException('Aucun reçu enregistré pour cette facture');
    }

    return {
      nom: `${document.Nom} - facture ${facture.IDFacture}.pdf`,
      contenu: await this.fichiers.lire(document.Doc),
    };
  }

  /** Reçu en cours ; ceux annulés par une correction sont gardés mais ignorés. */
  private async document(tx: Prisma.TransactionClient, id: string) {
    return tx.documents.findFirst({
      where: {
        RefUUID: id,
        RefTable: TABLE_RECUS,
        NOT: { Nom: { endsWith: ANNULE } },
      },
    });
  }

  private async lireFacture(tx: Prisma.TransactionClient, id: string) {
    const facture = await tx.factures.findUnique({
      where: { PK_UUID: id },
      include: {
        allReglements: true,
        allAcomptesDeduits: {
          select: { IDFacture: true, ...CHAMPS_DEDUITE },
          orderBy: [{ DateEmission: 'asc' }, { IDFacture: 'asc' }],
        },
        oneRegroupement: {
          select: {
            Nom: true,
            Prenom: true,
            Entreprise: true,
            DateSuppression: true,
            allAdresses: { where: { DefautFacturation: true }, take: 1 },
          },
        },
      },
    });

    if (!facture) {
      throw new NotFoundException('Facture introuvable');
    }

    return facture;
  }

  /** Plus grand numéro + 1, reçus annulés compris (4D compte les reçus : doublons possibles). */
  private async suivant(tx: Prisma.TransactionClient): Promise<number> {
    const [{ n: dernier }] = await tx.$queryRaw<{ n: number }[]>`
      SELECT GREATEST(
        (SELECT COALESCE(MAX("QuittanceNumero"), 0) FROM "Factures"),
        (SELECT COALESCE(MAX(substring("Nom" COLLATE "C" FROM '[0-9]+')::int), 0)
         FROM "Documents" WHERE "RefTable" = ${TABLE_RECUS})
      )::int AS n`;

    if (dernier >= NUMERO_MAX) {
      throw new ConflictException('Plus aucun numéro de reçu disponible');
    }

    return dernier + 1;
  }

  /** Un logo illisible n'empêche pas le reçu. */
  private async lireLogo(): Promise<Buffer | undefined> {
    try {
      if (!(await this.images.presentes()).logo) {
        return undefined;
      }

      const { contenu } = await this.images.lire('logo');
      return problemeImage(contenu) ? undefined : contenu;
    } catch {
      return undefined;
    }
  }

  /** Efface le PDF d'une création annulée, sauf si la base l'a finalement enregistré. */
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

const ANNULE = ' annulé';

const numeroAffiche = (numero: number) => String(numero).padStart(5, '0');

/** Règlement corrigé : l'ancien reçu ne vaut plus. Son PDF reste, et son numéro ne resservira pas. */
export async function annulerRecu(
  tx: Prisma.TransactionClient,
  id: string,
): Promise<void> {
  const recus = await tx.documents.findMany({
    where: { RefUUID: id, RefTable: TABLE_RECUS },
    select: { PK_UUID: true, Nom: true },
  });

  for (const { PK_UUID, Nom } of recus.filter((r) => !r.Nom.endsWith(ANNULE))) {
    await tx.documents.update({
      where: { PK_UUID },
      data: { Nom: Nom + ANNULE },
    });
  }

  if (recus.length > 0) {
    await tx.factures.update({
      where: { PK_UUID: id },
      data: { QuittanceNumero: 0, dateQuittance: null },
    });
  }
}
