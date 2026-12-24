import { Controller, Get } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import {
  CONDITIONS,
  VERSION_CONDITIONS,
  type SectionConditions,
} from './conditions';
import {
  ConditionsService,
  type AcceptationConditions,
} from './conditions.service';

/** Texte des conditions (public : lu avant le premier utilisateur) et acceptation enregistrée (connectés). */
@Can.Anyone()
@Controller('conditions-utilisation')
export class ConditionsController {
  constructor(private readonly conditions: ConditionsService) {}

  @Public()
  @Get()
  texte(): { Version: string; Sections: SectionConditions[] } {
    return { Version: VERSION_CONDITIONS, Sections: CONDITIONS };
  }

  @Get('acceptation')
  acceptation(): Promise<AcceptationConditions | null> {
    return this.conditions.acceptation();
  }
}
