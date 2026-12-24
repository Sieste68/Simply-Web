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
import type { EtatDeclaration } from './suivi-declaration';
import { cleComposition, suiviDeclaration } from './suivi-declaration';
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
  /** Déclaration du changement de dirigeants, et récépissé (AAAA-MM-JJ). */
  DateDeclaration: string | null;
  DateRecepisse: string | null;
  /** Où en est la déclaration ; `Echeance` : dernier jour du délai de 3 mois. */
  EtatDeclaration: EtatDeclaration;
  Echeance: string | null;
}

/** Ce que `publier` donne sans le suivi de la déclaration. */
type MandatSimple = Omit<Mandat, 'EtatDeclaration' | 'Echeance'>;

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
    const suivre = await this.suivi(lignes);
    return lignes.map((l) => ({ ...publier(l, lignes), ...suivre(l) }));
  }

  async lire(id: string): Promise<FicheMandat> {
    const tous = await this.prisma.cA.findMany({ include: AVEC_NOMBRE });
    const ligne = tous.find((l) => l.PK_UUID === id);

    if (!ligne) {
      throw new NotFoundException('Mandat introuvable');
    }

    const suivre = await this.suivi(tous);
    return {
      ...publier(ligne, tous),
      ...suivre(ligne),
      Personnes: await this.personnes(this.prisma, id),
    };
  }

  /**
   * Suivi de la déclaration de chaque mandat : composition comparée au mandat précédent (début antérieur le plus proche),
   * seul le plus récent peut être « à faire » ou « en retard ».
   */
  private async suivi(tous: LigneMandat[]) {
    const [compositions, { DroitLocal }] = await Promise.all([
      this.prisma.cA_Membres.findMany({
        where: { CA_UUID: { in: tous.map((t) => t.PK_UUID) } },
        select: {
          CA_UUID: true,
          MembreUUID: true,
          Nom: true,
          Prenom: true,
          Fonction: true,
        },
      }),
      this.parametres.lireAssociation(),
    ]);
    const cles = new Map(
      tous.map((t) => [
        t.PK_UUID,
        cleComposition(compositions.filter((c) => c.CA_UUID === t.PK_UUID)),
      ]),
    );
    const dates = tous
      .filter((t) => t.DateDebut)
      .sort((a, b) => b.DateDebut!.getTime() - a.DateDebut!.getTime());
    const maintenant = aujourdhui();

    return (ligne: LigneMandat) => {
      const precedent = ligne.DateDebut
        ? dates.find((d) => d.DateDebut! < ligne.DateDebut!)
        : undefined;
      const cle = cles.get(ligne.PK_UUID) ?? '';
      const { Etat, Echeance } = suiviDeclaration({
        DateDeclaration: jour(ligne.DateDeclaration),
        DateRecepisse: jour(ligne.DateRecepisse),
        reference: jour(ligne.DateAG ?? ligne.DateDebut),
        plusRecent: dates[0]?.PK_UUID === ligne.PK_UUID,
        inchange:
          !!precedent && cle !== '' && cle === cles.get(precedent.PK_UUID),
        droitLocal: DroitLocal,
        aujourdhui: maintenant,
      });
      return { EtatDeclaration: Etat, Echeance };
    };
  }

  /**
   * Le mandat qui précède (début antérieur le plus proche), s'il n'a pas de fin, se termine le jour où celui-ci
   * commence (demandé le 24/12/2026) : passation de pouvoir le jour de l'AG, sans chevauchement.
   */
  async creer(dto: MandatDto): Promise<FicheMandat> {
    const PK_UUID = nouvelUuid();
    const data = donnees(dto, null);
    await this.prisma.$transaction(async (tx) => {
      const precedent = await tx.cA.findFirst({
        where: { DateDebut: { lt: data.DateDebut } },
        orderBy: { DateDebut: 'desc' },
      });

      if (precedent && !precedent.DateFin) {
        await verrouiller(tx, precedent.PK_UUID);
        await tx.cA.updateMany({
          where: { PK_UUID: precedent.PK_UUID, DateFin: null },
          data: { DateFin: data.DateDebut },
        });
      }

      await tx.cA.create({ data: { PK_UUID, ...data } });
    });
    return this.lire(PK_UUID);
  }

  async modifier(id: string, dto: MandatDto): Promise<FicheMandat> {
    const actuel = await this.prisma.cA.findUnique({ where: { PK_UUID: id } });

    if (!actuel) {
      throw new NotFoundException('Mandat introuvable');
    }

    await this.prisma.cA.updateMany({
      where: { PK_UUID: id },
      data: donnees(dto, actuel),
    });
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

      // Convocations envoyées pour ce mandat : leur trace part avec lui
      const convocations = await tx.messages.findMany({
        where: { RefUUID: id },
        select: { PK_UUID: true },
      });
      await tx.destinataires.deleteMany({
        where: { MessageUUID: { in: convocations.map((m) => m.PK_UUID) } },
      });
      await tx.messages.deleteMany({ where: { RefUUID: id } });
      await tx.cA_Membres.deleteMany({ where: { CA_UUID: id } });
      await tx.cA.delete({ where: { PK_UUID: id } });
    });
  }

  /**
   * Nouveau mandat recopié du plus récent (CA_DupliquerCA) : description et personnes reprises, fin vide.
   * Il commence le jour de l'AG qui l'élit, qui est aussi sa date d'AG (décision du 24/12/2026 ; dans 4D, la date d'AG
   * d'un mandat était celle de l'AG qui le terminait). 4D prenait le mandat à la plus grande date d'AG ; ici, au début le plus récent.
   */
  async nouveau({
    DateAG,
    ClorePrecedent,
  }: NouveauMandatDto): Promise<FicheMandat> {
    const debut = jourValide(DateAG, "Date de l'AG");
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

      // Passation de pouvoir le jour de l'AG : fin de l'un et début de l'autre le même jour
      if (ClorePrecedent && !source.DateFin) {
        await tx.cA.update({
          where: { PK_UUID: source.PK_UUID },
          data: { DateFin: debut },
        });
      }

      await tx.cA.create({
        data: {
          PK_UUID,
          DateDebut: debut,
          DateAG: debut,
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

/**
 * Contrôle des dates (décision F) : fin avant début refusée, fin future permise.
 * Déclaration et récépissé : absents de la requête, inchangés ; jamais dans le futur, récépissé pas avant la déclaration.
 */
function donnees(
  dto: MandatDto,
  actuel: { DateDeclaration: Date | null; DateRecepisse: Date | null } | null,
) {
  const DateDebut = jourValide(dto.DateDebut, 'Date de début');
  const DateFin = dto.DateFin ? jourValide(dto.DateFin, 'Date de fin') : null;
  const DateAG = dto.DateAG ? jourValide(dto.DateAG, "Date d'AG") : null;
  const facultative = (
    valeur: string | null | undefined,
    avant: Date | null,
    nom: string,
  ) => (valeur === undefined ? avant : valeur ? jourValide(valeur, nom) : null);
  const DateDeclaration = facultative(
    dto.DateDeclaration,
    actuel?.DateDeclaration ?? null,
    'Date de déclaration',
  );
  const DateRecepisse = facultative(
    dto.DateRecepisse,
    actuel?.DateRecepisse ?? null,
    'Date du récépissé',
  );
  const demain = lireDate(aujourdhui())!.getTime() + 864e5;

  if (DateFin && DateFin < DateDebut) {
    throw new BadRequestException(
      'La fin du mandat ne peut pas précéder son début',
    );
  }

  if (
    (DateDeclaration && DateDeclaration.getTime() >= demain) ||
    (DateRecepisse && DateRecepisse.getTime() >= demain)
  ) {
    throw new BadRequestException(
      'Les dates de déclaration et de récépissé ne peuvent pas être dans le futur',
    );
  }

  if (DateRecepisse && !DateDeclaration) {
    throw new BadRequestException(
      'Indiquez aussi la date de la déclaration avant celle du récépissé',
    );
  }

  if (DateRecepisse && DateDeclaration && DateRecepisse < DateDeclaration) {
    throw new BadRequestException(
      'Le récépissé ne peut pas précéder la déclaration',
    );
  }

  return {
    DateDebut,
    DateFin,
    DateAG,
    Description: dto.Description ?? '',
    DateDeclaration,
    DateRecepisse,
  };
}

function jour(date: Date | null): string | null {
  return date && ecrireDate(date);
}

/**
 * Vrai si les deux mandats se chevauchent (sans fin : jusqu'à aujourd'hui et au-delà). Fin de l'un le jour du début
 * de l'autre : passation de pouvoir le jour de l'AG, pas un chevauchement (précisé le 24/12/2026).
 */
function chevauche(a: LigneMandat, b: LigneMandat): boolean {
  if (!a.DateDebut || !b.DateDebut) return false;
  const finA = a.DateFin ?? new Date(8.64e15);
  const finB = b.DateFin ?? new Date(8.64e15);
  return (
    a.DateDebut.getTime() === b.DateDebut.getTime() ||
    (a.DateDebut < finB && b.DateDebut < finA)
  );
}

function publier(ligne: LigneMandat, tous: LigneMandat[]): MandatSimple {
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
    DateDeclaration: jour(ligne.DateDeclaration),
    DateRecepisse: jour(ligne.DateRecepisse),
  };
}
