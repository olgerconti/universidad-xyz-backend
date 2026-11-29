import { Module } from '@nestjs/common';
import { EstudiantesService } from './estudiantes.service';
import { EstudiantesController } from './estudiantes.controller';
import { EstudiantesRepository } from './estudiantes.repository';

@Module({
  controllers: [EstudiantesController],
  providers: [EstudiantesService, EstudiantesRepository],
})
export class EstudiantesModule {}