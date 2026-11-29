import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { CursosService } from './cursos.service';
import { CursosRepository } from './cursos.repository';

describe('CursosService (Unitarias)', () => {
  let service: CursosService;
  let repository: jest.Mocked<CursosRepository>;

  const mockCurso = {
    id: 1,
    codigo: 'CUR-2026-001',
    nombre: 'Desarrollo de Aplicaciones Web',
    creditos: 4,
    docente: 'Ing. Christian Vega',
  };

  beforeEach(async () => {
    const mockRepo = {
      registrar: jest.fn(),
      listar: jest.fn(),
      consultarPorId: jest.fn(),
      actualizar: jest.fn(),
      eliminar: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CursosService,
        { provide: CursosRepository, useValue: mockRepo },
      ],
    }).compile();

    service = module.get<CursosService>(CursosService);
    repository = module.get(CursosRepository);
  });

  it('debe registrar un curso correctamente', async () => {
    repository.registrar.mockResolvedValue(mockCurso);
    const result = await service.create(mockCurso);
    expect(result).toEqual(mockCurso);
  });

  it('debe lanzar ConflictException si el código del curso ya existe', async () => {
    repository.registrar.mockRejectedValue({ code: 'ER_DUP_ENTRY' });
    await expect(service.create(mockCurso)).rejects.toThrow(ConflictException);
  });

  it('debe listar todos los cursos', async () => {
    repository.listar.mockResolvedValue([mockCurso]);
    const result = await service.findAll();
    expect(result).toHaveLength(1);
  });

  it('debe lanzar NotFoundException si el curso no existe', async () => {
    repository.consultarPorId.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('debe eliminar un curso existente', async () => {
    repository.eliminar.mockResolvedValue(true);
    const result = await service.remove(1);
    expect(result.message).toContain('eliminado correctamente');
  });
});