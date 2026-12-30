import {
  applyDecorators,
  type CanActivate,
  type ExecutionContext,
  Injectable,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { EN_TETE_ONGLET, type TableVerrouillable } from './verrous.regles';
import { VerrousService } from './verrous.service';

const TABLE_VERROU = 'simplyasso:table-verrou';

/** Refuse (409) la route si un autre onglet tient le verrou de la fiche `:id`. */
@Injectable()
export class VerrouGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly verrous: VerrousService,
  ) {}

  async canActivate(contexte: ExecutionContext): Promise<boolean> {
    const table = this.reflector.get<TableVerrouillable | undefined>(
      TABLE_VERROU,
      contexte.getHandler(),
    );

    if (!table) {
      return true;
    }

    const requete = contexte.switchToHttp().getRequest<{
      params: { id?: string };
      headers: Record<string, string | string[] | undefined>;
    }>();
    const onglet = requete.headers[EN_TETE_ONGLET];

    if (requete.params.id) {
      await this.verrous.exigerLibre(
        table,
        requete.params.id,
        typeof onglet === 'string' ? onglet : undefined,
      );
    }

    return true;
  }
}

/** Modification de la fiche `:id` : refusée si un autre onglet la tient verrouillée. */
export const Verrouillee = (table: TableVerrouillable) =>
  applyDecorators(SetMetadata(TABLE_VERROU, table), UseGuards(VerrouGuard));
