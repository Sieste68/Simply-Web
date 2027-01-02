import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { STATUT_EMISE, TYPE_AVOIR } from '../factures/factures.regles';
import {
  CHAMPS_DEDUITE,
  resteCentimes,
  STATUT_PARTIEL,
} from '../factures/reglements.regles';
import {
  problemeNumTVA,
  sirenValide,
  siretValide,
} from '../parametres/parametres.regles';
import { EMAIL_REGEX, nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import {
  AdresseDto,
  ContactDto,
  CreerMembreDto,
  ListerMembresDto,
  ModifierMembreDto,
} from './dto/membres.dto';
import {
  aujourdhui,
  ecrireDate,
  lireDate,
  nomComplet,
  normaliserTelephone,
  TABLE_MEMBRES,
  TYPES_CONTACT,
} from './membres.regles';
import type { FiltreMembres } from './membres.regles';

const CHAMPS_LISTE = {
  PK_UUID: true,
  Nom: true,
  Prenom: true,
  Entreprise: true,
  Civilite: true,
  Actif: true,
  EstUnProspect: true,
  DateSortie: true,
} satisfies Prisma.MembresSelect;

/** Champs ajoutés pour les colonnes au choix de la liste à l'écran. */
const CHAMPS_LISTE_ECRAN = {
  DatedeNaissance: true,
  DateInscription: true,
  TypeProspect: true,
  Licence: true,
  CM: true,
  Assurance: true,
  DroitImage: true,
  SIREN: true,
  SIRET: true,
  NumTVA: true,
} satisfies Prisma.MembresSelect;

/** Adresse de courrier, pour la liste à l'écran. */
const ADRESSE_COURRIER = {
  where: { DefautCourrier: true },
  select: { Adresse1: true, Adresse2: true, CP: true, Ville: true, Pays: true },
  take: 1,
} satisfies Prisma.Membres$allAdressesArgs;

const CHAMPS_ADRESSE = {
  PK_UUID: true,
  Adresse1: true,
  Adresse2: true,
  CP: true,
  Ville: true,
  Pays: true,
  DefautCourrier: true,
  DefautFacturation: true,
} satisfies Prisma.AdressesSelect;

const CHAMPS_NOM = {
  PK_UUID: true,
  Nom: true,
  Prenom: true,
  Entreprise: true,
} satisfies Prisma.MembresSelect;

/** Factures émises non soldées dont le membre est le payeur (même règle que le filtre « Factures non payées »). */
const CHAMPS_IMPAYES = {
  allFactures: {
    where: {
      Statut: { in: [STATUT_EMISE, STATUT_PARTIEL] },
      Type: { not: TYPE_AVOIR },
    },
    select: {
      Statut: true,
      Type: true,
      TotalHT: true,
      TotalTVA: true,
      RemiseCalculee: true,
      Acompte: true,
      allReglements: { select: { Montant: true } },
      allAcomptesDeduits: { select: CHAMPS_DEDUITE },
    },
  },
} satisfies Prisma.MembresSelect;

/** Nombre et reste à payer des factures non soldées ; null s'il n'y en a pas. */
function impayes(
  factures: Prisma.MembresGetPayload<{
    select: typeof CHAMPS_IMPAYES;
  }>['allFactures'],
): Impayes | null {
  if (!factures.length) return null;
  const centimes = factures.reduce(
    (total, f) => total + resteCentimes({ ...f, oneOrigine: null }),
    0,
  );
  return { Nombre: factures.length, Reste: centimes / 100 };
}

/**
 * Contacts d'une fiche ; faute de contact propre, ceux de son « Associé à », sinon de son « Facturation à »
 * (décision du 30/12/2026). `de` : fiche dont les contacts sont empruntés.
 */
function sourceContacts<C, M extends { PK_UUID: string; allContacts: C[] }>(
  id: string,
  propres: C[],
  liens: (M | null)[],
  utile: (contacts: C[]) => boolean,
): { contacts: C[]; de: M | null } {
  if (utile(propres)) return { contacts: propres, de: null };
  for (const lien of liens) {
    if (lien && lien.PK_UUID !== id && utile(lien.allContacts)) {
      return { contacts: lien.allContacts, de: lien };
    }
  }
  return { contacts: propres, de: null };
}

/** Groupes du membre, pour la colonne Groupes de la liste, de l'impression et de l'export. */
const CHAMPS_GROUPES = {
  allMembres: {
    where: { oneAssociation: { isNot: null } },
    select: { oneAssociation: { select: { Nom: true } } },
  },
} satisfies Prisma.MembresSelect;

/** Noms des groupes, sans doublon, dans l'ordre alphabétique. */
const nomsGroupes = (
  associations: { oneAssociation: { Nom: string } | null }[],
) =>
  [
    ...new Set(
      associations.flatMap((a) =>
        a.oneAssociation ? [a.oneAssociation.Nom] : [],
      ),
    ),
  ].sort((a, b) => a.localeCompare(b, 'fr'));

/** Ce que la liste affiche d'un membre, ou de celui à qui il est facturé. */
const CHAMPS_JOINDRE = {
  allContacts: {
    where: { Principal: true },
    select: { Nature: true, Coordonnee: true },
  },
  allAdresses: {
    where: { DefautCourrier: true },
    select: { Ville: true },
    take: 1,
  },
} satisfies Prisma.MembresSelect;

const ORDRE_ADRESSES = [
  { Ville: 'asc' },
  { PK_UUID: 'asc' },
] satisfies Prisma.AdressesOrderByWithRelationInput[];

const ROLES_ADRESSE = ['DefautCourrier', 'DefautFacturation'] as const;

const CHAMPS_CONTACT = {
  PK_UUID: true,
  Nature: true,
  Coordonnee: true,
  Principal: true,
} satisfies Prisma.ContactsSelect;

const CHAMPS_FICHE = {
  ...CHAMPS_LISTE,
  DatedeNaissance: true,
  DateInscription: true,
  TypeProspect: true,
  Notes: true,
  SIREN: true,
  SIRET: true,
  NumTVA: true,
  Licence: true,
  DroitImage: true,
  Assurance: true,
  CM: true,
  Regroupement: true,
  Famille: true,
} satisfies Prisma.MembresSelect;

export type Adresse = Prisma.AdressesGetPayload<{
  select: typeof CHAMPS_ADRESSE;
}>;
export type Contact = Prisma.ContactsGetPayload<{
  select: typeof CHAMPS_CONTACT;
}>;
type LigneFiche = Prisma.MembresGetPayload<{ select: typeof CHAMPS_FICHE }>;

/** Les dates sont rendues au format AAAA-MM-JJ. */
type DatesEnTexte<T> = {
  [K in keyof T]: Date extends T[K] ? string | null : T[K];
};

/** Factures non soldées du payeur. */
export interface Impayes {
  Nombre: number;
  /** Reste à payer, en euros. */
  Reste: number;
}

export type MembreListe = DatesEnTexte<
  Prisma.MembresGetPayload<{
    select: typeof CHAMPS_LISTE & typeof CHAMPS_LISTE_ECRAN;
  }>
> & {
  NomComplet: string;
  /** Téléphone principal, puis e-mail principal. */
  Contacts: string[];
  /** Faute de contact propre : nom de l'« Associé à », sinon du « Facturation à », dont les contacts sont repris. */
  ContactsDe: string | null;
  /** Téléphone et e-mail principaux, pris comme `Contacts` (colonnes séparées de la liste). */
  Telephone: string | null;
  Email: string | null;
  /** Ville de l'adresse de courrier. */
  Ville: string | null;
  /** Adresse de courrier (celle du membre « Facturation à »). */
  Adresse: Pick<
    Adresse,
    'Adresse1' | 'Adresse2' | 'CP' | 'Ville' | 'Pays'
  > | null;
  /** Noms des groupes du membre, dans l'ordre alphabétique. */
  Groupes: string[];
  /** Factures non soldées dont la fiche est le payeur ; null s'il n'y en a pas. */
  Impayes: Impayes | null;
  /** Nom du membre de rattachement, ou null s'il n'est rattaché qu'à lui-même. */
  FactureA: string | null;
  AssocieA: string | null;
};

export type MembreDetail = DatesEnTexte<
  Omit<LigneFiche, 'Notes' | 'Regroupement' | 'Famille'>
> & {
  NomComplet: string;
  PhotoEnregistree: boolean;
  /** Adresse de courrier (celle du membre « Facturation à »). */
  Adresse: Pick<
    Adresse,
    'Adresse1' | 'Adresse2' | 'CP' | 'Ville' | 'Pays'
  > | null;
  /** Tous les contacts, principaux d'abord ; à défaut, ceux de l'« Associé à », sinon du « Facturation à ». */
  Contacts: Pick<Contact, 'Nature' | 'Coordonnee' | 'Principal'>[];
  ContactsDe: string | null;
  FactureA: string | null;
  AssocieA: string | null;
  /** Noms des groupes du membre, dans l'ordre alphabétique. */
  Groupes: string[];
  /** Factures non soldées dont la fiche est le payeur ; null s'il n'y en a pas. */
  Impayes: Impayes | null;
};

interface Lien {
  PK_UUID: string;
  NomComplet: string;
}

export type FicheMembre = DatesEnTexte<LigneFiche> & {
  NomComplet: string;
  FactureA: Lien | null;
  AssocieA: Lien | null;
  /** Nombre de membres de la famille, celui-ci compris. */
  NbFamille: number;
  /** Documents de la fiche elle-même (onglet Documents). */
  NbDocuments: number;
  /** Factures émises pas encore soldées (hors avoirs) de l'onglet Factures : celles du « Facturation à ». */
  NbFacturesAPayer: number;
  /** Le RIB lui-même n'est lu que par GET /membres/:id/rib. */
  RibEnregistre: boolean;
  /** Image lue par GET /membres/:id/photo ; sinon, l'interface affiche l'image par défaut. */
  PhotoEnregistree: boolean;
  Adresses: Adresse[];
  Contacts: Contact[];
};

const CHAMPS_DATE = [
  'DatedeNaissance',
  'DateInscription',
  'DateSortie',
] as const;
const LIENS = ['Regroupement', 'Famille'] as const;

@Injectable()
export class MembresService {
  constructor(private readonly prisma: PrismaService) {}

  /** Membres de la liste (filtre et recherche), dans l'ordre affiché. */
  selection(dto: ListerMembresDto): {
    where: Prisma.MembresWhereInput;
    orderBy: Prisma.MembresOrderByWithRelationInput[];
  } {
    const filtre = dto.filtre ?? 'tous';
    const contient = { contains: dto.recherche };
    return {
      where: {
        DateSuppression: null,
        ...this.condition(filtre),
        ...(dto.groupe && {
          allMembres: { some: { GroupeUUID: dto.groupe } },
        }),
        ...(dto.recherche && {
          OR: [
            { Nom: contient },
            { Prenom: contient },
            { Entreprise: contient },
          ],
        }),
      },
      orderBy:
        filtre === 'entreprises'
          ? [{ Entreprise: 'asc' }, { Nom: 'asc' }]
          : [{ Nom: 'asc' }, { Prenom: 'asc' }],
    };
  }

  async lister(dto: ListerMembresDto): Promise<MembreListe[]> {
    const lignes = await this.prisma.membres.findMany({
      ...this.selection(dto),
      select: {
        ...CHAMPS_LISTE,
        ...CHAMPS_LISTE_ECRAN,
        ...CHAMPS_JOINDRE,
        allAdresses: ADRESSE_COURRIER,
        ...CHAMPS_GROUPES,
        ...CHAMPS_IMPAYES,
        billTo: {
          select: {
            ...CHAMPS_NOM,
            ...CHAMPS_JOINDRE,
            allAdresses: ADRESSE_COURRIER,
          },
        },
        FamilleToMembres: {
          select: { ...CHAMPS_NOM, allContacts: CHAMPS_JOINDRE.allContacts },
        },
      },
    });

    return lignes.map(
      ({
        allContacts,
        allAdresses,
        allMembres,
        allFactures,
        billTo,
        FamilleToMembres,
        ...ligne
      }) => {
        const FactureA = nomAutre(billTo, ligne.PK_UUID);
        const source = sourceContacts(
          ligne.PK_UUID,
          allContacts,
          [FamilleToMembres, billTo],
          (c) => coordonnees(c).length > 0,
        );
        const principal = (type: string) =>
          source.contacts.find((c) => c.Nature.startsWith(type))?.Coordonnee ??
          null;

        // Les adresses sont celles du membre « Facturation à »
        const adresse = (billTo?.allAdresses ?? allAdresses)[0] ?? null;

        return {
          ...ligne,
          DatedeNaissance:
            ligne.DatedeNaissance && ecrireDate(ligne.DatedeNaissance),
          DateInscription:
            ligne.DateInscription && ecrireDate(ligne.DateInscription),
          DateSortie: ligne.DateSortie && ecrireDate(ligne.DateSortie),
          NomComplet: nomComplet(ligne),
          Contacts: coordonnees(source.contacts),
          ContactsDe: source.de && nomComplet(source.de),
          Telephone: principal('Tél'),
          Email: principal('Mail'),
          Ville: adresse?.Ville || null,
          Adresse: adresse,
          FactureA,
          AssocieA: nomAutre(FamilleToMembres, ligne.PK_UUID),
          Groupes: nomsGroupes(allMembres),
          Impayes: impayes(allFactures),
        };
      },
    );
  }

  /**
   * Membres de la liste avec leur adresse de courrier et tous leurs contacts, pour l'impression et l'export
   * (Membres_impression_form et Membres_impression_liste de 4D). Ni notes ni RIB.
   */
  async details(dto: ListerMembresDto): Promise<MembreDetail[]> {
    const contacts = {
      select: { Nature: true, Coordonnee: true, Principal: true },
      orderBy: [{ Principal: 'desc' }, { Nature: 'asc' }, { PK_UUID: 'asc' }],
    } satisfies Prisma.Membres$allContactsArgs;
    const adresse = {
      where: { DefautCourrier: true },
      select: {
        Adresse1: true,
        Adresse2: true,
        CP: true,
        Ville: true,
        Pays: true,
      },
      take: 1,
    } satisfies Prisma.Membres$allAdressesArgs;
    const lignes = await this.prisma.membres.findMany({
      ...this.selection(dto),
      select: {
        ...CHAMPS_FICHE,
        Photo: true,
        ...CHAMPS_GROUPES,
        ...CHAMPS_IMPAYES,
        allContacts: contacts,
        allAdresses: adresse,
        billTo: {
          select: {
            ...CHAMPS_NOM,
            allContacts: contacts,
            allAdresses: adresse,
          },
        },
        FamilleToMembres: { select: { ...CHAMPS_NOM, allContacts: contacts } },
      },
    });

    return lignes.map(
      ({
        allContacts,
        allAdresses,
        billTo,
        FamilleToMembres,
        allMembres,
        allFactures,
        Photo,
        Notes: _notes,
        Regroupement: _regroupement,
        Famille: _famille,
        ...ligne
      }) => {
        const FactureA = nomAutre(billTo, ligne.PK_UUID);
        const source = sourceContacts(
          ligne.PK_UUID,
          allContacts,
          [FamilleToMembres, billTo],
          (c) => c.length > 0,
        );
        return {
          ...ligne,
          DatedeNaissance:
            ligne.DatedeNaissance && ecrireDate(ligne.DatedeNaissance),
          DateInscription:
            ligne.DateInscription && ecrireDate(ligne.DateInscription),
          DateSortie: ligne.DateSortie && ecrireDate(ligne.DateSortie),
          NomComplet: nomComplet(ligne),
          PhotoEnregistree: Photo !== null,
          // Les adresses sont celles du membre « Facturation à »
          Adresse: (billTo?.allAdresses ?? allAdresses)[0] ?? null,
          Contacts: source.contacts,
          ContactsDe: source.de && nomComplet(source.de),
          FactureA,
          AssocieA: nomAutre(FamilleToMembres, ligne.PK_UUID),
          Groupes: nomsGroupes(allMembres),
          Impayes: impayes(allFactures),
        };
      },
    );
  }

  /** Types de prospect déjà saisis, proposés dans la fiche. */
  async typesProspect(): Promise<string[]> {
    const lignes = await this.prisma.membres.findMany({
      where: { TypeProspect: { not: null } },
      distinct: ['TypeProspect'],
      select: { TypeProspect: true },
      orderBy: { TypeProspect: 'asc' },
    });
    return lignes.flatMap((l) => (l.TypeProspect ? [l.TypeProspect] : []));
  }

  async lire(id: string): Promise<FicheMembre> {
    const membre = await this.exiger(id);
    const [
      FactureA,
      AssocieA,
      NbFamille,
      nbRib,
      nbPhoto,
      Adresses,
      Contacts,
      NbDocuments,
      NbFacturesAPayer,
    ] = await Promise.all([
      this.lien(membre.Regroupement),
      this.lien(membre.Famille),
      this.prisma.membres.count({
        where: { Famille: membre.Famille ?? membre.PK_UUID },
      }),
      this.prisma.infoBancaire.count({ where: { PK_UUID: id } }),
      this.prisma.membres.count({
        where: { PK_UUID: id, Photo: { not: null } },
      }),
      this.prisma.adresses.findMany({
        where: { MembreUUID: proprietaireAdresses(membre) },
        select: CHAMPS_ADRESSE,
        orderBy: [
          { DefautCourrier: 'desc' },
          { DefautFacturation: 'desc' },
          ...ORDRE_ADRESSES,
        ],
      }),
      this.prisma.contacts.findMany({
        where: { MembreUUID: id },
        select: CHAMPS_CONTACT,
        orderBy: [{ Principal: 'desc' }, { Nature: 'asc' }, { PK_UUID: 'asc' }],
      }),
      this.prisma.documents.count({
        where: { RefTable: TABLE_MEMBRES, RefUUID: id },
      }),
      // Même choix de factures que l'onglet (GET /factures?membre=) et le filtre « Factures non payées »
      this.prisma.factures.count({
        where: {
          MembreUUID: membre.Regroupement ?? id,
          Statut: { in: [STATUT_EMISE, STATUT_PARTIEL] },
          Type: { not: TYPE_AVOIR },
        },
      }),
    ]);

    return {
      ...membre,
      DatedeNaissance:
        membre.DatedeNaissance && ecrireDate(membre.DatedeNaissance),
      DateInscription:
        membre.DateInscription && ecrireDate(membre.DateInscription),
      DateSortie: membre.DateSortie && ecrireDate(membre.DateSortie),
      NomComplet: nomComplet(membre),
      FactureA,
      AssocieA,
      NbFamille,
      RibEnregistre: nbRib > 0,
      PhotoEnregistree: nbPhoto > 0,
      Adresses,
      Contacts,
      NbDocuments,
      NbFacturesAPayer,
    };
  }

  async creer(dto: CreerMembreDto): Promise<FicheMembre> {
    const id = nouvelUuid();
    this.exigerNom(dto.Nom ?? '', dto.Entreprise ?? '');
    const champs = this.champs(dto, null);

    await this.prisma.$transaction(async (tx) => {
      const liens = await this.resoudreLiens(
        tx,
        id,
        sansLiensProspect(dto),
        dto.EstUnProspect ?? false,
      );
      await tx.membres.create({
        data: {
          ...champs,
          Civilite: champs.Civilite ?? true, // Monsieur par défaut, comme dans 4D
          PK_UUID: id,
          Regroupement: liens.Regroupement ?? id,
          Famille: liens.Famille ?? id,
        },
      });
    });
    return this.lire(id);
  }

  async modifier(id: string, dto: ModifierMembreDto): Promise<FicheMembre> {
    const membre = await this.exiger(id);
    this.exigerNom(dto.Nom ?? membre.Nom, dto.Entreprise ?? membre.Entreprise);
    const champs = this.champs(dto, membre);

    await this.prisma.$transaction(async (tx) => {
      const liens = await this.resoudreLiens(
        tx,
        id,
        {
          ...sansLiensProspect(dto, membre.EstUnProspect),
          // Devenu prospect : le payeur gardé est contrôlé lui aussi
          ...(dto.EstUnProspect &&
            !membre.EstUnProspect &&
            dto.Regroupement === undefined && {
              Regroupement: membre.Regroupement,
            }),
        },
        dto.EstUnProspect ?? membre.EstUnProspect,
      );
      const { count } = await tx.membres.updateMany({
        where: { PK_UUID: id, DateSuppression: null },
        data: { ...champs, ...liens },
      });

      // Supprimé entre-temps : ne pas remettre de données dans la fiche vidée
      if (count === 0) {
        throw new NotFoundException('Membre introuvable');
      }
    });
    return this.lire(id);
  }

  /** Comme dans 4D, l'adresse est rattachée au membre « Facturation à ». */
  async ajouterAdresse(id: string, dto: AdresseDto): Promise<Adresse> {
    const proprietaire = proprietaireAdresses(await this.exiger(id));
    const champs = champsAdresse(dto);
    const PK_UUID = nouvelUuid();

    return this.enVerrouillant(proprietaire, async (tx) => {
      await tx.adresses.create({
        data: { ...champs, PK_UUID, MembreUUID: proprietaire },
      });
      await this.ajusterDefauts(tx, proprietaire, PK_UUID, dto);
      return tx.adresses.findUniqueOrThrow({
        where: { PK_UUID },
        select: CHAMPS_ADRESSE,
      });
    });
  }

  async modifierAdresse(
    id: string,
    idAdresse: string,
    dto: AdresseDto,
  ): Promise<Adresse> {
    const proprietaire = proprietaireAdresses(await this.exiger(id));
    const champs = champsAdresse(dto);

    return this.enVerrouillant(proprietaire, async (tx) => {
      const { count } = await tx.adresses.updateMany({
        where: { PK_UUID: idAdresse, MembreUUID: proprietaire },
        data: champs,
      });

      if (count === 0) {
        throw new NotFoundException('Adresse introuvable');
      }

      await this.ajusterDefauts(tx, proprietaire, idAdresse, dto);
      return tx.adresses.findUniqueOrThrow({
        where: { PK_UUID: idAdresse },
        select: CHAMPS_ADRESSE,
      });
    });
  }

  async supprimerAdresse(id: string, idAdresse: string): Promise<void> {
    const proprietaire = proprietaireAdresses(await this.exiger(id));

    await this.enVerrouillant(proprietaire, async (tx) => {
      const { count } = await tx.adresses.deleteMany({
        where: { PK_UUID: idAdresse, MembreUUID: proprietaire },
      });

      if (count === 0) {
        throw new NotFoundException('Adresse introuvable');
      }

      await this.ajusterDefauts(tx, proprietaire);
    });
  }

  /** Un seul changement à la fois par membre, pour garder un seul choix par défaut. */
  private enVerrouillant<T>(
    idMembre: string,
    action: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT 1 FROM "Membres" WHERE "PK_UUID" = ${idMembre} FOR UPDATE`;
      return action(tx);
    });
  }

  /**
   * Garde exactement une adresse par défaut pour chaque rôle, dès qu'il y a une adresse.
   * Si l'adresse par défaut disparaît ou perd son rôle, la première des autres le reprend.
   */
  private async ajusterDefauts(
    tx: Prisma.TransactionClient,
    MembreUUID: string,
    idChangee?: string,
    demande?: Pick<AdresseDto, (typeof ROLES_ADRESSE)[number]>,
  ): Promise<void> {
    const adresses = await tx.adresses.findMany({
      where: { MembreUUID },
      select: { PK_UUID: true, DefautCourrier: true, DefautFacturation: true },
      orderBy: ORDRE_ADRESSES,
    });

    for (const role of ROLES_ADRESSE) {
      const choisie = demande?.[role]
        ? idChangee
        : (
            adresses.find(
              (a) =>
                a[role] &&
                !(a.PK_UUID === idChangee && demande?.[role] === false),
            ) ??
            adresses.find((a) => a.PK_UUID !== idChangee) ??
            adresses[0]
          )?.PK_UUID;

      if (choisie) {
        await tx.adresses.updateMany({
          where: { MembreUUID, PK_UUID: { not: choisie }, [role]: true },
          data: { [role]: false },
        });
        await tx.adresses.updateMany({
          where: { PK_UUID: choisie },
          data: { [role]: true },
        });
      }
    }
  }

  async ajouterContact(id: string, dto: ContactDto): Promise<Contact> {
    await this.exiger(id);
    const champs = champsContact(dto);
    const PK_UUID = nouvelUuid();

    return this.enVerrouillant(id, async (tx) => {
      await tx.contacts.create({
        data: { ...champs, PK_UUID, MembreUUID: id },
      });
      await this.ajusterPrincipaux(tx, id, PK_UUID, dto.Principal);
      return tx.contacts.findUniqueOrThrow({
        where: { PK_UUID },
        select: CHAMPS_CONTACT,
      });
    });
  }

  async modifierContact(
    id: string,
    idContact: string,
    dto: ContactDto,
  ): Promise<Contact> {
    await this.exiger(id);

    return this.enVerrouillant(id, async (tx) => {
      const contact = { PK_UUID: idContact, MembreUUID: id };

      if ((await tx.contacts.count({ where: contact })) === 0) {
        throw new NotFoundException('Contact introuvable');
      }

      await tx.contacts.updateMany({
        where: contact,
        data: champsContact(dto),
      });
      await this.ajusterPrincipaux(tx, id, idContact, dto.Principal);
      return tx.contacts.findUniqueOrThrow({
        where: { PK_UUID: idContact },
        select: CHAMPS_CONTACT,
      });
    });
  }

  async supprimerContact(id: string, idContact: string): Promise<void> {
    await this.exiger(id);

    await this.enVerrouillant(id, async (tx) => {
      const { count } = await tx.contacts.deleteMany({
        where: { PK_UUID: idContact, MembreUUID: id },
      });

      if (count === 0) {
        throw new NotFoundException('Contact introuvable');
      }

      await this.ajusterPrincipaux(tx, id);
    });
  }

  /**
   * Garde exactement un contact principal par type (téléphone, e-mail, autre).
   * S'il disparaît ou perd ce rôle, le premier des autres contacts du même type le reprend.
   */
  private async ajusterPrincipaux(
    tx: Prisma.TransactionClient,
    MembreUUID: string,
    idChange?: string,
    demande?: boolean,
  ): Promise<void> {
    const contacts = await tx.contacts.findMany({
      where: { MembreUUID },
      select: { PK_UUID: true, Nature: true, Principal: true },
      orderBy: [{ Nature: 'asc' }, { PK_UUID: 'asc' }],
    });

    for (const type of TYPES_CONTACT) {
      const duType = contacts.filter((c) => c.Nature.startsWith(type));
      const change = duType.find((c) => c.PK_UUID === idChange);
      const choisi =
        (demande && change) ||
        (duType.find((c) => c.Principal && c !== change) ??
          duType.find((c) => c !== change) ??
          change);

      if (choisi) {
        await tx.contacts.updateMany({
          where: {
            PK_UUID: {
              in: duType.filter((c) => c !== choisi).map((c) => c.PK_UUID),
            },
          },
          data: { Principal: false },
        });
        await tx.contacts.updateMany({
          where: { PK_UUID: choisi.PK_UUID },
          data: { Principal: true },
        });
      }
    }
  }

  private condition(filtre: FiltreMembres): Prisma.MembresWhereInput {
    switch (filtre) {
      case 'membres':
        return { EstUnProspect: false, DateSortie: null };
      case 'entreprises':
        return { EstUnProspect: true };
      case 'anciens':
        return { DateSortie: { not: null } };
      case 'inactifs':
        return { EstUnProspect: false, Actif: false, DateSortie: null };
      case 'impayes':
        // Même règle que le filtre « impayées » des factures : émise ou payée en partie, hors avoirs
        return {
          allFactures: {
            some: {
              Statut: { in: [STATUT_EMISE, STATUT_PARTIEL] },
              Type: { not: TYPE_AVOIR },
            },
          },
        };
      case 'tous':
        return {};
    }
  }

  /** Renvoie la ligne du membre, ou une erreur 404. */
  async exiger(id: string): Promise<LigneFiche> {
    const membre = await this.prisma.membres.findUnique({
      where: { PK_UUID: id, DateSuppression: null },
      select: CHAMPS_FICHE,
    });

    if (!membre) {
      throw new NotFoundException('Membre introuvable');
    }

    return membre;
  }

  private exigerNom(nom: string, entreprise: string): void {
    if (nom === '' && entreprise === '') {
      throw new BadRequestException("Le nom ou l'entreprise est obligatoire");
    }
  }

  private async lien(id: string | null): Promise<Lien | null> {
    const membre =
      id &&
      (await this.prisma.membres.findUnique({
        where: { PK_UUID: id },
        select: CHAMPS_NOM,
      }));
    return membre
      ? { PK_UUID: membre.PK_UUID, NomComplet: nomComplet(membre) }
      : null;
  }

  /** Champs simples, dates converties ; les liens sont traités par resoudreLiens. */
  private champs(
    dto: ModifierMembreDto,
    actuel: {
      EstUnProspect: boolean;
      SIRET: string;
      SIREN: string;
      NumTVA: string;
    } | null,
  ) {
    const {
      Regroupement: _r,
      Famille: _f,
      SIRET: _s,
      NumTVA: _t,
      ...reste
    } = dto;

    if (dto.SIREN && !sirenValide(dto.SIREN)) {
      throw new BadRequestException("Le SIREN n'est pas valide (9 chiffres)");
    }

    const dates: Partial<Record<(typeof CHAMPS_DATE)[number], Date | null>> =
      {};

    for (const champ of CHAMPS_DATE) {
      const texte = dto[champ];

      if (texte === undefined || texte === null) {
        dates[champ] = texte;
        continue;
      }

      const date = lireDate(texte);

      if (!date) {
        throw new BadRequestException(`${champ} n'est pas une date valide`);
      }

      if (champ !== 'DateSortie' && texte > aujourdhui()) {
        throw new BadRequestException(
          `${champ} ne peut pas être dans le futur`,
        );
      }

      dates[champ] = date;
    }

    const siret = champsSiret(dto, actuel);
    return {
      ...reste,
      ...dates,
      ...siret,
      ...champsNumTVA(dto, actuel, siret.SIREN ?? dto.SIREN),
    };
  }

  /**
   * Comme dans 4D, on se rattache à la tête du groupe du membre choisi.
   * Un membre auquel d'autres sont rattachés ne peut pas être rattaché à son tour :
   * un groupe n'a ainsi qu'un seul niveau.
   */
  private async resoudreLiens(
    tx: Prisma.TransactionClient,
    id: string,
    dto: Pick<ModifierMembreDto, 'Regroupement' | 'Famille'>,
    /** Fiche de prospect : son payeur ne peut être qu'un autre prospect. */
    prospect = false,
  ): Promise<{ Regroupement?: string; Famille?: string }> {
    const resultat: { Regroupement?: string; Famille?: string } = {};

    if (LIENS.some((lien) => dto[lien])) {
      // Deux rattachements croisés simultanés formeraient une boucle
      await tx.$executeRaw`LOCK TABLE "Membres" IN SHARE ROW EXCLUSIVE MODE`;
    }

    for (const lien of LIENS) {
      const cible = dto[lien];

      if (cible === undefined) {
        continue;
      }

      if (cible === null || cible === id) {
        resultat[lien] = id;
        continue;
      }

      const membre = await tx.membres.findUnique({
        where: { PK_UUID: cible, DateSuppression: null },
        select: { Regroupement: true, Famille: true },
      });

      if (!membre) {
        throw new BadRequestException(`${lien} : membre introuvable`);
      }

      const tete = membre[lien] ?? cible;

      if (prospect && lien === 'Regroupement') {
        const payeur = await tx.membres.findUnique({
          where: { PK_UUID: tete },
          select: { EstUnProspect: true },
        });

        if (!payeur?.EstUnProspect) {
          throw new BadRequestException(
            "Le payeur d'un prospect doit être un autre prospect",
          );
        }
      }

      if (tete !== id) {
        const rattaches = await tx.membres.count({
          where: { [lien]: id, PK_UUID: { not: id } },
        });

        if (rattaches > 0) {
          throw new ConflictException(
            `${lien} : d'autres membres sont déjà rattachés à ce membre`,
          );
        }
      }

      resultat[lien] = tete;
    }

    return resultat;
  }
}

