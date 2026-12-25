import { Module } from '@nestjs/common';
import { ParametresModule } from '../parametres/parametres.module';
import { AssistantController } from './assistant.controller';
import { AssistantService } from './assistant.service';

@Module({
  imports: [ParametresModule],
  controllers: [AssistantController],
  providers: [AssistantService],
})
export class AssistantModule {}
