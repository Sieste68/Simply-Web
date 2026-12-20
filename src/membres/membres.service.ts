import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { EMAIL_REGEX, nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import {
  AdresseDto,
  ContactDto,
  CreerMembreDto,
  ListerMembresDto,
  ModifierMembreDto,
} from './dto/membres.dto';
import { aujourdhui, ecrireDate, lireDate, nomComplet } from './membres.regles';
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

const CHAMPS_ADRESSE = {
  PK_UUID: true,
  Adresse1: true,
  Adresse2: true,
  CP: true,
  Ville: true,
  Pays: true,
} satisfies Prisma.AdressesSelect;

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

export type MembreListe = DatesEnTexte<
  Prisma.MembresGetPayload<{ select: typeof CHAMPS_LISTE }>
> & { NomComplet: string };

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

  async lister(dto: ListerMembresDto): Promise<MembreListe[]> {
    const filtre = dto.filtre ?? 'tous';
    const contient = { contains: dto.recherche };
    const lignes = await this.prisma.membres.findMany({
      where: {
        DateSuppression: null,
        ...this.condition(filtre),
        ...(dto.recherche && {
          OR: [
            { Nom: contient },
            { Prenom: contient },
            { Entreprise: contient },
          ],
        }),
      },
      select: CHAMPS_LISTE,
      orderBy:
        filtre === 'entreprises'
          ? [{ Entreprise: 'asc' }, { Nom: 'asc' }]
          : [{ Nom: 'asc' }, { Prenom: 'asc' }],
    });

    return lignes.map((ligne) => ({
      ...ligne,
      DateSortie: ligne.DateSortie && ecrireDate(ligne.DateSortie),
      NomComplet: nomComplet(ligne),
    }));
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
    const [FactureA, AssocieA, NbFamille, nbRib, nbPhoto, Adresses, Contacts] =
      await Promise.all([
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
          orderBy: [{ Ville: 'asc' }, { PK_UUID: 'asc' }],
        }),
        this.prisma.contacts.findMany({
          where: { MembreUUID: id },
          select: CHAMPS_CONTACT,
          orderBy: [
            { Principal: 'desc' },
            { Nature: 'asc' },
            { PK_UUID: 'asc' },
          ],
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
    };
  }

  async creer(dto: CreerMembreDto): Promise<FicheMembre> {
    const id = nouvelUuid();
    this.exigerNom(dto.Nom ?? '', dto.Entreprise ?? '');
    const champs = this.champs(dto);

    await this.prisma.$transaction(async (tx) => {
      const liens = await this.resoudreLiens(tx, id, dto);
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
    const champs = this.champs(dto);

    await this.prisma.$transaction(async (tx) => {
      const liens = await this.resoudreLiens(tx, id, dto);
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
    const membre = await this.exiger(id);
    return this.prisma.adresses.create({
      data: {
        ...champsAdresse(dto),
        PK_UUID: nouvelUuid(),
        MembreUUID: proprietaireAdresses(membre),
      },
      select: CHAMPS_ADRESSE,
    });
  }

  async modifierAdresse(
    id: string,
    idAdresse: string,
    dto: AdresseDto,
  ): Promise<Adresse> {
    await this.exigerAdresse(id, idAdresse);
    return this.prisma.adresses.update({
      where: { PK_UUID: idAdresse },
      data: champsAdresse(dto),
      select: CHAMPS_ADRESSE,
    });
  }

  async supprimerAdresse(id: string, idAdresse: string): Promise<void> {
    await this.exigerAdresse(id, idAdresse);
    await this.prisma.adresses.deleteMany({ where: { PK_UUID: idAdresse } });
  }

  async ajouterContact(id: string, dto: ContactDto): Promise<Contact> {
    await this.exiger(id);
    return this.prisma.contacts.create({
      data: { ...champsContact(dto), PK_UUID: nouvelUuid(), MembreUUID: id },
      select: CHAMPS_CONTACT,
    });
  }

  async modifierContact(
    id: string,
    idContact: string,
    dto: ContactDto,
  ): Promise<Contact> {
    await this.exigerContact(id, idContact);
    return this.prisma.contacts.update({
      where: { PK_UUID: idContact },
      data: champsContact(dto),
      select: CHAMPS_CONTACT,
    });
  }

  async supprimerContact(id: string, idContact: string): Promise<void> {
    await this.exigerContact(id, idContact);
    await this.prisma.contacts.deleteMany({ where: { PK_UUID: idContact } });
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

  private async exigerAdresse(id: string, idAdresse: string): Promise<void> {
    const membre = await this.exiger(id);
    const adresse = await this.prisma.adresses.findFirst({
      where: { PK_UUID: idAdresse, MembreUUID: proprietaireAdresses(membre) },
      select: { PK_UUID: true },
    });

    if (!adresse) {
      throw new NotFoundException('Adresse introuvable');
    }
  }

  private async exigerContact(id: string, idContact: string): Promise<void> {
    const contact = await this.prisma.contacts.findFirst({
      where: { PK_UUID: idContact, MembreUUID: id },
      select: { PK_UUID: true },
    });

    if (!contact) {
      throw new NotFoundException('Contact introuvable');
    }
  }

  private async lien(id: string | null): Promise<Lien | null> {
    const membre =
      id &&
      (await this.prisma.membres.findUnique({
        where: { PK_UUID: id },
        select: { PK_UUID: true, Nom: true, Prenom: true, Entreprise: true },
      }));
    return membre
      ? { PK_UUID: membre.PK_UUID, NomComplet: nomComplet(membre) }
      : null;
  }

  /** Champs simples, dates converties ; les liens sont traités par resoudreLiens. */
  private champs(dto: ModifierMembreDto) {
    const { Regroupement: _r, Famille: _f, ...reste } = dto;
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

    return { ...reste, ...dates };
  }

  /**
   * Comme dans 4D, on se rattache à la tête du groupe du membre choisi.
   * Un membre auquel d'autres sont rattachés ne peut pas être rattaché à son tour :
   * un groupe n'a ainsi qu'un seul niveau.
   */
  private async resoudreLiens(
    tx: Prisma.TransactionClient,
    id: string,
    dto: ModifierMembreDto,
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

/** Adresse e-mail contrôlée et mise en minuscules, comme dans 4D. */
function champsContact({ Nature, Coordonnee, Principal }: ContactDto) {
  if (!Nature.startsWith('Mail')) {
    return { Nature, Coordonnee, Principal };
  }

  if (!EMAIL_REGEX.test(Coordonnee)) {
    throw new BadRequestException("L'adresse e-mail n'est pas valide");
  }

  return { Nature, Coordonnee: Coordonnee.toLowerCase(), Principal };
}