/** Nom du membre de rattachement, sauf s'il s'agit du membre lui-même. */
function nomAutre(
  autre: Prisma.MembresGetPayload<{ select: typeof CHAMPS_NOM }> | null,
  id: string,
): string | null {
  return autre && autre.PK_UUID !== id ? nomComplet(autre) : null;
}

function proprietaireAdresses(membre: {
  PK_UUID: string;
  Regroupement: string | null;
}): string {
  return membre.Regroupement ?? membre.PK_UUID;
}

function champsAdresse({ Adresse1, Adresse2, CP, Ville, Pays }: AdresseDto) {
  if (![Adresse1, Adresse2, CP, Ville].some(Boolean)) {
    throw new BadRequestException("L'adresse est vide");
  }

  return { Adresse1, Adresse2, CP, Ville, Pays };
}

/** Coordonnées dans l'ordre des types : téléphone, e-mail, autre. */
function coordonnees(
  contacts: { Nature: string; Coordonnee: string }[],
): string[] {
  return TYPES_CONTACT.flatMap((type) =>
    contacts
      .filter((c) => c.Nature.startsWith(type))
      .slice(0, 1)
      .map((c) => c.Coordonnee),
  );
}

/** Téléphone et e-mail contrôlés et mis en forme. */
function champsContact({ Nature, Coordonnee, Principal }: ContactDto) {
  if (Nature.startsWith('Tél')) {
    const telephone = normaliserTelephone(Coordonnee);

    if (!telephone) {
      throw new BadRequestException(
        "Le numéro de téléphone n'est pas valide (à l'étranger : commencer par + et l'indicatif du pays)",
      );
    }

    return { Nature, Coordonnee: telephone, Principal };
  }

  if (Nature.startsWith('Mail')) {
    if (!EMAIL_REGEX.test(Coordonnee)) {
      throw new BadRequestException("L'adresse e-mail n'est pas valide");
    }

    return { Nature, Coordonnee: Coordonnee.toLowerCase(), Principal };
  }

  return { Nature, Coordonnee, Principal };
}

