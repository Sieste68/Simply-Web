import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
} from '@nestjs/common';
import { CurrentUser, Public, SignInService } from '@nestjs/authentication';
import { CreerUtilisateurDto } from '../utilisateurs/dto/creer-utilisateur.dto';
import type { UtilisateurPublic } from '../utilisateurs/utilisateurs.service';
import { UtilisateursService } from '../utilisateurs/utilisateurs.service';
import { ConnexionDto } from './dto/connexion.dto';
import { TentativesService } from './tentatives.service';

@Controller()
export class ConnexionController {
  constructor(
    private readonly utilisateurs: UtilisateursService,
    private readonly signIn: SignInService,
    private readonly tentatives: TentativesService,
  ) {}

  /** Indique à l'interface si elle doit imposer la création du premier utilisateur. */
  @Public()
  @Get('premier-utilisateur')
  async premierUtilisateur(): Promise<{ necessaire: boolean }> {
    return {
      necessaire: await this.utilisateurs.premierUtilisateurNecessaire(),
    };
  }

  /** Refusé (409) dès qu'un utilisateur existe. */
  @Public()
  @Post('premier-utilisateur')
  creerPremier(@Body() dto: CreerUtilisateurDto): Promise<UtilisateurPublic> {
    return this.utilisateurs.creerPremier(dto);
  }

  /** 401 avec le nombre d'essais restants, puis 429 pendant le blocage. */
  @Public()
  @Post('connexion')
  @HttpCode(200)
  async connecter(@Body() dto: ConnexionDto): Promise<UtilisateurPublic> {
    const essaisRestants = await this.tentatives.reserver(dto.Initiales);
    const utilisateur = await this.utilisateurs.verifierIdentifiants(
      dto.Initiales,
      dto.MotDePasse,
    );

    if (!utilisateur) {
      throw this.tentatives.echec(essaisRestants);
    }

    await this.tentatives.effacer(dto.Initiales);
    await this.signIn.signIn(utilisateur.PK_UUID, { method: 'password' });
    return utilisateur;
  }

  /** Publique : se déconnecter reste possible avec une session déjà expirée. */
  @Public()
  @Post('deconnexion')
  @HttpCode(204)
  async deconnecter(): Promise<void> {
    await this.signIn.signOut();
  }

  @Get('utilisateur-courant')
  utilisateurCourant(
    @CurrentUser() utilisateur: UtilisateurPublic,
  ): UtilisateurPublic {
    return utilisateur;
  }
}
