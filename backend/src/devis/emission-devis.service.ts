import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { problemes } from '../factures/controles';
import {
  DocumentFacture,
  nettoyerTexte,
  TYPE_DEVIS,
} from '../factures/document-facture';
import type { AComposer, Reglages } from '../factures/emission.service';
import {
  avertissements,
  CHAMPS_CLIENT_DOCUMENT,
  CHAMPS_LIGNE_DOCUMENT,
  EmissionService,
  pourEpreuve,
} from '../factures/emission.service';
import { construirePdf } from '../factures/facture-pdf';
import { enCentimes } from '../factures/factures.regles';
import { FichiersService } from '../fichiers/fichiers.service';
import { Prisma } from '../generated/prisma/client';
import { aujourdhui, ecrireDate, lireDate } from '../membres/membres.regles';
import { ParametresService } from '../parametres/parametres.service';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import { numeroDevisSuivant, STATUT_EMIS, TABLE_DEVIS } from './devis.regles';
import { verrouiller } from './devis.service';
import { EmettreDevisDto } from './dto/devis.dto';

const CHAMPS = {
  Statut: true,
  IDDevis: true,
  ValidTo: true,
  RemiseCalculee: true,
  Remarque: true,
  oneRegroupement: { select: CHAMPS_CLIENT_DOCUMENT },
  allLignesDevis: {
    select: CHAMPS_LIGNE_DOCUMENT,
    orderBy: [{ Ordre: 'asc' }, { PK_UUID: 'asc' }],
  },
} satisfies Prisma.DevisSelect;

type DevisLu = Prisma.DevisGetPayload<{ select: typeof CHAMPS }>;

export interface ControleDevis {
  /** Empêchent l'émission. */
  Problemes: string[];
  /** À signaler, sans effet sur l'émission. */
  Avertissements: string[];
}

/** Réglages des factures, et conditions imprimées au pied des devis. */
type ReglagesDevis = Reglages & { Conditions: string };

