import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCursoDto } from './dto/create-curso.dto';
import { UpdateCursoDto } from './dto/update-curso.dto';
import { CursosRepository } from './cursos.repository';

@Injectable()
export class CursosService {
  constructor(private readonly repository: CursosRepository) {}

  async create(createCursoDto: CreateCursoDto) {
    try {
      return await this.repository.registrar(createCursoDto);
    } catch (error: any) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('El código del curso ya está registrado');
      }
      throw error;
    }
  }

  async findAll() {
    return await this.repository.listar();
  }

  async findOne(id: number) {
    const curso = await this.repository.consultarPorId(id);
    if (!curso) {
      throw new NotFoundException(`Curso con ID ${id} no encontrado`);
    }
    return curso;
  }

  async update(id: number, updateCursoDto: UpdateCursoDto) {
    const existente = await this.findOne(id);
    const datosActualizados: CreateCursoDto = {
      codigo: updateCursoDto.codigo ?? existente.codigo,
      nombre: updateCursoDto.nombre ?? existente.nombre,
      creditos: updateCursoDto.creditos ?? existente.creditos,
      docente: updateCursoDto.docente ?? existente.docente,
    };

    try {
      await this.repository.actualizar(id, datosActualizados);
      return { id, ...datosActualizados };
    } catch (error: any) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('El código del curso ya está registrado');
      }
      throw error;
    }
  }

  async remove(id: number) {
    const eliminado = await this.repository.eliminar(id);
    if (!eliminado) {
      throw new NotFoundException(`Curso con ID ${id} no encontrado`);
    }
    return { message: `Curso con ID ${id} eliminado correctamente` };
  }
}