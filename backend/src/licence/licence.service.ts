import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
} from '@nestjs/common';
import type { KeyObject } from 'node:crypto';
import type { Prisma } from '../generated/prisma/client';
import { aujourdhui, ecrireDate, lireDate } from '../membres/membres.regles';
import { MessagerieService } from '../messagerie/messagerie.service';
import { ParametresService } from '../parametres/parametres.service';
import { PrismaService } from '../prisma/prisma.service';
import { versionInstallee } from '../version/version.regles';
import {
  lireClePublique,
  typeIdentifiant,
  verifierLicence,
} from './cle-licence';
import { messageCommande, preparerCommande, type Commande } from './commande';
import { EDITEUR } from './editeur';
import { TarifService } from './tarif.service';
import {
  ecarts,
  etatEssai,
  fusionnerFiches,
  JETON_CLE_PUBLIQUE,
  jourRetenu,
  serieInstallee,
  type EtatLicence,
  type FicheLicence,
} from './licence.regles';

type Lecteur = PrismaService | Prisma.TransactionClient;

/**
 * Fiche XData « Licence » : `XDate` = premier jour de l'essai, `XDateSup` = jour le plus récent vu (horloge
 * reculée sans effet), `XTexte` = clé de licence saisie, `XAlpha` = initiales de qui l'a saisie.
 * Identifiant fixe : une seule fiche, même si deux requêtes la créent en même temps.
 */
const FICHE = {
  PK_UUID: '4C4943454E4345000000000000000001',
  XNom: 'Licence',
  XType: 'Sécurité',
};

/** Réglages des reçus fiscaux, pour le numéro RNA (lu sans lancer la veille des formulaires). */
const RECUS_FISCAUX = { XNom: 'Reçus fiscaux', XType: 'Configuration' };

