import { randomInt } from 'node:crypto';
import {
  BadRequestException,
  Injectable,
  Logger,
  OnModuleDestroy,
  ServiceUnavailableException,
} from '@nestjs/common';
import * as argon2 from 'argon2';
import { MessagerieService } from '../messagerie/messagerie.service';
import { PrismaService } from '../prisma/prisma.service';
import { UtilisateursService } from '../utilisateurs/utilisateurs.service';
import { ReinitialiserMotDePasseDto } from './dto/mot-de-passe-oublie.dto';

export const CODE_MINUTES = 10;
export const CODE_ESSAIS_MAX = 3;

/** Réinitialisation du mot de passe par un code envoyé à l'adresse e-mail de l'utilisateur. */
@Injectable()
export class MotDePasseOublieService implements OnModuleDestroy {
  private readonly logger = new Logger(MotDePasseOublieService.name);
  private readonly envois = new Set<Promise<void>>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly messagerie: MessagerieService,
    private readonly utilisateurs: UtilisateursService,
  ) {}

  /**
   * L'envoi se fait en arrière-plan : ni la réponse ni sa durée
   * ne révèlent si les initiales existent.
   */
  async demander(initiales: string): Promise<void> {
    if (!(await this.messagerie.estReglee())) {
      throw new ServiceUnavailableException(
        "Réinitialisation impossible : la messagerie n'est pas réglée",
      );
    }

    const envoi = this.envoyerCode(initiales)
      .catch((erreur: unknown) => {
        this.logger.error(
          `Envoi du code impossible : ${erreur instanceof Error ? erreur.message : String(erreur)}`,
        );
      })
      .finally(() => this.envois.delete(envoi));
    this.envois.add(envoi);
  }

  /** Attend la fin des envois en cours. */
  async attendreEnvois(): Promise<void> {
    await Promise.all(this.envois);
  }

  onModuleDestroy(): Promise<void> {
    return this.attendreEnvois();
  }

  /** Remplace le mot de passe, ferme toutes les sessions et lève le blocage. */
  async reinitialiser(dto: ReinitialiserMotDePasseDto): Promise<void> {
    // Avant de compter l'essai : une faute de frappe ici ne concerne pas le code
    this.utilisateurs.verifierConfirmation(dto.MotDePasse, dto.Confirmation);

    const utilisateur = await this.chercher(dto.Initiales);
    const hash = utilisateur && (await this.reserverEssai(utilisateur.PK_UUID));

    if (!utilisateur || !hash) {
      // Même durée que pour un vrai contrôle
      await argon2.hash(dto.Code);
      throw this.codeRefuse();
    }

    if (!(await argon2.verify(hash, dto.Code))) {
      throw this.codeRefuse();
    }

    const Passoire = await argon2.hash(dto.MotDePasse);

    await this.prisma.$transaction(async (tx) => {
      // Usage unique : une seule demande peut supprimer ce code
      const { count } = await tx.xCodes.deleteMany({
        where: { UtilisateurUUID: utilisateur.PK_UUID, Hash: hash },
      });

      if (count === 0) {
        throw this.codeRefuse();
      }

      await tx.xUtilisateurs.update({
        where: { PK_UUID: utilisateur.PK_UUID },
        data: { Passoire },
      });
      await tx.xSessions.deleteMany({
        where: { UtilisateurUUID: utilisateur.PK_UUID },
      });
      await tx.xTentatives.deleteMany({
        where: { Initiales: utilisateur.Initiales },
      });
    });
  }

  private async envoyerCode(initiales: string): Promise<void> {
    const utilisateur = await this.chercher(initiales);

    if (!utilisateur?.Email) {
      return;
    }

    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
    const hash = await argon2.hash(code);
    const maintenant = new Date();
    const expire = new Date(maintenant.getTime() + CODE_MINUTES * 60_000);

    // Un seul code par période : redemander un code ne redonne pas d'essais
    const cree = await this.prisma.$executeRaw`
      INSERT INTO "XCodes" AS c ("UtilisateurUUID", "Hash", "ExpireLe", "Essais")
      VALUES (${utilisateur.PK_UUID}, ${hash}, ${expire}, 0)
      ON CONFLICT ("UtilisateurUUID") DO UPDATE
        SET "Hash" = EXCLUDED."Hash", "ExpireLe" = EXCLUDED."ExpireLe", "Essais" = 0
        WHERE c."ExpireLe" <= ${maintenant}`;

    if (cree === 0) {
      return;
    }

    try {
      await this.messagerie.envoyer(
        utilisateur.Email,
        'Code de réinitialisation de votre mot de passe',
        [
          `Bonjour ${utilisateur.Prenom},`,
          '',
          `Votre code de réinitialisation est : ${code}`,
          '',
          `Il est valable ${CODE_MINUTES} minutes et ne peut servir qu'une fois.`,
          "Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.",
        ].join('\n'),
      );
    } catch (erreur) {
      // Code jamais parti : une nouvelle demande doit être possible tout de suite
      await this.prisma.xCodes.deleteMany({
        where: { UtilisateurUUID: utilisateur.PK_UUID, Hash: hash },
      });
      throw erreur;
    }
  }

  private chercher(initiales: string) {
    return this.prisma.xUtilisateurs.findFirst({
      where: { Initiales: initiales },
      select: { PK_UUID: true, Initiales: true, Prenom: true, Email: true },
    });
  }

  /** Compte l'essai avant le contrôle ; null sans code valable ou après 3 essais. */
  private async reserverEssai(id: string): Promise<string | null> {
    const lignes = await this.prisma.$queryRaw<{ Hash: string }[]>`
      UPDATE "XCodes" SET "Essais" = "Essais" + 1
      WHERE "UtilisateurUUID" = ${id}
        AND "Essais" < ${CODE_ESSAIS_MAX}
        AND "ExpireLe" > ${new Date()}
      RETURNING "Hash"`;
    return lignes[0]?.Hash ?? null;
  }

  private codeRefuse(): BadRequestException {
    return new BadRequestException('Code incorrect ou expiré');
  }
}
