import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateEstudianteDto } from './dto/create-estudiante.dto';
import { UpdateEstudianteDto } from './dto/update-estudiante.dto';
import { EstudiantesRepository } from './estudiantes.repository';

@Injectable()
export class EstudiantesService {
  constructor(private readonly repository: EstudiantesRepository) {}

  async create(createEstudianteDto: CreateEstudianteDto) {
    try {
      return await this.repository.registrar(createEstudianteDto);
    } catch (error: any) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('El código o correo ya está registrado');
      }
      throw error;
    }
  }

  async findAll() {
    return await this.repository.listar();
  }

  async findOne(id: number) {
    const estudiante = await this.repository.consultarPorId(id);
    if (!estudiante) {
      throw new NotFoundException(`Estudiante con ID ${id} no encontrado`);
    }
    return estudiante;
  }

  async update(id: number, updateEstudianteDto: UpdateEstudianteDto) {
    const existente = await this.findOne(id);
    const datosActualizados: CreateEstudianteDto = {
      codigo: updateEstudianteDto.codigo ?? existente.codigo,
      nombres: updateEstudianteDto.nombres ?? existente.nombres,
      apellidos: updateEstudianteDto.apellidos ?? existente.apellidos,
      correo: updateEstudianteDto.correo ?? existente.correo,
      carrera: updateEstudianteDto.carrera ?? existente.carrera,
    };

    try {
      await this.repository.actualizar(id, datosActualizados);
      return { id, ...datosActualizados };
    } catch (error: any) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('El código o correo ya está registrado');
      }
      throw error;
    }
  }

  async remove(id: number) {
    const eliminado = await this.repository.eliminar(id);
    if (!eliminado) {
      throw new NotFoundException(`Estudiante con ID ${id} no encontrado`);
    }
    return { message: `Estudiante con ID ${id} eliminado correctamente` };
  }
}