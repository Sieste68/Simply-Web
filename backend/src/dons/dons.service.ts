import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { enregistrer, tracer, valeurs } from '../caisse/caisse.service';
import { VerificationService } from '../caisse/verification.service';
import { estFige, exigerSansJustificatif } from '../factures/caisse-facture';
import { enCentimes } from '../factures/factures.regles';
import { Prisma } from '../generated/prisma/client';
import { aujourdhui, ecrireDate, lireDate } from '../membres/membres.regles';
import { sirenValide } from '../parametres/parametres.regles';
import { ParametresService } from '../parametres/parametres.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  normaliserNom,
  normaliserPrenom,
  nouvelUuid,
} from '../utilisateurs/utilisateurs.regles';
import type { FormeDon, NatureDon } from './dons.regles';
import { NATURES_ENTREPRISE, numeroDon } from './dons.regles';
import { DonDto, ListerDonsDto } from './dto/dons.dto';
import { exigerExerciceOuvert } from '../cloture/verrou';

/** Fiches XData des dons retirés ; `XEntier` = numéro, jamais réutilisé. */
const TRACE = { XNom: 'Retrait don', XType: 'Dons' };

type Ligne = Prisma.DonateursGetPayload<object>;
type MouvementLie = Prisma.CaisseGetPayload<object>;

/** Contenu de `cerfaDon` ; 4D y range aussi l'adresse et la nature, sous d'autres noms. */
interface Details {
  FormeJuridique: string;
  SIREN: string;
  Email: string;
  Adresse1: string;
  Adresse2: string;
  CP: string;
  Ville: string;
  Pays: string;
  Nature: NatureDon;
  Forme: FormeDon;
  Detail: string;
  TypePaiement: string;
  NumeroCheque: string;
}

export interface Don extends Details {
  PK_UUID: string;
  /** Numéro du don, différent de celui du reçu fiscal. */
  ID_Don: string;
  MembreUUID: string | null;
  /** Don venu de la cotisation de cette facture (reçu fiscal d'une cotisation) ; il ne se modifie pas. */
  FactureUUID: string | null;
  Entreprise: boolean;
  Civilite: string;
  Nom: string;
  Prenom: string;
  /** Format AAAA-MM-JJ. */
  DateDuDon: string | null;
  Montant: number;
  /** Mouvement de caisse du don ; null s'il n'y a pas d'argent ou si l'option l'écarte. */
  Mouvement: {
    PK_UUID: string;
    CodeImputation: string;
    /** Montant, date et paiement ne se modifient plus. */
    Verifie: boolean;
  } | null;
  /** Mouvement vérifié puis compensé par un inverse (chèque refusé) : le don ne compte plus. */
  Annule: boolean;
  /** Reçu fiscal en vigueur ; tant qu'il existe, le don ne se modifie plus. */
  Recu: { PK_UUID: string; Numero: string; DateEmission: string } | null;
  /** Numéros des reçus annulés de ce don. */
  RecusAnnules: string[];
}

type RecuLie = Prisma.RecusFiscauxGetPayload<object>;

