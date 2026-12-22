import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import {
  aujourdhui,
  ecrireDate,
  lireDate,
  nomComplet,
} from '../membres/membres.regles';
import { ParametresService } from '../parametres/parametres.service';
import { RecusFiscauxService } from '../parametres/recus-fiscaux.service';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import {
  DeclarationDto,
  FonctionDto,
  MandatDto,
  NouveauMandatDto,
  PersonneDto,
} from './bureau.dto';
import {
  cleFonction,
  FONCTIONS,
  libelleFonction,
  normaliserFonction,
  rangFonction,
} from './fonctions';
import type { Declaration } from './declaration';
import {
  DECLARATION_VIDE,
  domicile,
  lireDeclaration,
  manques,
} from './declaration';

/** Documents d'un mandat (table 21 dans 4D), joints à une prochaine étape. */
export const TABLE_DOCUMENTS_MANDAT = 21;

/** Mandat dans la liste. Dates au format AAAA-MM-JJ. */
export interface Mandat {
  PK_UUID: string;
  DateDebut: string | null;
  DateFin: string | null;
  DateAG: string | null;
  Description: string;
  /** Commencé et pas encore terminé à la date du jour. */
  EnCours: boolean;
  NbPersonnes: number;
  /** Mandats dont les dates se chevauchent avec celui-ci (signalé, jamais bloqué : décision F). */
  Chevauchements: string[];
}

export interface Personne {
  PK_UUID: string;
  MembreUUID: string | null;
  /** « Monsieur » ou « Madame ». */
  Civilite: string;
  Nom: string;
  Prenom: string;
  /** Fonction enregistrée (« Président »). */
  Fonction: string;
  /** Fonction affichée, accordée avec la civilité (« Présidente »). */
  Libelle: string;
  /** Membre supprimé (ou fiche absente) : nom gardé du jour de la suppression. */
  MembreSupprime: boolean;
  /** Informations déclarées (profession, nationalité, domicile, naissance) ; null si jamais saisies. */
  Declaration: Declaration | null;
}

/** Fonction occupée par un membre dans un mandat (fiche membre, en lecture). */
export interface FonctionMembre {
  MandatUUID: string;
  DateDebut: string | null;
  DateFin: string | null;
  DateAG: string | null;
  EnCours: boolean;
  /** Accordée avec la civilité de la fiche. */
  Fonction: string;
}

/** Une ligne de la liste des personnes chargées de l'administration. */
export interface Dirigeant {
  PK_UUID: string;
  /** Fonction accordée avec la civilité. */
  Fonction: string;
  Civilite: string;
  Nom: string;
  Prenoms: string;
  Profession: string;
  Nationalite: string;
  Domicile: string;
  /** AAAA-MM-JJ, ou vide. */
  DateNaissance: string;
  LieuNaissance: string;
  /** Informations exigées qui manquent, selon le régime. */
  Manques: string[];
}

/** Liste consolidée à joindre à la déclaration, ou à recopier dans le téléservice. */
export interface ListeDirigeants {
  /** Association inscrite de droit local (Alsace-Moselle). */
  DroitLocal: boolean;
  Association: { Nom: string; Siege: string; Numero: string };
  Mandat: Mandat;
  Dirigeants: Dirigeant[];
}

export interface FicheMandat extends Mandat {
  Personnes: Personne[];
}

export interface Candidat {
  PK_UUID: string;
  NomComplet: string;
  Actif: boolean;
  EstUnProspect: boolean;
  DateSortie: string | null;
}

const AVEC_NOMBRE = {
  _count: { select: { allMembresCA: true } },
} satisfies Prisma.CAInclude;

type LigneMandat = Prisma.CAGetPayload<{ include: typeof AVEC_NOMBRE }>;

type Client = Prisma.TransactionClient | PrismaService;

