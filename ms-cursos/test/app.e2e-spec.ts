import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { CursosRepository } from './../src/cursos/cursos.repository';

describe('MS-Cursos API (Integración Supertest)', () => {
  let app: INestApplication;

  const mockRepo = {
    registrar: jest.fn().mockResolvedValue({
      id: 1,
      codigo: 'CUR-001',
      nombre: 'Ingeniería Web',
      creditos: 4,
      docente: 'Ing. Christian Vega',
    }),
    listar: jest.fn().mockResolvedValue([
      { id: 1, codigo: 'CUR-001', nombre: 'Ingeniería Web', creditos: 4, docente: 'Ing. Christian Vega' },
    ]),
    consultarPorId: jest.fn().mockImplementation((id: number) =>
      id === 1 ? Promise.resolve({ id: 1, codigo: 'CUR-001', nombre: 'Ingeniería Web', creditos: 4, docente: 'Ing. Christian Vega' }) : Promise.resolve(null),
    ),
    actualizar: jest.fn().mockResolvedValue(true),
    eliminar: jest.fn().mockResolvedValue(true),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(CursosRepository)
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

  it('POST /api/v1/cursos -> 201 Created', () => {
    return request(app.getHttpServer())
      .post('/api/v1/cursos')
      .send({ codigo: 'CUR-001', nombre: 'Ingeniería Web', creditos: 4, docente: 'Ing. Christian Vega' })
      .expect(201);
  });

  it('POST /api/v1/cursos -> 400 Bad Request con créditos inválidos', () => {
    return request(app.getHttpServer())
      .post('/api/v1/cursos')
      .send({ codigo: 'CUR-002', nombre: 'Web', creditos: -5, docente: 'Docente' })
      .expect(400);
  });

  it('GET /api/v1/cursos -> 200 OK', () => {
    return request(app.getHttpServer()).get('/api/v1/cursos').expect(200);
  });

  it('GET /api/v1/cursos/999 -> 404 Not Found', () => {
    return request(app.getHttpServer()).get('/api/v1/cursos/999').expect(404);
  });

  it('DELETE /api/v1/cursos/1 -> 200 OK', () => {
    return request(app.getHttpServer()).delete('/api/v1/cursos/1').expect(200);
  });
});