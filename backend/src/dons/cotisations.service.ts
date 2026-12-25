import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { estFige } from '../factures/caisse-facture';
import { enCentimes } from '../factures/factures.regles';
import {
  sansAnnulations,
  STATUT_PAYEE,
  ttcCentimes,
} from '../factures/reglements.regles';
import { Prisma } from '../generated/prisma/client';
import { ecrireDate } from '../membres/membres.regles';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import type { PartCotisation } from './cotisations.regles';
import { montantCotisation, partsCotisation } from './cotisations.regles';
import { numeroSuivant } from './dons.service';

/** Ce que donnerait le reçu de cotisation d'une facture ; montants en euros. */
export interface AnalyseCotisation {
  /** Part des lignes de cotisation dans le TTC de la facture. */
  Montant: number;
  /** Une part par année civile de versement : un don chacune. */
  Parts: (Omit<PartCotisation, 'Montant'> & { Montant: number })[];
  /** Part payée par le CE à la place du membre, sans reçu. */
  Exclu: number;
  /** Bloquants ; vide : les dons peuvent être préparés. */
  Problemes: string[];
  /** Dons déjà préparés depuis cette facture. */
  Dons: { PK_UUID: string; ID_Don: string; Montant: number; Recu: boolean }[];
}

const TYPE_FACTURE = 380;

/**
 * Reçu fiscal d'une cotisation sans contrepartie réelle (décisions du 25/12/2026) : la facture payée donne un
 * don en numéraire par année de versement, sans mouvement de caisse (l'argent y est déjà par les règlements).
 * Le reçu se délivre ensuite comme celui de tout don.
 */
@Injectable()
export class CotisationsService {
  constructor(private readonly prisma: PrismaService) {}

  analyser(id: string): Promise<AnalyseCotisation> {
    return this.prisma.$transaction((tx) => analyser(tx, id));
  }