/**
 * Un prospect n'est « Associé à » aucun autre membre : ce lien est remis sur lui-même
 * à chaque enregistrement. Il garde son « Payeur » (Facturation à).
 */
function sansLiensProspect(
  dto: CreerMembreDto | ModifierMembreDto,
  prospectActuel = false,
): Pick<ModifierMembreDto, 'Regroupement' | 'Famille'> {
  return (dto.EstUnProspect ?? prospectActuel)
    ? { Regroupement: dto.Regroupement, Famille: null }
    : { Regroupement: dto.Regroupement, Famille: dto.Famille };
}

/**
 * N° de TVA intracommunautaire d'un prospect seulement (client d'un autre pays de l'Union, autoliquidation : BT-48).
 * Facultatif ; contrôlé comme celui de l'association (préfixe pays ; en France, FR + clé + SIREN de la fiche).
 * Absent : inchangé, mais effacé si la fiche cesse d'être un prospect.
 */
export function champsNumTVA(
  dto: Pick<ModifierMembreDto, 'NumTVA' | 'EstUnProspect'>,
  actuel: { EstUnProspect: boolean; SIREN: string; NumTVA: string } | null,
  siren: string | undefined,
): { NumTVA?: string } {
  const prospect = dto.EstUnProspect ?? actuel?.EstUnProspect ?? false;
  const numero = dto.NumTVA ?? actuel?.NumTVA ?? '';

  if (!numero) {
    return dto.NumTVA === undefined ? {} : { NumTVA: '' };
  }

  if (!prospect) {
    if (dto.NumTVA) {
      throw new BadRequestException(
        'Le n° de TVA intracommunautaire ne se saisit que pour un prospect',
      );
    }

    return { NumTVA: '' };
  }

  const probleme = problemeNumTVA(numero, siren ?? actuel?.SIREN ?? '');

  if (probleme) {
    throw new BadRequestException(
      probleme === 'Le SIREN du n° de TVA ne correspond pas au SIRET'
        ? 'Le SIREN du n° de TVA ne correspond pas à celui de la fiche'
        : probleme,
    );
  }

  return dto.NumTVA === undefined ? {} : { NumTVA: numero };
}

