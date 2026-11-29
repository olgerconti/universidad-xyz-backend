import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { EstudiantesService } from './estudiantes.service';
import { EstudiantesRepository } from './estudiantes.repository';

describe('EstudiantesService (Unitarias)', () => {
  let service: EstudiantesService;
  let repository: jest.Mocked<EstudiantesRepository>;

  const mockEstudiante = {
    id: 1,
    codigo: 'EST-2026-001',
    nombres: 'Juan Carlos',
    apellidos: 'Pérez Gómez',
    correo: 'jperez@ucontinental.edu.pe',
    carrera: 'Ingeniería de Sistemas',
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
        EstudiantesService,
        { provide: EstudiantesRepository, useValue: mockRepo },
      ],
    }).compile();

    service = module.get<EstudiantesService>(EstudiantesService);
    repository = module.get(EstudiantesRepository);
  });

  it('debe registrar un estudiante correctamente', async () => {
    repository.registrar.mockResolvedValue(mockEstudiante);
    const result = await service.create(mockEstudiante);
    expect(result).toEqual(mockEstudiante);
    expect(repository.registrar).toHaveBeenCalledTimes(1);
  });

  it('debe lanzar ConflictException si el código o correo está duplicado', async () => {
    repository.registrar.mockRejectedValue({ code: 'ER_DUP_ENTRY' });
    await expect(service.create(mockEstudiante)).rejects.toThrow(ConflictException);
  });

  it('debe listar todos los estudiantes', async () => {
    repository.listar.mockResolvedValue([mockEstudiante]);
    const result = await service.findAll();
    expect(result).toHaveLength(1);
  });

  it('debe lanzar NotFoundException si el estudiante no existe', async () => {
    repository.consultarPorId.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('debe eliminar un estudiante existente', async () => {
    repository.eliminar.mockResolvedValue(true);
    const result = await service.remove(1);
    expect(result.message).toContain('eliminado correctamente');
  });
});