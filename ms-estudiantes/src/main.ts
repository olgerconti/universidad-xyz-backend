import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors();
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const config = new DocumentBuilder()
    .setTitle('Microservicio de Estudiantes - Universidad XYZ')
    .setDescription('API RESTful para la gestión de estudiantes')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  app.getHttpAdapter().get('/openapi.json', (req, res) => {
    res.json(document);
  });

  app.getHttpAdapter().get('/docs', (req, res) => {
    res.type('html').send(`
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>MS Estudiantes - Documentación API</title>
          <script type="module" src="https://unpkg.com/rapidoc/dist/rapidoc-min.js"></script>
        </head>
        <body>
          <rapi-doc spec-url="/openapi.json" update-route="false"></rapi-doc>
        </body>
      </html>
    `);
  });

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`MS-Estudiantes corriendo en: http://localhost:${port}/docs`);
}
bootstrap();