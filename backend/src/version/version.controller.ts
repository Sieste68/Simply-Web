import { Controller, Get, Query } from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { AdministrationPolicy } from '../securite/administration.policy';
import { VersionService } from './version.service';

/** Version installée (tous) et recherche d'une nouvelle version (administrateurs). */
@Can.Anyone()
@Controller('version')
export class VersionController {
  constructor(private readonly version: VersionService) {}

  @Get()
  etat() {
    return this.version.etat();
  }

  /** Lit le registre public au plus une fois par jour ; `forcer=oui` : tout de suite. */
  @Can(AdministrationPolicy, 'administrer')
  @Get('nouvelle')
  nouvelle(@Query('forcer') forcer?: string) {
    return this.version.verifier(forcer === 'oui');
  }
}