/** Dons reçus. Un don en argent entre en caisse dès son enregistrement, avec ou sans reçu fiscal. */
@Injectable()
export class DonsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
    private readonly verification: VerificationService,
  ) {}

  /** Dons datés de `du` à `au` inclus (AAAA-MM-JJ) ; sans reçu en vigueur, sauf si `tous`. */
  periode(du: string, au: string, tous = false): Promise<Don[]> {
    return this.lister({}, [
      { DateDuDon: { gte: new Date(du), lte: new Date(au) } },
      ...(tous ? [] : [{ RecuUUID: null }]),
    ]);
  }

  async lister(
    dto: ListerDonsDto,
    autres: Prisma.DonateursWhereInput[] = [],
  ): Promise<Don[]> {
    const conditions: Prisma.DonateursWhereInput[] = [...autres];

    if (dto.annee) {
      conditions.push({
        DateDuDon: {
          gte: new Date(`${dto.annee}-01-01`),
          lte: new Date(`${dto.annee}-12-31`),
        },
      });
    }

    // « dupont marie » : chaque mot doit être trouvé
    for (const mot of dto.recherche?.split(' ') ?? []) {
      const contient = { contains: mot };
      conditions.push({
        OR: [{ Nom: contient }, { Prenom: contient }, { ID_Don: contient }],
      });
    }

    const [lignes, mouvements, recus] = await Promise.all([
      this.prisma.donateurs.findMany({
        where: { AND: conditions },
        orderBy: [
          { DateDuDon: { sort: 'desc', nulls: 'last' } },
          { ID_Don: 'desc' },
        ],
      }),
      this.prisma.$queryRaw<MouvementLie[]>`
        SELECT c.* FROM "Caisse" c
        JOIN "Donateurs" d ON d."PK_UUID" = c."ReglementUUID"`,
      this.prisma.recusFiscaux.findMany(),
    ]);
    const parDon = new Map<string, MouvementLie[]>();

    for (const m of mouvements) {
      const don = m.ReglementUUID!;
      parDon.set(don, [...(parDon.get(don) ?? []), m]);
    }

    return lignes.map((l) => publier(l, parDon.get(l.PK_UUID), recus));
  }

  /** Imputation proposée pour un nouveau don : celle du dernier don en caisse, sinon « DONS ». */
  async imputationProposee(): Promise<{ CodeImputation: string }> {
    const [dernier] = await this.prisma.$queryRaw<{ CodeImputation: string }[]>`
      SELECT c."CodeImputation" FROM "Caisse" c
      JOIN "Donateurs" d ON d."PK_UUID" = c."ReglementUUID"
      WHERE c."CodeImputation" <> '' AND c."AnnuleUUID" IS NULL
      ORDER BY d."ID_Don" COLLATE "C" DESC
      LIMIT 1`;
    return { CodeImputation: dernier?.CodeImputation ?? 'DONS' };
  }

  async lire(id: string): Promise<Don> {
    return this.relire(this.prisma, id);
  }

  async creer(dto: DonDto): Promise<Don> {
    const data = preparer(dto);
    const { DonSansCaisse } = await this.parametres.lireOptions();

    return this.prisma.$transaction(async (tx) => {
      await exigerMembre(tx, dto.MembreUUID);
      await exigerExerciceOuvert(tx, [data.DateDuDon], 'un don');
      // Une seule création à la fois : pas de numéro en double (possible dans 4D)
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('Dons/numero'))`;
      const PK_UUID = nouvelUuid();
      const don = await tx.donateurs.create({
        data: { PK_UUID, ID_Don: await numeroSuivant(tx), ...data },
      });

      if (dto.Nature === 'numeraire' && !DonSansCaisse) {
        await tx.caisse.create({ data: mouvement(don, dto) });
      }

      return this.relire(tx, PK_UUID);
    });
  }

  async modifier(id: string, dto: DonDto, par: string): Promise<Don> {
    const data = preparer(dto);
    const { DonSansCaisse } = await this.parametres.lireOptions();

    return this.prisma.$transaction(async (tx) => {
      const { avant, ligne, lie } = await verrouiller(tx, id);

      if (ligne.FactureUUID) {
        throw new ConflictException(
          "Ce don vient de la cotisation d'une facture : le retirer, puis le préparer de nouveau depuis la facture",
        );
      }

      // Un membre supprimé depuis a perdu son lien : rien à exiger s'il ne change pas
      if (dto.MembreUUID !== ligne.MembreUUID) {
        await exigerMembre(tx, dto.MembreUUID);
      }

      // Nom et adresse restent corrigeables ; l'argent d'un don d'un exercice clos, non
      if (argentModifie(avant, dto)) {
        await exigerExerciceOuvert(
          tx,
          [avant.DateDuDon, data.DateDuDon],
          'un don',
        );
      }

      if (lie && estFige(lie) && argentModifie(avant, dto)) {
        throw new ConflictException(
          'Le mouvement de caisse de ce don est vérifié : montant, date, nature, paiement et imputation ne se modifient plus. Annuler le don pour le corriger.',
        );
      }

      const don = await tx.donateurs.update({ where: { PK_UUID: id }, data });

      if (lie && !estFige(lie)) {
        if (dto.Nature === 'numeraire') {
          const {
            PK_UUID: _,
            ReglementUUID: __,
            ...nouveau
          } = mouvement(don, dto);
          await enregistrer(tx, lie, nouveau, par);
        } else {
          await retirerMouvement(tx, lie, 'Don sans versement', par);
        }
      } else if (
        !lie &&
        dto.Nature === 'numeraire' &&
        avant.Nature !== 'numeraire' &&
        !DonSansCaisse
      ) {
        await tx.caisse.create({ data: mouvement(don, dto) });
      }

      return this.relire(tx, id);
    });
  }

  /** Efface un don saisi par erreur ; son numéro n'est jamais repris. */
  async retirer(id: string, motif: string, par: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const { avant, lie } = await verrouiller(tx, id);
      await exigerExerciceOuvert(tx, [avant.DateDuDon], 'un don');

      if (lie && estFige(lie)) {
        throw new ConflictException(
          'Le mouvement de caisse de ce don est vérifié : le don ne se retire plus, mais il peut être annulé',
        );
      }

      if (lie) {
        await retirerMouvement(tx, lie, motif, par);
      }

      await tx.donateurs.delete({ where: { PK_UUID: id } });
      const d = new Date();
      await tx.xData.create({
        data: {
          PK_UUID: nouvelUuid(),
          ...TRACE,
          XAlpha: id,
          XEntier: Number(avant.ID_Don) || 0,
          XDate: lireDate(aujourdhui()),
          XHeure: d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds(),
          // Sans le nom : la fiche est effacée
          XObjet: {
            Par: par,
            Motif: motif,
            ID_Don: avant.ID_Don,
            DateDuDon: avant.DateDuDon,
            Montant: avant.Montant,
            Nature: avant.Nature,
          },
        },
      });
    });
  }

  /** Don encaissé puis rejeté, mouvement déjà vérifié : un mouvement inverse le compense. */
  async annuler(id: string, motif: string, par: string): Promise<Don> {
    const { Mouvement, Annule, Recu } = await this.lire(id);

    if (Annule) {
      throw new ConflictException('Ce don est déjà annulé');
    }

    if (Recu) {
      throw new ConflictException(
        "Ce don a un reçu fiscal : annuler d'abord le reçu, puis le don",
      );
    }

    if (!Mouvement?.Verifie) {
      throw new ConflictException(
        "Ce don n'a pas de mouvement de caisse vérifié : il peut être modifié ou retiré directement",
      );
    }

    await this.verification.annuler(Mouvement.PK_UUID, motif, par);
    return this.lire(id);
  }

  async relire(tx: Prisma.TransactionClient, id: string): Promise<Don> {
    const ligne = await tx.donateurs.findUnique({ where: { PK_UUID: id } });

    if (!ligne) {
      throw new NotFoundException('Don introuvable');
    }

    return publier(
      ligne,
      await tx.caisse.findMany({ where: { ReglementUUID: id } }),
      await recusDuDon(tx, id),
    );
  }
}

/** Reçus du don, annulés compris (leur contenu garde le don). */
function recusDuDon(tx: Prisma.TransactionClient, id: string) {
  return tx.$queryRaw<RecuLie[]>`
    SELECT * FROM "RecusFiscaux"
    WHERE "Contenu"->'Dons' @> ${JSON.stringify([{ PK_UUID: id }])}::jsonb`;
}

/** Verrouille le don, puis son mouvement : même ordre que l'annulation en caisse. */
async function verrouiller(tx: Prisma.TransactionClient, id: string) {
  await tx.$queryRaw`SELECT 1 FROM "Donateurs" WHERE "PK_UUID" = ${id} FOR UPDATE`;
  await tx.$queryRaw`SELECT 1 FROM "Caisse" WHERE "ReglementUUID" = ${id} ORDER BY "PK_UUID" FOR UPDATE`;
  const ligne = await tx.donateurs.findUnique({ where: { PK_UUID: id } });

  if (!ligne) {
    throw new NotFoundException('Don introuvable');
  }

  const mouvements = await tx.caisse.findMany({ where: { ReglementUUID: id } });
  const avant = publier(ligne, mouvements);

  if (avant.Annule) {
    throw new ConflictException('Ce don est annulé : il ne se modifie plus');
  }

  if (ligne.RecuUUID) {
    throw new ConflictException(
      "Ce don a un reçu fiscal : annuler d'abord le reçu (motif demandé), puis corriger le don",
    );
  }

  return { avant, ligne, lie: mouvements.find((m) => !m.AnnuleUUID) };
}

async function retirerMouvement(
  tx: Prisma.TransactionClient,
  lie: MouvementLie,
  motif: string,
  par: string,
): Promise<void> {
  await exigerSansJustificatif(tx, lie.PK_UUID);
  await tx.caisse.delete({ where: { PK_UUID: lie.PK_UUID } });
  await tracer(tx, lie.PK_UUID, {
    Par: par,
    Motif: motif,
    Avant: valeurs(lie),
    Apres: null,
  });
}

/** Le verrou empêche la suppression du membre pendant l'enregistrement. */
async function exigerMembre(
  tx: Prisma.TransactionClient,
  id: string | null,
): Promise<void> {
  if (!id) {
    return;
  }

  const trouves = await tx.$queryRaw<unknown[]>`
    SELECT 1 FROM "Membres" WHERE "PK_UUID" = ${id} AND "DateSuppression" IS NULL FOR SHARE`;

  if (trouves.length === 0) {
    throw new BadRequestException('Membre introuvable');
  }
}

/** Numéro du prochain don ; à appeler sous le verrou « Dons/numero ». */
export async function numeroSuivant(
  tx: Prisma.TransactionClient,
): Promise<string> {
  const [{ dernier }] = await tx.$queryRaw<{ dernier: number }[]>`
    SELECT GREATEST(
      (SELECT MAX("ID_Don"::int) FROM "Donateurs" WHERE "ID_Don" COLLATE "C" ~ '^[0-9]{1,9}$'),
      (SELECT MAX("XEntier") FROM "XData" WHERE "XNom" = ${TRACE.XNom}),
      0)::int AS dernier`;
  return numeroDon(dernier + 1);
}

/** Zones qui sont aussi dans le mouvement de caisse vérifié. */
function argentModifie(avant: Don, dto: DonDto): boolean {
  return (
    enCentimes(avant.Montant) !== enCentimes(dto.Montant) ||
    avant.DateDuDon !== dto.DateDuDon ||
    avant.Nature !== dto.Nature ||
    avant.TypePaiement !== dto.TypePaiement ||
    avant.NumeroCheque !== numeroCheque(dto) ||
    avant.Mouvement?.CodeImputation !== dto.CodeImputation
  );
}

const numeroCheque = (dto: DonDto) =>
  dto.Nature === 'numeraire' && dto.TypePaiement === 'Chèque'
    ? dto.NumeroCheque
    : '';

/** Mouvement d'un don, sans le nom du donateur (4D l'y recopie). Un don ne porte pas de TVA. */
function mouvement(don: Ligne, dto: DonDto) {
  return {
    PK_UUID: nouvelUuid(),
    ReglementUUID: don.PK_UUID,
    Recette: true,
    DateEmission: don.DateDuDon,
    Description: `Don n° ${don.ID_Don}`,
    MontantHT: dto.Montant,
    MontantTVA: 0,
    MontantTTC: dto.Montant,
    TypePaiement: dto.TypePaiement,
    NumeroCheque: numeroCheque(dto),
    CodeImputation: dto.CodeImputation,
  };
}

function preparer(dto: DonDto) {
  const DateDuDon = lireDate(dto.DateDuDon);

  if (!DateDuDon) {
    throw new BadRequestException("La date n'existe pas");
  }

  if (dto.DateDuDon > aujourdhui()) {
    throw new BadRequestException('La date ne peut pas être dans le futur');
  }

  if (dto.Entreprise && !NATURES_ENTREPRISE.includes(dto.Nature)) {
    throw new BadRequestException(
      "Le don d'une entreprise est en numéraire ou en nature",
    );
  }

  if (dto.Entreprise && dto.SIREN && !sirenValide(dto.SIREN)) {
    throw new BadRequestException("Le SIREN n'est pas valide");
  }

  const numeraire = dto.Nature === 'numeraire';

  if (numeraire && !dto.TypePaiement) {
    throw new BadRequestException('Choisissez un mode de paiement');
  }

  if (dto.Nature === 'autres' && !dto.Detail) {
    throw new BadRequestException(
      'Décrivez les biens ou les prestations reçus',
    );
  }

  const cerfaDon: Details = {
    FormeJuridique: dto.Entreprise ? dto.FormeJuridique : '',
    SIREN: dto.Entreprise ? dto.SIREN : '',
    Email: dto.Email,
    Adresse1: dto.Adresse1,
    Adresse2: dto.Adresse2,
    CP: dto.CP,
    Ville: dto.Ville,
    Pays: dto.Pays,
    Nature: dto.Nature,
    Forme: dto.Forme,
    Detail: dto.Detail,
    TypePaiement: numeraire ? dto.TypePaiement : '',
    NumeroCheque: numeroCheque(dto),
  };
  return {
    MembreUUID: dto.MembreUUID ?? null,
    Entreprise: dto.Entreprise,
    Civilite: dto.Entreprise ? '' : dto.Civilite,
    Nom: dto.Entreprise ? dto.Nom : normaliserNom(dto.Nom),
    Prenom: dto.Entreprise ? '' : normaliserPrenom(dto.Prenom),
    DateDuDon,
    Montant: dto.Montant,
    cerfaDon: cerfaDon as unknown as Prisma.InputJsonObject,
  };
}

function publier(
  l: Ligne,
  mouvements: MouvementLie[] = [],
  recus: RecuLie[] = [],
): Don {
  const lie = mouvements.find((m) => !m.AnnuleUUID);
  const recu = l.RecuUUID && recus.find((r) => r.PK_UUID === l.RecuUUID);
  const annules = recus.filter(
    (r) =>
      r.DateAnnulation &&
      (r.Contenu as { Dons?: { PK_UUID: string }[] }).Dons?.some(
        (d) => d.PK_UUID === l.PK_UUID,
      ),
  );
  return {
    PK_UUID: l.PK_UUID,
    ID_Don: l.ID_Don,
    MembreUUID: l.MembreUUID,
    FactureUUID: l.FactureUUID,
    Entreprise: l.Entreprise,
    Civilite: l.Civilite,
    Nom: l.Nom,
    Prenom: l.Prenom,
    DateDuDon: l.DateDuDon && ecrireDate(l.DateDuDon),
    Montant: l.Montant.toNumber(),
    ...(l.cerfaDon as unknown as Details),
    Mouvement: lie
      ? {
          PK_UUID: lie.PK_UUID,
          CodeImputation: lie.CodeImputation,
          Verifie: estFige(lie),
        }
      : null,
    Annule: mouvements.some((m) => m.AnnuleUUID !== null),
    Recu: recu
      ? {
          PK_UUID: recu.PK_UUID,
          Numero: recu.Numero,
          DateEmission: ecrireDate(recu.DateEmission),
        }
      : null,
    RecusAnnules: annules.map((r) => r.Numero).sort(),
  };
}