/**
 * SIRET d'un prospect seulement (organisme public à facturer par Chorus Pro) ; le SIREN en est tiré.
 * Absent : inchangé, mais effacé si la fiche cesse d'être un prospect.
 */
export function champsSiret(
  dto: Pick<ModifierMembreDto, 'SIRET' | 'SIREN' | 'EstUnProspect'>,
  actuel: { EstUnProspect: boolean; SIRET: string } | null,
): { SIRET?: string; SIREN?: string } {
  const prospect = dto.EstUnProspect ?? actuel?.EstUnProspect ?? false;
  const siret = dto.SIRET ?? actuel?.SIRET ?? '';

  if (!siret) {
    return dto.SIRET === undefined ? {} : { SIRET: '' };
  }

  if (!prospect) {
    if (dto.SIRET) {
      throw new BadRequestException(
        'Le SIRET ne se saisit que pour un prospect',
      );
    }

    return { SIRET: '' };
  }

  if (!siretValide(siret)) {
    throw new BadRequestException("Le SIRET n'est pas valide (14 chiffres)");
  }

  if (dto.SIREN && dto.SIREN !== siret.slice(0, 9)) {
    throw new BadRequestException(
      'Le SIREN doit être le début du SIRET (9 premiers chiffres)',
    );
  }

  // Un SIREN effacé ou saisi revient à celui du SIRET
  return dto.SIRET === undefined && dto.SIREN === undefined
    ? {}
    : { SIRET: siret, SIREN: siret.slice(0, 9) };
}
