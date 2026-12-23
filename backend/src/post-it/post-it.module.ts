import { Module } from '@nestjs/common';
import { ParametresModule } from '../parametres/parametres.module';
import { PostItController } from './post-it.controller';
import { PostItService } from './post-it.service';

@Module({
  imports: [ParametresModule],
  controllers: [PostItController],
  providers: [PostItService],
})
export class PostItModule {}
