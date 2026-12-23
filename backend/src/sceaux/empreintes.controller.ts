import { Controller, Get, Query } from '@nestjs/common';
import { IsString, Matches } from 'class-validator';
import type { Empreinte } from './empreintes.service';
import { EmpreintesService } from './empreintes.service';
import { Can } from '@nestjs/authorization';

export class RechercheEmpreinteDto {
  /** Code imprimé : 12 chiffres hexadécimaux, tirets facultatifs, casse indifférente. */
  @IsString()
  @Matches(/^[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}$/, {
    message:
      'Code de contrôle : 12 chiffres et lettres de A à F, comme 3F9A-81C2-77D0',
  })
  code!: string;
}

/** Empreintes imprimées au bas de la liste des factures, du registre des reçus et du journal de caisse. */
@Can.Anyone()
@Controller('sceaux/empreintes')
export class EmpreintesController {
  constructor(private readonly empreintes: EmpreintesService) {}

  @Get()
  lire(): Promise<{
    Factures: Empreinte | null;
    Recus: Empreinte | null;
    Caisse: Empreinte | null;
  }> {
    return this.empreintes.lire();
  }

  @Get('recherche')
  rechercher(@Query() { code }: RechercheEmpreinteDto): Promise<Empreinte[]> {
    return this.empreintes.rechercher(code);
  }
}