/** Essai, licence et lecture seule (backend/docs/ANALYSE_LICENCE.md, décisions A à D). */
@Injectable()
export class LicenceService {
  private readonly clePublique: KeyObject;

  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
    private readonly messagerie: MessagerieService,
    private readonly tarifs: TarifService,
    @Inject(JETON_CLE_PUBLIQUE) clePublique: string,
  ) {
    this.clePublique = lireClePublique(clePublique);
  }

  /** État complet, pour l'écran. */
  async etat(): Promise<EtatLicence> {
    const fiche = await this.ficheDuJour();
    const essai = etatEssai(fiche.debut, fiche.vue);
    const verification = fiche.cle ? this.verifier(fiche.cle) : null;

    if (!verification?.valable) {
      return {
        ...essai,
        Licence: null,
        Probleme: verification ? verification.message : '',
        Ecarts: [],
      };
    }

    const licence = verification.licence;
    const type = typeIdentifiant(licence.identifiant);
    const { association, rna } = await this.lireParametres();

    return {
      ...essai,
      Statut: 'licencie',
      Licence: { ...licence, TypeIdentifiant: type, Par: fiche.par },
      Probleme: '',
      Ecarts: ecarts(licence, type, {
        Nom: association.Nom,
        SIREN: association.SIREN,
        RNA: rna,
      }),
    };
  }

  /** Bon de commande : coordonnées de l'éditeur et de l'association, texte de la lettre. */
  async commande(): Promise<Commande> {
    const { association, rna } = await this.lireParametres();
    const version = versionInstallee();
    return preparerCommande(
      {
        Nom: association.Nom,
        Adresse: [
          association.Adresse1,
          association.Adresse2,
          `${association.CP} ${association.Ville}`.trim(),
        ].filter((ligne) => ligne.trim()),
        Email: association.Email,
        RNA: rna.trim().toUpperCase(),
        SIREN: association.SIREN,
      },
      version,
      serieInstallee(version),
      await this.tarifs.actuel(),
    );
  }

  /**
   * Envoie la commande à l'éditeur par la messagerie de l'association (décision G) : seulement sur action d'un
   * administrateur, jamais en arrière-plan.
   */
  async commander(evolutions: string, informee: boolean): Promise<void> {
    if (!(await this.messagerie.estReglee())) {
      throw new ConflictException(
        "La messagerie n'est pas réglée (Paramètres, Messagerie) : imprimez plutôt le bon de commande.",
      );
    }

    const commande = await this.commande();

    if (commande.Manques.length) {
      throw new BadRequestException(
        `Avant de commander, indiquez ${commande.Manques.join(' et ')}.`,
      );
    }

    await this.messagerie.envoyerUneFois(
      EDITEUR.Email,
      commande.Objet,
      messageCommande(commande, evolutions, informee),
    );
  }

  /** Association (Paramètres) et numéro RNA (Reçus fiscaux, lu sans lancer la veille des formulaires). */
  private async lireParametres() {
    const [association, recus] = await Promise.all([
      this.parametres.lireAssociation(),
      this.prisma.xData.findFirst({
        where: RECUS_FISCAUX,
        select: { XObjet: true },
      }),
    ]);
    const rna = (recus?.XObjet as { NumeroRNA?: unknown } | null)?.NumeroRNA;
    return { association, rna: typeof rna === 'string' ? rna : '' };
  }

  /** Vrai si les modifications sont refusées : essai fini et pas de licence valable. */
  async lectureSeule(): Promise<boolean> {
    const fiche = await this.ficheDuJour();

    return (
      etatEssai(fiche.debut, fiche.vue).Statut === 'lecture-seule' &&
      !(fiche.cle && this.verifier(fiche.cle).valable)
    );
  }

  /** Enregistre une clé valable (administrateur) ; une clé refusée ne remplace pas l'actuelle. */
  async enregistrer(texte: string, par: string): Promise<EtatLicence> {
    const cle = texte.replace(/\s+/g, '');
    const verification = this.verifier(cle);

    if (!verification.valable) {
      throw new BadRequestException(verification.message);
    }

    await this.ficheDuJour();
    await this.prisma.xData.update({
      where: { PK_UUID: FICHE.PK_UUID },
      data: { XTexte: cle, XAlpha: par.slice(0, 255) },
    });
    return this.etat();
  }

  /** Fiche actuelle (avant une restauration) ; null si elle n'existe pas. */
  async lireFiche(db: Lecteur = this.prisma): Promise<FicheLicence | null> {
    const fiche = await db.xData.findUnique({
      where: { PK_UUID: FICHE.PK_UUID },
    });

    if (!fiche?.XDate) return null;

    const debut = ecrireDate(fiche.XDate);
    return {
      debut,
      vue: fiche.XDateSup ? ecrireDate(fiche.XDateSup) : debut,
      cle: fiche.XTexte ?? '',
      par: fiche.XAlpha,
    };
  }

  /**
   * Après une restauration : la fiche de la sauvegarde (ou son absence) est fusionnée avec celle d'avant, pour
   * qu'une sauvegarde ancienne ne relance pas l'essai.
   */
  async apresRestauration(avant: FicheLicence | null): Promise<void> {
    const fusion = fusionnerFiches(
      avant,
      await this.lireFiche(),
      (cle) => this.verifier(cle).valable,
    );

    if (fusion) await this.ecrireFiche(fusion);
  }

  private verifier(cle: string) {
    return verifierLicence(
      cle,
      this.clePublique,
      serieInstallee(versionInstallee()),
    );
  }

  /** Fiche, créée au premier appel (début de l'essai), avec le jour retenu mis à jour. */
  private async ficheDuJour(): Promise<FicheLicence> {
    const jour = aujourdhui();
    let fiche = await this.lireFiche();

    if (!fiche) {
      await this.prisma.xData.createMany({
        data: [{ ...FICHE, XDate: lireDate(jour), XDateSup: lireDate(jour) }],
        skipDuplicates: true,
      });
      fiche = await this.lireFiche();

      if (!fiche) throw new Error('Fiche de licence introuvable');
    }

    const vue = jourRetenu(jour, fiche.vue);

    if (vue !== fiche.vue) {
      // Seulement vers l'avant, même si deux requêtes se croisent
      await this.prisma.xData.updateMany({
        where: { PK_UUID: FICHE.PK_UUID, XDateSup: { lt: lireDate(vue)! } },
        data: { XDateSup: lireDate(vue) },
      });
    }

    return { ...fiche, vue };
  }

  private async ecrireFiche(fiche: FicheLicence): Promise<void> {
    const data = {
      XDate: lireDate(fiche.debut),
      XDateSup: lireDate(fiche.vue),
      XTexte: fiche.cle || null,
      XAlpha: fiche.par,
    };
    await this.prisma.xData.upsert({
      where: { PK_UUID: FICHE.PK_UUID },
      create: { ...FICHE, ...data },
      update: data,
    });
  }
}
