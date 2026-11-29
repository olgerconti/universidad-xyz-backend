const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
app.use(cors());

const PORT = process.env.PORT || 3000;
const ESTUDIANTES_URL = process.env.ESTUDIANTES_URL || 'http://localhost:3001';
const CURSOS_URL = process.env.CURSOS_URL || 'http://localhost:3002';

// Redirige la raíz directamente a la documentación unificada
app.get('/', (req, res) => {
  res.redirect('/docs');
});

// Combina el OpenAPI de ambos microservicios en uno solo
app.get('/openapi.json', async (req, res) => {
  try {
    const [estRes, curRes] = await Promise.all([
      fetch(`${ESTUDIANTES_URL}/openapi.json`),
      fetch(`${CURSOS_URL}/openapi.json`),
    ]);

    const estDoc = await estRes.json();
    const curDoc = await curRes.json();

    // Limpia la ruta por defecto /api/v1 para que solo queden Estudiantes y Cursos
    delete estDoc.paths['/api/v1'];
    delete curDoc.paths['/api/v1'];

    const unifiedDoc = {
      openapi: '3.0.0',
      info: {
        title: 'API Gateway - Universidad Tecnológica XYZ',
        description:
          'Punto de entrada único que centraliza los microservicios de Estudiantes y Cursos.',
        version: '1.0',
      },
      servers: [{ url: `http://localhost:${PORT}`, description: 'API Gateway' }],
      tags: [
        { name: 'Estudiantes', description: 'Microservicio de Estudiantes (puerto 3001)' },
        { name: 'Cursos', description: 'Microservicio de Cursos (puerto 3002)' },
      ],
      paths: {
        ...estDoc.paths,
        ...curDoc.paths,
      },
      components: {
        schemas: {
          ...(estDoc.components?.schemas || {}),
          ...(curDoc.components?.schemas || {}),
        },
      },
    };

    res.json(unifiedDoc);
  } catch (error) {
    res.status(502).json({
      error: 'No se pudo obtener la documentación de los microservicios',
      detalle: error.message,
    });
  }
});

// Interfaz unificada con RapiDoc
app.get('/docs', (req, res) => {
  res.type('html').send(`
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>API Gateway - Universidad XYZ</title>
        <script type="module" src="https://unpkg.com/rapidoc/dist/rapidoc-min.js"></script>
      </head>
      <body>
        <rapi-doc spec-url="/openapi.json" update-route="false"></rapi-doc>
      </body>
    </html>
  `);
});

// Proxy hacia los microservicios
app.use(
  createProxyMiddleware({
    pathFilter: '/api/v1/estudiantes',
    target: ESTUDIANTES_URL,
    changeOrigin: true,
  }),
);

app.use(
  createProxyMiddleware({
    pathFilter: '/api/v1/cursos',
    target: CURSOS_URL,
    changeOrigin: true,
  }),
);

app.listen(PORT, () => {
  console.log(`API Gateway corriendo en http://localhost:${PORT}/docs`);
});