import { Module } from '@nestjs/common';
import { CursosService } from './cursos.service';
import { CursosController } from './cursos.controller';
import { CursosRepository } from './cursos.repository';

@Module({
  controllers: [CursosController],
  providers: [CursosService, CursosRepository],
})
export class CursosModule {}