/** Mandats du bureau ou du comité de direction, et les personnes qui y ont une fonction (tables CA et CA_Membres de 4D). */
@Injectable()
export class BureauService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
    private readonly recus: RecusFiscauxService,
  ) {}

  /** Du plus récent au plus ancien (début), comme dans 4D. */
  async lister(): Promise<Mandat[]> {
    const lignes = await this.prisma.cA.findMany({
      include: AVEC_NOMBRE,
      orderBy: [{ DateDebut: { sort: 'desc', nulls: 'last' } }],
    });
    return lignes.map((l) => publier(l, lignes));
  }

  async lire(id: string): Promise<FicheMandat> {
    const tous = await this.prisma.cA.findMany({ include: AVEC_NOMBRE });
    const ligne = tous.find((l) => l.PK_UUID === id);

    if (!ligne) {
      throw new NotFoundException('Mandat introuvable');
    }

    return {
      ...publier(ligne, tous),
      Personnes: await this.personnes(this.prisma, id),
    };
  }

  async creer(dto: MandatDto): Promise<FicheMandat> {
    const PK_UUID = nouvelUuid();
    await this.prisma.cA.create({ data: { PK_UUID, ...donnees(dto) } });
    return this.lire(PK_UUID);
  }

  async modifier(id: string, dto: MandatDto): Promise<FicheMandat> {
    const { count } = await this.prisma.cA.updateMany({
      where: { PK_UUID: id },
      data: donnees(dto),
    });

    if (!count) {
      throw new NotFoundException('Mandat introuvable');
    }

    return this.lire(id);
  }

  /** Supprime le mandat et sa composition ; la confirmation est à faire par l'interface. */
  async supprimer(id: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await verrouiller(tx, id);
      await exiger(tx, id);
      const documents = await tx.documents.count({
        where: { RefTable: TABLE_DOCUMENTS_MANDAT, RefUUID: id },
      });

      if (documents) {
        throw new ConflictException(
          `Suppression impossible : ${documents} document(s) joint(s) à ce mandat`,
        );
      }

      await tx.cA_Membres.deleteMany({ where: { CA_UUID: id } });
      await tx.cA.delete({ where: { PK_UUID: id } });
    });
  }

  /**
   * Nouveau mandat recopié du plus récent (CA_DupliquerCA) : description et personnes reprises,
   * fin et date d'AG vides. 4D prenait le mandat à la plus grande date d'AG ; ici, au début le plus récent.
   */
  async nouveau({
    DateDebut,
    ClorePrecedent,
  }: NouveauMandatDto): Promise<FicheMandat> {
    const debut = jourValide(DateDebut, 'Date de début');
    const PK_UUID = nouvelUuid();

    await this.prisma.$transaction(async (tx) => {
      const source = await tx.cA.findFirst({
        where: { DateDebut: { not: null } },
        orderBy: { DateDebut: 'desc' },
      });

      if (!source) {
        throw new ConflictException('Aucun mandat à recopier');
      }

      await verrouiller(tx, source.PK_UUID);

      if (debut <= source.DateDebut!) {
        throw new BadRequestException(
          `Le nouveau mandat doit commencer après le début du précédent (${ecrireDate(source.DateDebut!)})`,
        );
      }

      if (ClorePrecedent && !source.DateFin) {
        const veille = new Date(debut);
        veille.setUTCDate(veille.getUTCDate() - 1);
        await tx.cA.update({
          where: { PK_UUID: source.PK_UUID },
          data: { DateFin: veille },
        });
      }

      await tx.cA.create({
        data: {
          PK_UUID,
          DateDebut: debut,
          Description: source.Description,
        },
      });

      // Noms à jour : ceux des fiches membres quand elles existent
      for (const p of await this.personnes(tx, source.PK_UUID)) {
        await tx.cA_Membres.create({
          data: {
            PK_UUID: nouvelUuid(),
            CA_UUID: PK_UUID,
            MembreUUID: p.MembreUUID,
            Civilite: p.Civilite,
            Nom: p.Nom,
            Prenom: p.Prenom,
            Fonction: p.Fonction,
            // Mêmes personnes : ce qui a été déclaré reste valable, à revoir si besoin
            ...(p.Declaration && { Infos: { ...p.Declaration } }),
          },
        });
      }
    });

    return this.lire(PK_UUID);
  }

  /** Membres personnes physiques (sans entreprise, comme dans 4D), non supprimés, pas encore dans le mandat. */
  async candidats(id: string): Promise<Candidat[]> {
    await exiger(this.prisma, id);
    const deja = await this.prisma.cA_Membres.findMany({
      where: { CA_UUID: id, MembreUUID: { not: null } },
      select: { MembreUUID: true },
    });
    const membres = await this.prisma.membres.findMany({
      where: {
        DateSuppression: null,
        Entreprise: '',
        PK_UUID: { notIn: deja.map((d) => d.MembreUUID!) },
      },
      select: {
        PK_UUID: true,
        Nom: true,
        Prenom: true,
        Entreprise: true,
        Actif: true,
        EstUnProspect: true,
        DateSortie: true,
      },
      orderBy: [{ Nom: 'asc' }, { Prenom: 'asc' }],
    });
    return membres.map((m) => ({
      PK_UUID: m.PK_UUID,
      NomComplet: nomComplet(m),
      Actif: m.Actif,
      EstUnProspect: m.EstUnProspect,
      DateSortie: m.DateSortie && ecrireDate(m.DateSortie),
    }));
  }

  /** Ajoute un membre au mandat, une seule fois ; civilité, nom et prénom recopiés (gardés s'il est supprimé). */
  async ajouterPersonne(id: string, dto: PersonneDto): Promise<FicheMandat> {
    await this.prisma.$transaction(async (tx) => {
      await verrouiller(tx, id);
      await exiger(tx, id);
      const membre = await tx.membres.findFirst({
        where: { PK_UUID: dto.MembreUUID, DateSuppression: null },
        select: { Civilite: true, Nom: true, Prenom: true, Entreprise: true },
      });

      if (!membre) {
        throw new NotFoundException('Membre introuvable');
      }

      if (membre.Entreprise) {
        throw new BadRequestException(
          'Une entreprise ne peut pas avoir de fonction dans le bureau',
        );
      }

      const deja = await tx.cA_Membres.count({
        where: { CA_UUID: id, MembreUUID: dto.MembreUUID },
      });

      if (deja) {
        throw new ConflictException('Ce membre fait déjà partie du mandat');
      }

      await tx.cA_Membres.create({
        data: {
          PK_UUID: nouvelUuid(),
          CA_UUID: id,
          MembreUUID: dto.MembreUUID,
          Civilite: membre.Civilite ? 'Monsieur' : 'Madame',
          Nom: membre.Nom,
          Prenom: membre.Prenom,
          Fonction: await this.fonctionEnregistree(tx, dto.Fonction),
        },
      });
    });

    return this.lire(id);
  }

  async modifierPersonne(
    id: string,
    idPersonne: string,
    dto: FonctionDto,
  ): Promise<FicheMandat> {
    await this.prisma.$transaction(async (tx) => {
      await verrouiller(tx, id);
      const { count } = await tx.cA_Membres.updateMany({
        where: { PK_UUID: idPersonne, CA_UUID: id },
        data: { Fonction: await this.fonctionEnregistree(tx, dto.Fonction) },
      });

      if (!count) {
        throw new NotFoundException('Personne introuvable dans ce mandat');
      }
    });

    return this.lire(id);
  }

  async retirerPersonne(id: string, idPersonne: string): Promise<FicheMandat> {
    await this.prisma.$transaction(async (tx) => {
      await verrouiller(tx, id);
      const { count } = await tx.cA_Membres.deleteMany({
        where: { PK_UUID: idPersonne, CA_UUID: id },
      });

      if (!count) {
        throw new NotFoundException('Personne introuvable dans ce mandat');
      }
    });

    return this.lire(id);
  }

  /** Informations déclarées d'une personne du mandat (décision B : gardées dans la ligne du mandat). */
  async modifierDeclaration(
    id: string,
    idPersonne: string,
    dto: DeclarationDto,
  ): Promise<FicheMandat> {
    if (dto.DateNaissance && !lireDate(dto.DateNaissance)) {
      throw new BadRequestException('Date de naissance inexistante');
    }

    if (dto.DateNaissance && dto.DateNaissance > aujourdhui()) {
      throw new BadRequestException(
        'La date de naissance ne peut pas être dans le futur',
      );
    }

    // Seules les clés connues sont gardées
    const Infos = Object.fromEntries(
      (Object.keys(DECLARATION_VIDE) as (keyof Declaration)[]).map((cle) => [
        cle,
        dto[cle] ?? '',
      ]),
    ) as unknown as Declaration;
    await this.prisma.$transaction(async (tx) => {
      await verrouiller(tx, id);
      const { count } = await tx.cA_Membres.updateMany({
        where: { PK_UUID: idPersonne, CA_UUID: id },
        data: { Infos: { ...Infos } },
      });

      if (!count) {
        throw new NotFoundException('Personne introuvable dans ce mandat');
      }
    });

    return this.lire(id);
  }

  /** Liste des personnes chargées de l'administration, avec ce qui manque selon le régime (décision E). */
  async listeDirigeants(id: string): Promise<ListeDirigeants> {
    const [fiche, association, recus] = await Promise.all([
      this.lire(id),
      this.parametres.lireAssociation(),
      this.recus.lire(),
    ]);
    const { DroitLocal } = association;
    const { Personnes, ...Mandat } = fiche;

    return {
      DroitLocal,
      Association: {
        Nom: association.Nom,
        Siege: domicile({
          ...DECLARATION_VIDE,
          Adresse1: association.Adresse1,
          Adresse2: association.Adresse2,
          CP: association.CP,
          Ville: association.Ville,
        }),
        Numero: recus.NumeroRNA,
      },
      Mandat,
      Dirigeants: Personnes.map((p) => {
        // Un seul prénom connu : celui de la fiche, tant que les prénoms ne sont pas saisis
        const d = {
          ...(p.Declaration ?? DECLARATION_VIDE),
          Prenoms: p.Declaration?.Prenoms || p.Prenom,
        };
        return {
          PK_UUID: p.PK_UUID,
          Fonction: p.Libelle,
          Civilite: p.Civilite,
          Nom: p.Nom,
          Prenoms: d.Prenoms,
          Profession: d.Profession,
          Nationalite: d.Nationalite,
          Domicile: domicile(d),
          DateNaissance: d.DateNaissance,
          LieuNaissance: d.LieuNaissance,
          Manques: manques(p, d, DroitLocal),
        };
      }),
    };
  }

  /** Fonctions occupées par un membre, du mandat le plus récent au plus ancien. */
  async fonctionsMembre(idMembre: string): Promise<FonctionMembre[]> {
    const membre = await this.prisma.membres.findFirst({
      where: { PK_UUID: idMembre, DateSuppression: null },
      select: { Civilite: true },
    });

    if (!membre) {
      throw new NotFoundException('Membre introuvable');
    }

    const lignes = await this.prisma.cA_Membres.findMany({
      where: { MembreUUID: idMembre, CA_UUID: { not: null } },
      include: { oneCA: { include: AVEC_NOMBRE } },
    });
    const Civilite = membre.Civilite ? 'Monsieur' : 'Madame';
    return lignes
      .flatMap((l) => (l.oneCA ? [{ ligne: l, mandat: l.oneCA }] : []))
      .map(({ ligne, mandat }) => {
        const m = publier(mandat, []);
        return {
          MandatUUID: m.PK_UUID,
          DateDebut: m.DateDebut,
          DateFin: m.DateFin,
          DateAG: m.DateAG,
          EnCours: m.EnCours,
          Fonction: libelleFonction(ligne.Fonction ?? '', Civilite),
        };
      })
      .sort(
        (a, b) =>
          (b.DateDebut ?? '').localeCompare(a.DateDebut ?? '') ||
          a.Fonction.localeCompare(b.Fonction, 'fr'),
      );
  }

  /** Fonctions proposées (dans l'ordre), puis les fonctions libres déjà utilisées. */
  async fonctions(client: Client = this.prisma): Promise<string[]> {
    const utilisees = await client.cA_Membres.findMany({
      where: { Fonction: { not: null } },
      distinct: ['Fonction'],
      select: { Fonction: true },
    });
    const proposees = FONCTIONS.map((f) => f.Nom);
    const libres = new Map<string, string>();

    for (const { Fonction } of utilisees) {
      const texte = Fonction!.trim();
      const cle = cleFonction(texte);
      if (texte && rangFonction(texte) === FONCTIONS.length && !libres.has(cle))
        libres.set(cle, texte);
    }

    return [
      ...proposees,
      ...[...libres.values()].sort((a, b) => a.localeCompare(b, 'fr')),
    ];
  }

  /** Fonction libre déjà utilisée sous une autre casse ou d'autres accents : son orthographe est reprise. */
  private async fonctionEnregistree(
    tx: Client,
    saisie: string,
  ): Promise<string> {
    const fonction = normaliserFonction(saisie);
    if (rangFonction(fonction) < FONCTIONS.length) return fonction;
    const cle = cleFonction(fonction);
    const existante = (await this.fonctions(tx)).find(
      (f) => cleFonction(f) === cle,
    );
    return existante ?? fonction;
  }

  /** Personnes du mandat, triées par rang de fonction puis par nom ; noms suivis sur la fiche membre (décision G). */
  private async personnes(tx: Client, id: string): Promise<Personne[]> {
    const lignes = await tx.cA_Membres.findMany({ where: { CA_UUID: id } });
    const ids = lignes.flatMap((l) => (l.MembreUUID ? [l.MembreUUID] : []));
    const membres = new Map(
      (
        await tx.membres.findMany({
          where: { PK_UUID: { in: ids }, DateSuppression: null },
          select: { PK_UUID: true, Civilite: true, Nom: true, Prenom: true },
        })
      ).map((m) => [m.PK_UUID, m]),
    );

    return lignes
      .map((l) => {
        const membre = l.MembreUUID ? membres.get(l.MembreUUID) : undefined;
        const Civilite = membre
          ? membre.Civilite
            ? 'Monsieur'
            : 'Madame'
          : (l.Civilite ?? '');
        const Fonction = l.Fonction ?? '';
        return {
          PK_UUID: l.PK_UUID,
          MembreUUID: l.MembreUUID,
          Civilite,
          Nom: membre ? membre.Nom : (l.Nom ?? ''),
          Prenom: membre ? membre.Prenom : (l.Prenom ?? ''),
          Fonction,
          Libelle: libelleFonction(Fonction, Civilite),
          MembreSupprime: !membre,
          Declaration: lireDeclaration(l.Infos),
        };
      })
      .sort(
        (a, b) =>
          rangFonction(a.Fonction) - rangFonction(b.Fonction) ||
          a.Fonction.localeCompare(b.Fonction, 'fr') ||
          a.Nom.localeCompare(b.Nom, 'fr') ||
          a.Prenom.localeCompare(b.Prenom, 'fr'),
      );
  }
}

