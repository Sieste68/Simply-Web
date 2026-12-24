import { Module } from '@nestjs/common';
import { ConditionsController } from './conditions.controller';
import { ConditionsService } from './conditions.service';

/**
 * Conditions d'utilisation : module à part, sans autre dépendance que la base, car la connexion (premier
 * utilisateur) en a besoin et le module Licence dépend des paramètres, qui dépendent de la connexion.
 */
@Module({
  controllers: [ConditionsController],
  providers: [ConditionsService],
  exports: [ConditionsService],
})
export class ConditionsModule {}
