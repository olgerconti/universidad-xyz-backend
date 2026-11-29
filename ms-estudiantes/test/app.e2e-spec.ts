import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { EstudiantesRepository } from './../src/estudiantes/estudiantes.repository';

describe('MS-Estudiantes API (Integración Supertest)', () => {
  let app: INestApplication;

  const mockRepo = {
    registrar: jest.fn().mockResolvedValue({
      id: 1,
      codigo: 'EST-001',
      nombres: 'Ana',
      apellidos: 'López',
      correo: 'alopez@ucontinental.edu.pe',
      carrera: 'Ingeniería de Sistemas',
    }),
    listar: jest.fn().mockResolvedValue([
      { id: 1, codigo: 'EST-001', nombres: 'Ana', apellidos: 'López', correo: 'alopez@ucontinental.edu.pe', carrera: 'Ingeniería de Sistemas' },
    ]),
    consultarPorId: jest.fn().mockImplementation((id: number) =>
      id === 1 ? Promise.resolve({ id: 1, codigo: 'EST-001', nombres: 'Ana', apellidos: 'López', correo: 'alopez@ucontinental.edu.pe', carrera: 'Ingeniería de Sistemas' }) : Promise.resolve(null),
    ),
    actualizar: jest.fn().mockResolvedValue(true),
    eliminar: jest.fn().mockResolvedValue(true),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(EstudiantesRepository)
      .useValue(mockRepo)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /api/v1/estudiantes -> 201 Created', () => {
    return request(app.getHttpServer())
      .post('/api/v1/estudiantes')
      .send({
        codigo: 'EST-001',
        nombres: 'Ana',
        apellidos: 'López',
        correo: 'alopez@ucontinental.edu.pe',
        carrera: 'Ingeniería de Sistemas',
      })
      .expect(201);
  });

  it('POST /api/v1/estudiantes -> 400 Bad Request con correo inválido', () => {
    return request(app.getHttpServer())
      .post('/api/v1/estudiantes')
      .send({ codigo: 'EST-002', nombres: 'Ana', apellidos: 'López', correo: 'no-es-correo', carrera: 'Sistemas' })
      .expect(400);
  });

  it('GET /api/v1/estudiantes -> 200 OK', () => {
    return request(app.getHttpServer()).get('/api/v1/estudiantes').expect(200);
  });

  it('GET /api/v1/estudiantes/999 -> 404 Not Found', () => {
    return request(app.getHttpServer()).get('/api/v1/estudiantes/999').expect(404);
  });

  it('DELETE /api/v1/estudiantes/1 -> 200 OK', () => {
    return request(app.getHttpServer()).delete('/api/v1/estudiantes/1').expect(200);
  });
});