/** Une seule écriture à la fois sur la composition d'un mandat. */
async function verrouiller(
  tx: Prisma.TransactionClient,
  id: string,
): Promise<void> {
  const cle = `Bureau/${id}`;
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${cle}))`;
}

async function exiger(tx: Client, id: string): Promise<void> {
  if (!(await tx.cA.count({ where: { PK_UUID: id } }))) {
    throw new NotFoundException('Mandat introuvable');
  }
}

function jourValide(texte: string, nom: string): Date {
  const date = lireDate(texte);

  if (!date) {
    throw new BadRequestException(`${nom} inexistante`);
  }

  return date;
}

/** Contrôle des dates (décision F) : fin avant début refusée, fin future permise. */
function donnees(dto: MandatDto) {
  const DateDebut = jourValide(dto.DateDebut, 'Date de début');
  const DateFin = dto.DateFin ? jourValide(dto.DateFin, 'Date de fin') : null;
  const DateAG = dto.DateAG ? jourValide(dto.DateAG, "Date d'AG") : null;

  if (DateFin && DateFin < DateDebut) {
    throw new BadRequestException(
      'La fin du mandat ne peut pas précéder son début',
    );
  }

  return { DateDebut, DateFin, DateAG, Description: dto.Description ?? '' };
}

function jour(date: Date | null): string | null {
  return date && ecrireDate(date);
}

/** Vrai si les deux mandats ont au moins un jour en commun (sans fin : jusqu'à aujourd'hui et au-delà). */
function chevauche(a: LigneMandat, b: LigneMandat): boolean {
  if (!a.DateDebut || !b.DateDebut) return false;
  const finA = a.DateFin ?? new Date(8.64e15);
  const finB = b.DateFin ?? new Date(8.64e15);
  return a.DateDebut <= finB && b.DateDebut <= finA;
}

function publier(ligne: LigneMandat, tous: LigneMandat[]): Mandat {
  const DateDebut = jour(ligne.DateDebut);
  const DateFin = jour(ligne.DateFin);
  const maintenant = aujourdhui();
  return {
    PK_UUID: ligne.PK_UUID,
    DateDebut,
    DateFin,
    DateAG: jour(ligne.DateAG),
    Description: ligne.Description ?? '',
    EnCours:
      !!DateDebut &&
      DateDebut <= maintenant &&
      (!DateFin || DateFin >= maintenant),
    NbPersonnes: ligne._count.allMembresCA,
    Chevauchements: tous
      .filter((t) => t.PK_UUID !== ligne.PK_UUID && chevauche(ligne, t))
      .map((t) => t.PK_UUID),
  };
}
