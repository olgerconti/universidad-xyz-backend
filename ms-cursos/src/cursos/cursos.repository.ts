import { Injectable } from '@nestjs/common';
import { pool } from '../config/database';
import { CreateCursoDto } from './dto/create-curso.dto';

@Injectable()
export class CursosRepository {
  async registrar(dto: CreateCursoDto) {
    const [rows]: any = await pool.query(
      'CALL sp_registrar_curso(?, ?, ?, ?)',
      [dto.codigo, dto.nombre, dto.creditos, dto.docente],
    );
    return { id: rows[0][0].id, ...dto };
  }

  async listar() {
    const [rows]: any = await pool.query('CALL sp_listar_cursos()');
    return rows[0];
  }

  async consultarPorId(id: number) {
    const [rows]: any = await pool.query('CALL sp_consultar_curso(?)', [id]);
    return rows[0][0] || null;
  }

  async actualizar(id: number, data: CreateCursoDto) {
    const [rows]: any = await pool.query(
      'CALL sp_actualizar_curso(?, ?, ?, ?, ?)',
      [id, data.codigo, data.nombre, data.creditos, data.docente],
    );
    return rows[0][0].affected_rows > 0;
  }

  async eliminar(id: number) {
    const [rows]: any = await pool.query('CALL sp_eliminar_curso(?)', [id]);
    return rows[0][0].affected_rows > 0;
  }
}