/** Émission des devis : contrôles, numéro et PDF, en une seule opération. Ni XML, ni sceau. */
@Injectable()
export class EmissionDevisService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
    private readonly factures: EmissionService,
    private readonly fichiers: FichiersService,
  ) {}

  /** Ce qui empêcherait l'émission du brouillon aujourd'hui. */
  async controler(id: string): Promise<ControleDevis> {
    const devis = await this.lireDevis(this.prisma, id);
    exigerNonEmis(devis);
    const reglages = await this.lireReglages();
    const document = this.composer(devis, reglages, '', aujourdhui());
    return {
      Problemes: [...reglages.Problemes, ...problemes(document)],
      Avertissements: avertissements(devis, document),
    };
  }

  /** PDF enregistré d'un devis émis ; pour un brouillon, épreuve à vérifier. */
  async pdf(id: string): Promise<{ nom: string; contenu: Buffer }> {
    const devis = await this.lireDevis(this.prisma, id);

    if (devis.Statut >= STATUT_EMIS) {
      return {
        nom: `Devis ${devis.IDDevis}.pdf`,
        contenu: await this.factures.pdfEnregistre(id, TABLE_DEVIS),
      };
    }

    const { Conditions, ...reglages } = await this.lireReglages();
    const epreuve = { ...pourEpreuve(reglages), Conditions };
    return {
      nom: 'Brouillon de devis.pdf',
      contenu: await construirePdf(
        this.composer(devis, epreuve, '', aujourdhui()),
      ),
    };
  }

  /** Sans retour en arrière. Tout ou rien : jamais de numéro sans PDF enregistré, ni l'inverse. */
  async emettre(id: string, dto: EmettreDevisDto): Promise<void> {
    // Lus avant la transaction, qui n'occupe ainsi qu'une connexion
    const reglages = await this.lireReglages();
    let chemin: string | undefined;

    try {
      await this.prisma.$transaction(
        async (tx) => {
          await verrouiller(tx, id);
          // Une seule émission à la fois : numéros sans trou ni doublon
          await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('Devis/numero'))`;
          const devis = await this.lireDevis(tx, id);
          exigerNonEmis(devis);
          const jour = aujourdhui();
          const numero = await this.numeroSuivant(tx, jour.slice(0, 4));
          const document = this.composer(devis, reglages, numero, jour);
          this.exigerCorrect(document, reglages, dto.TTC);
          chemin = await this.fichiers.enregistrer(
            'documents',
            await construirePdf(document),
          );
          await this.figer(tx, id, document, chemin);
        },
        { maxWait: 10_000, timeout: 60_000 },
      );
    } catch (erreur) {
      await this.factures.abandonner(chemin);
      throw erreur;
    }
  }

  private exigerCorrect(
    document: DocumentFacture,
    reglages: ReglagesDevis,
    ttcAffiche: number,
  ): void {
    const liste = [...reglages.Problemes, ...problemes(document)];

    if (liste.length > 0) {
      throw new ConflictException(
        `Devis non émis. À corriger :\n${liste.join('\n')}`,
      );
    }

    // Le brouillon a pu changer depuis l'affichage, sur un autre poste
    if (document.Totaux.TTC !== enCentimes(ttcAffiche)) {
      throw new ConflictException(
        'Le devis a changé depuis son affichage : le rouvrir et vérifier son total',
      );
    }
  }

  private async figer(
    tx: Prisma.TransactionClient,
    id: string,
    { Numero, Date, Totaux }: DocumentFacture,
    chemin: string,
  ): Promise<void> {
    await tx.documents.create({
      data: {
        PK_UUID: nouvelUuid(),
        RefTable: TABLE_DEVIS,
        RefUUID: id,
        // Sans le nom du client : il doit pouvoir disparaître de la base
        Nom: Numero,
        Extension: '.pdf',
        Doc: chemin,
      },
    });
    await tx.devis.update({
      where: { PK_UUID: id },
      data: {
        IDDevis: Numero,
        DateEmission: lireDate(Date),
        Statut: STATUT_EMIS,
        TotalHT: Totaux.Lignes / 100,
        TotalTVA: Totaux.TVA / 100,
      },
    });
  }

  private async numeroSuivant(
    tx: Prisma.TransactionClient,
    annee: string,
  ): Promise<string> {
    // Les numéros de 4D, tapés à la main (AAAAMM-xxx), sont ignorés
    const [dernier] = await tx.$queryRaw<{ IDDevis: string }[]>`
      SELECT "IDDevis" FROM "Devis"
      WHERE "IDDevis" COLLATE "C" ~ ${`^D${annee}-[0-9]{5}$`}
      ORDER BY "IDDevis" COLLATE "C" DESC LIMIT 1`;
    const numero = numeroDevisSuivant(dernier?.IDDevis, annee);

    if (!numero) {
      throw new ConflictException(
        `Plus aucun numéro de devis disponible pour ${annee}`,
      );
    }

    return numero;
  }

  private async lireDevis(
    tx: Prisma.TransactionClient,
    id: string,
  ): Promise<DevisLu> {
    const devis = await tx.devis.findUnique({
      where: { PK_UUID: id },
      select: CHAMPS,
    });

    if (!devis) {
      throw new NotFoundException('Devis introuvable');
    }

    return devis;
  }

  private async lireReglages(): Promise<ReglagesDevis> {
    const [reglages, lettres] = await Promise.all([
      this.factures.lireReglages(),
      this.parametres.lireLettresTypes(),
    ]);
    return { ...reglages, Conditions: lettres.ConditionsSpecifiques };
  }

  /** Même document qu'une facture, sans acompte ni moyen de paiement. */
  private composer(
    { ValidTo, allLignesDevis, ...devis }: DevisLu,
    { Conditions, ...reglages }: ReglagesDevis,
    numero: string,
    jour: string,
  ): DocumentFacture {
    const source: AComposer = {
      ...devis,
      Type: TYPE_DEVIS,
      Acompte: new Prisma.Decimal(0),
      CodeService: '',
      NumeroEngagement: '',
      oneOrigine: null,
      allAcomptesDeduits: [],
      allLignesFactures: allLignesDevis,
    };
    return {
      ...this.factures.composer(source, reglages, numero, jour),
      MoyenPaiement: '1',
      Banque: '',
      IBAN: '',
      BIC: '',
      ImageRib: undefined,
      Devis: {
        ValidTo: ValidTo ? ecrireDate(ValidTo) : '',
        Conditions: nettoyerTexte(Conditions).trim(),
      },
    };
  }
}

function exigerNonEmis({ Statut }: { Statut: number }): void {
  if (Statut >= STATUT_EMIS) {
    throw new ConflictException('Ce devis est déjà émis');
  }
}
