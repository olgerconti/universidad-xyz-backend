import { Injectable } from '@nestjs/common';
import { pool } from '../config/database';
import { CreateEstudianteDto } from './dto/create-estudiante.dto';

@Injectable()
export class EstudiantesRepository {
  async registrar(dto: CreateEstudianteDto) {
    const [rows]: any = await pool.query(
      'CALL sp_registrar_estudiante(?, ?, ?, ?, ?)',
      [dto.codigo, dto.nombres, dto.apellidos, dto.correo, dto.carrera],
    );
    return { id: rows[0][0].id, ...dto };
  }

  async listar() {
    const [rows]: any = await pool.query('CALL sp_listar_estudiantes()');
    return rows[0];
  }

  async consultarPorId(id: number) {
    const [rows]: any = await pool.query('CALL sp_consultar_estudiante(?)', [id]);
    return rows[0][0] || null;
  }

  async actualizar(id: number, data: CreateEstudianteDto) {
    const [rows]: any = await pool.query(
      'CALL sp_actualizar_estudiante(?, ?, ?, ?, ?, ?)',
      [id, data.codigo, data.nombres, data.apellidos, data.correo, data.carrera],
    );
    return rows[0][0].affected_rows > 0;
  }

  async eliminar(id: number) {
    const [rows]: any = await pool.query('CALL sp_eliminar_estudiante(?)', [id]);
    return rows[0][0].affected_rows > 0;
  }
}