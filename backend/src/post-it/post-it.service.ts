import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { XData } from '../generated/prisma/client';
import { aujourdhui } from '../membres/membres.regles';
import { ParametresService } from '../parametres/parametres.service';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import type { UtilisateurPublic } from '../utilisateurs/utilisateurs.service';
import { jourLimite, quandTexte, TYPE_POST_IT } from './post-it.regles';

/** Données propres au web, dans XObjet (absentes des notes reprises de 4D). */
interface ObjetPostIt {
  /** Utilisateur qui a écrit la note : seul à pouvoir la corriger. */
  AuteurUUID?: string;
  /** Dernière correction, ISO. */
  ModifieeLe?: string;
}

export interface PostIt {
  PK_UUID: string;
  /** Nom de l'auteur au moment de l'écriture (comme 4D). */
  Auteur: string;
  /** AAAA-MM-JJ. */
  Date: string | null;
  /** « 23/12/2026 à 18:05:07 ». */
  Quand: string;
  Texte: string;
  Caduc: boolean;
  /** Plus vieille que le délai des options : hors du panneau, visible dans « Tout voir ». */
  Masquee: boolean;
  ModifieeLe: string | null;
  /** L'utilisateur connecté peut corriger le texte (auteur). */
  Modifiable: boolean;
  /** L'utilisateur connecté peut la supprimer (auteur ou administrateur). */
  Supprimable: boolean;
}

const secondesDuJour = (d: Date) =>
  d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();

/**
 * Post-it : notes partagées par tous les utilisateurs (« News » de 4D, fiches XData « MsgNews »).
 * XBool = caduque (cochée à la main), XBoolSup = archivée par 4D (traitée comme masquée).
 */
@Injectable()
export class PostItService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parametres: ParametresService,
  ) {}

  async lister(tous: boolean, connecte: UtilisateurPublic): Promise<PostIt[]> {
    const { PostItDelaiJours } = await this.parametres.lireOptions();
    const limite = jourLimite(aujourdhui(), PostItDelaiJours);
    const fiches = await this.prisma.xData.findMany({
      where: {
        XType: TYPE_POST_IT,
        ...(tous
          ? {}
          : {
              XBool: false,
              XBoolSup: false,
              XDate: { gte: new Date(limite) },
            }),
      },
      orderBy: [{ XDate: 'desc' }, { XHeure: 'desc' }],
    });

    return fiches.map((f) => this.versPostIt(f, limite, connecte));
  }

  async creer(texte: string, connecte: UtilisateurPublic): Promise<PostIt> {
    await this.exigerActifs();
    const maintenant = new Date();
    const jour = aujourdhui();
    const heure = secondesDuJour(maintenant);
    const auteur =
      `${connecte.Prenom} ${connecte.Nom}`.trim() || connecte.Initiales;
    const objet: ObjetPostIt = { AuteurUUID: connecte.PK_UUID };
    const fiche = await this.prisma.xData.create({
      data: {
        PK_UUID: nouvelUuid(),
        XType: TYPE_POST_IT,
        XNom: `News de ${auteur}`.slice(0, 255),
        XAlpha: auteur.slice(0, 255),
        XDate: new Date(jour),
        XHeure: heure,
        XTexteSup: quandTexte(jour, heure),
        XTexte: texte,
        XObjet: { ...objet },
      },
    });

    return this.versPostIt(fiche, jour, connecte);
  }

  /** Correction du texte : auteur seulement. */
  async modifier(
    id: string,
    texte: string,
    connecte: UtilisateurPublic,
  ): Promise<PostIt> {
    await this.exigerActifs();
    const fiche = await this.lire(id);
    const objet = (fiche.XObjet ?? {}) as ObjetPostIt;

    if (objet.AuteurUUID !== connecte.PK_UUID) {
      throw new ForbiddenException('Seul son auteur peut corriger une note');
    }

    const nouvelObjet: ObjetPostIt = {
      ...objet,
      ModifieeLe: new Date().toISOString(),
    };

    return this.ecrire(
      id,
      { XTexte: texte, XObjet: { ...nouvelObjet } },
      connecte,
    );
  }

  /** Caduque ou non : tout le monde (comme 4D). */
  async marquer(
    id: string,
    caduc: boolean,
    connecte: UtilisateurPublic,
  ): Promise<PostIt> {
    await this.lire(id);
    return this.ecrire(id, { XBool: caduc }, connecte);
  }

  /** Suppression : auteur ou administrateur. */
  async supprimer(id: string, connecte: UtilisateurPublic): Promise<void> {
    const fiche = await this.lire(id);

    if (!this.supprimable(fiche, connecte)) {
      throw new ForbiddenException(
        'Seuls son auteur et les administrateurs peuvent supprimer une note',
      );
    }

    await this.prisma.xData.deleteMany({
      where: { PK_UUID: id, XType: TYPE_POST_IT },
    });
  }

  private async exigerActifs(): Promise<void> {
    if (!(await this.parametres.lireOptions()).PostItActifs) {
      throw new ConflictException(
        'Les post-it sont désactivés (Paramètres, Options)',
      );
    }
  }

  private async lire(id: string): Promise<XData> {
    const fiche = await this.prisma.xData.findFirst({
      where: { PK_UUID: id, XType: TYPE_POST_IT },
    });

    if (!fiche) {
      throw new NotFoundException('Note introuvable (déjà supprimée ?)');
    }

    return fiche;
  }

  private async ecrire(
    id: string,
    data: { XTexte?: string; XBool?: boolean; XObjet?: object },
    connecte: UtilisateurPublic,
  ): Promise<PostIt> {
    const { count } = await this.prisma.xData.updateMany({
      where: { PK_UUID: id, XType: TYPE_POST_IT },
      data,
    });

    if (count === 0) {
      throw new NotFoundException('Note introuvable (déjà supprimée ?)');
    }

    const { PostItDelaiJours } = await this.parametres.lireOptions();
    return this.versPostIt(
      await this.lire(id),
      jourLimite(aujourdhui(), PostItDelaiJours),
      connecte,
    );
  }

  private supprimable(fiche: XData, connecte: UtilisateurPublic): boolean {
    const objet = (fiche.XObjet ?? {}) as ObjetPostIt;
    return connecte.Administrateur || objet.AuteurUUID === connecte.PK_UUID;
  }

  private versPostIt(
    f: XData,
    limite: string,
    connecte: UtilisateurPublic,
  ): PostIt {
    const objet = (f.XObjet ?? {}) as ObjetPostIt;
    const Date = f.XDate ? f.XDate.toISOString().slice(0, 10) : null;

    return {
      PK_UUID: f.PK_UUID,
      Auteur: f.XAlpha,
      Date,
      Quand: f.XTexteSup ?? '',
      Texte: f.XTexte ?? '',
      Caduc: f.XBool,
      Masquee: f.XBoolSup || !Date || Date < limite,
      ModifieeLe: objet.ModifieeLe ?? null,
      Modifiable: objet.AuteurUUID === connecte.PK_UUID,
      Supprimable: this.supprimable(f, connecte),
    };
  }
}
