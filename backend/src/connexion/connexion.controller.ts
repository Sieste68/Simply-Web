import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { CurrentUser, Public, SignInService } from '@nestjs/authentication';
import type { UtilisateurPublic } from '../utilisateurs/utilisateurs.service';
import { UtilisateursService } from '../utilisateurs/utilisateurs.service';
import { ConditionsService } from '../licence/conditions.service';
import { ConnexionDto } from './dto/connexion.dto';
import { PremierUtilisateurDto } from './dto/premier-utilisateur.dto';
import {
  DemanderCodeDto,
  ReinitialiserMotDePasseDto,
} from './dto/mot-de-passe-oublie.dto';
import { MotDePasseOublieService } from './mot-de-passe-oublie.service';
import { TentativesService } from './tentatives.service';
import { Can } from '@nestjs/authorization';
import { PermisEnLectureSeule } from '../licence/permis-lecture-seule.decorator';

@Can.Anyone()
// Permis après l'essai sans licence (réglages, sauvegardes, documents déjà enregistrés)
@PermisEnLectureSeule()
@Controller()
export class ConnexionController {
  constructor(
    private readonly utilisateurs: UtilisateursService,
    private readonly signIn: SignInService,
    private readonly tentatives: TentativesService,
    private readonly motDePasseOublie: MotDePasseOublieService,
    private readonly conditions: ConditionsService,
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
  creerPremier(@Body() dto: PremierUtilisateurDto): Promise<UtilisateurPublic> {
    // Acceptation des conditions enregistrée avec l'utilisateur, dans la même transaction
    const { ConditionsAcceptees: _acceptees, ...fiche } = dto;
    return this.utilisateurs.creerPremier(fiche, (tx) =>
      this.conditions.accepter(tx, fiche),
    );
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

  /** Réponse identique (202) que les initiales existent ou non. */
  @Public()
  @Post('mot-de-passe-oublie')
  @HttpCode(202)
  demanderCode(@Body() dto: DemanderCodeDto): Promise<void> {
    return this.motDePasseOublie.demander(dto.Initiales);
  }

  @Public()
  @Post('mot-de-passe-oublie/valider')
  @HttpCode(204)
  reinitialiser(@Body() dto: ReinitialiserMotDePasseDto): Promise<void> {
    return this.motDePasseOublie.reinitialiser(dto);
  }

  @Get('utilisateur-courant')
  utilisateurCourant(
    @CurrentUser() utilisateur: UtilisateurPublic,
  ): UtilisateurPublic {
    return utilisateur;
  }
}