  /** Crée les dons de la facture ; 409 si un problème bloque. Renvoie l'analyse, dons compris. */
  async preparer(id: string): Promise<AnalyseCotisation> {
    return this.prisma.$transaction(async (tx) => {
      // Même ordre de verrous que les règlements : facture, puis caisse
      await tx.$queryRaw`SELECT 1 FROM "Factures" WHERE "PK_UUID" = ${id} FOR UPDATE`;
      const analyse = await analyser(tx, id);

      if (analyse.Problemes.length) {
        throw new ConflictException(analyse.Problemes.join(' '));
      }

      const facture = await tx.factures.findUniqueOrThrow({
        where: { PK_UUID: id },
        select: { IDFacture: true, MembreUUID: true },
      });
      const membre = await tx.membres.findUniqueOrThrow({
        where: { PK_UUID: facture.MembreUUID! },
        include: { allAdresses: true, allContacts: true },
      });
      const adresse =
        membre.allAdresses.find((a) => a.DefautFacturation) ??
        membre.allAdresses[0];
      const mails = membre.allContacts.filter((c) => c.Nature.includes('Mail'));
      const email = (mails.find((c) => c.Principal) ?? mails[0])?.Coordonnee;
      const entreprise = membre.Entreprise !== '';
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('Dons/numero'))`;

      for (const part of analyse.Parts) {
        await tx.donateurs.create({
          data: {
            PK_UUID: nouvelUuid(),
            ID_Don: await numeroSuivant(tx),
            FactureUUID: id,
            MembreUUID: membre.PK_UUID,
            Entreprise: entreprise,
            Civilite: entreprise ? '' : membre.Civilite ? 'Monsieur' : 'Madame',
            Nom: entreprise ? membre.Entreprise : membre.Nom,
            Prenom: entreprise ? '' : membre.Prenom,
            DateDuDon: new Date(`${part.DateDuDon}T00:00:00Z`),
            Montant: part.Montant,
            cerfaDon: {
              FormeJuridique: '',
              SIREN: entreprise ? membre.SIREN : '',
              Email: email ?? '',
              Adresse1: adresse?.Adresse1 ?? '',
              Adresse2: adresse?.Adresse2 ?? '',
              CP: adresse?.CP ?? '',
              Ville: adresse?.Ville ?? '',
              Pays: adresse?.Pays || 'France',
              Nature: 'numeraire',
              // Ni don manuel, ni acte : forme « autres » (à confirmer par un comptable)
              Forme: 'autres',
              Detail: `Cotisation, facture ${facture.IDFacture}`,
              TypePaiement: part.TypePaiement,
              NumeroCheque: '',
            },
          },
        });
      }

      return analyser(tx, id);
    });
  }
}

async function analyser(
  tx: Prisma.TransactionClient,
  id: string,
): Promise<AnalyseCotisation> {
  const facture = await tx.factures.findUnique({
    where: { PK_UUID: id },
    include: {
      allLignesFactures: true,
      allReglements: { select: { PK_UUID: true } },
      allAcomptesDeduits: { select: { PK_UUID: true } },
      oneRegroupement: { select: { DateSuppression: true } },
    },
  });

  if (!facture) {
    throw new NotFoundException('Facture introuvable');
  }

  const [activites, mouvementsBruts, dons] = await Promise.all([
    tx.activites.findMany({
      where: { CotisationRecu: true },
      select: { Code: true },
    }),
    tx.caisse.findMany({
      where: {
        ReglementUUID: {
          in: [id, ...facture.allReglements.map((r) => r.PK_UUID)],
        },
      },
    }),
    tx.donateurs.findMany({
      where: { FactureUUID: id },
      orderBy: { ID_Don: 'asc' },
    }),
  ]);
  const codes = new Set(activites.map((a) => a.Code.toLowerCase()));
  const lignes = facture.allLignesFactures.map((l) => ({
    Quantite: l.Quantite,
    PrixUnitaire: enCentimes(l.MontantHT.toNumber()),
    TauxTVA: l.TauxTVA.toNumber(),
    Cotisation:
      l.CodeActivite !== '' && codes.has(l.CodeActivite.toLowerCase()),
  }));
  const cotisation = montantCotisation(lignes, ttcCentimes(facture));
  const mouvements = sansAnnulations(mouvementsBruts);
  const { Parts, Exclu } = partsCotisation(
    cotisation,
    mouvements
      .filter((m) => m.DateEmission)
      .map((m) => ({
        Date: ecrireDate(m.DateEmission!),
        Montant: enCentimes(m.MontantTTC.toNumber()),
        TypePaiement: m.TypePaiement,
      })),
  );

  const Problemes: string[] = [];

  if (facture.Type !== TYPE_FACTURE) {
    Problemes.push(
      "Seule une facture (ni avoir, ni facture d'acompte) peut donner un reçu de cotisation.",
    );
  } else if (facture.Statut !== STATUT_PAYEE) {
    Problemes.push('La facture doit être entièrement payée.');
  }

  if (facture.allAcomptesDeduits.length) {
    Problemes.push(
      "Facture qui déduit des factures d'acompte : reçu de cotisation non géré.",
    );
  }

  if (!facture.MembreUUID || facture.oneRegroupement?.DateSuppression) {
    Problemes.push('Le client de cette facture a été supprimé.');
  }

  if (cotisation === 0) {
    Problemes.push(
      "Aucune ligne de cette facture n'est une cotisation ouvrant droit à reçu fiscal (case à cocher dans l'activité).",
    );
  } else if (!Parts.length) {
    Problemes.push(
      "La cotisation a été payée par le CE (participation CE) : pas de reçu pour le membre, qui n'a rien versé lui-même.",
    );
  }

  if (mouvements.some((m) => !estFige(m))) {
    Problemes.push(
      "Des règlements de cette facture ne sont pas encore vérifiés en caisse : vérifier d'abord que l'argent est encaissé (Caisse, Vérifier).",
    );
  }

  if (dons.length) {
    Problemes.push(
      `Le reçu de cotisation est déjà préparé : don${dons.length > 1 ? 's' : ''} n° ${dons.map((d) => d.ID_Don).join(', ')}.`,
    );
  }

  return {
    Montant: cotisation / 100,
    Parts: Parts.map((p) => ({ ...p, Montant: p.Montant / 100 })),
    Exclu: Exclu / 100,
    Problemes,
    Dons: dons.map((d) => ({
      PK_UUID: d.PK_UUID,
      ID_Don: d.ID_Don,
      Montant: d.Montant.toNumber(),
      Recu: d.RecuUUID !== null,
    })),
  };
}
