# PA3 - Plataforma Académica Universidad Tecnológica XYZ (Backend)

Sistema backend de gestión académica desarrollado con una **arquitectura de microservicios**, diseñado para administrar estudiantes y cursos mediante APIs RESTful independientes, persistencia en MySQL con procedimientos almacenados, documentación interactiva unificada y pruebas automatizadas.

**Autor:** Olger Quispe Díaz  
**Curso:** DESARROLLO DE APLICACIONES WEB — Universidad Continental (PA3)

---

## 1. Tecnologías Utilizadas

* **Entorno y Lenguaje:** Node.js 20, TypeScript / JavaScript
* **Framework Backend:** NestJS (sobre Express.js)
* **Base de Datos:** MySQL 8.0 (patrón *Database-per-Service*, índices y Procedimientos Almacenados)
* **API Gateway:** Express.js + `http-proxy-middleware`
* **Documentación Interactiva:** OpenAPI (`@nestjs/swagger`) + RapiDoc
* **Contenedores:** Docker y Docker Compose
* **Testing:** Jest (pruebas unitarias con mocks) y Supertest (pruebas de integración/E2E)
* **Control de Versiones:** Git y GitHub (flujo con ramas y Pull Requests)

---

## 2. Arquitectura del Sistema

El sistema implementa una arquitectura desacoplada con un punto de entrada único (**API Gateway**) y bases de datos independientes por microservicio:

| Componente | Puerto | Descripción |
| :--- | :---: | :--- |
| **API Gateway** | `3000` | Centraliza el acceso y unifica la documentación en `/docs` |
| **MS Estudiantes** | `3001` | CRUD de estudiantes (documentación individual en `/docs`) |
| **MS Cursos** | `3002` | CRUD de cursos (documentación individual en `/docs`) |
| **MySQL Estudiantes** | `3307` | Base de datos `db_estudiantes` (puerto interno `3306`) |
| **MySQL Cursos** | `3308` | Base de datos `db_cursos` (puerto interno `3306`) |

Cada microservicio sigue una **arquitectura por capas**:
* `Controller`: Maneja las peticiones HTTP y códigos de estado.
* `Service`: Contiene la lógica de negocio y manejo de excepciones (`404`, `409`).
* `Repository`: Ejecuta los procedimientos almacenados (`CALL sp_...`) en MySQL.
* `DTO`: Valida los datos de entrada con `class-validator`.

---

## 3. Estructura del Proyecto

```text
universidad-xyz-backend/
├── api-gateway/                # Proxy inverso y RapiDoc unificado (Puerto 3000)
├── db/
│   ├── init-estudiantes.sql    # Tabla, índices y Stored Procedures de Estudiantes
│   └── init-cursos.sql         # Tabla, índices y Stored Procedures de Cursos
├── ms-estudiantes/             # Microservicio de Estudiantes en NestJS (Puerto 3001)
│   ├── src/
│   │   ├── config/             # Pool de conexión MySQL
│   │   └── estudiantes/        # controller, service, repository, dto, entities, spec
│   ├── test/                   # Pruebas de integración (Supertest)
│   └── Dockerfile
├── ms-cursos/                  # Microservicio de Cursos en NestJS (Puerto 3002)
│   ├── src/
│   │   ├── config/             # Pool de conexión MySQL
│   │   └── cursos/             # controller, service, repository, dto, entities, spec
│   ├── test/                   # Pruebas de integración (Supertest)
│   └── Dockerfile
├── docker-compose.yml          # Orquestación completa de los 5 contenedores
├── .gitignore
└── README.md
```

---

## 4. Cómo Levantar el Proyecto (Con Docker — Recomendado)

**Requisitos:** Tener **Docker Desktop** abierto y Git instalado.

1. Clonar el repositorio y entrar a la carpeta:
   ```bash
   git clone [https://github.com/olgerconti/universidad-xyz-backend.git](https://github.com/olgerconti/universidad-xyz-backend.git)
   cd universidad-xyz-backend
   ```

2. Construir y levantar los 5 contenedores (bases de datos, microservicios y API Gateway):
   ```bash
   docker compose up --build -d
   ```
   *(Las tablas, índices y procedimientos almacenados se crean automáticamente al iniciar).*

3. Abrir en el navegador la interfaz interactiva unificada (**RapiDoc**) del API Gateway:
   * **API Gateway (Estudiantes + Cursos):** `http://localhost:3000/docs`
   * **MS Estudiantes (directo):** `http://localhost:3001/docs`
   * **MS Cursos (directo):** `http://localhost:3002/docs`

4. Para detener los contenedores:
   ```bash
   docker compose down
   ```

---

## 5. Endpoints REST (vía API Gateway)

Base URL: `http://localhost:3000`

### Estudiantes (`/api/v1/estudiantes`)
| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `POST` | `/api/v1/estudiantes` | Registrar un nuevo estudiante |
| `GET` | `/api/v1/estudiantes` | Listar todos los estudiantes |
| `GET` | `/api/v1/estudiantes/:id` | Consultar un estudiante por ID |
| `PUT` | `/api/v1/estudiantes/:id` | Actualizar un estudiante existente |
| `DELETE` | `/api/v1/estudiantes/:id` | Eliminar un estudiante por ID |

**Ejemplo JSON (`POST`):**
```json
{
  "codigo": "EST-2026-001",
  "nombres": "Juan Carlos",
  "apellidos": "Pérez Gómez",
  "correo": "jperez@ucontinental.edu.pe",
  "carrera": "Ingeniería de Sistemas"
}
```

### Cursos (`/api/v1/cursos`)
| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `POST` | `/api/v1/cursos` | Registrar un nuevo curso |
| `GET` | `/api/v1/cursos` | Listar todos los cursos |
| `GET` | `/api/v1/cursos/:id` | Consultar un curso por ID |
| `PUT` | `/api/v1/cursos/:id` | Actualizar un curso existente |
| `DELETE` | `/api/v1/cursos/:id` | Eliminar un curso por ID |

**Ejemplo JSON (`POST`):**
```json
{
  "codigo": "CUR-2026-001",
  "nombre": "Desarrollo de Aplicaciones Web",
  "creditos": 4,
  "docente": "Ing. Christian Vega"
}
```

---

## 6. Pruebas Automatizadas (Jest y Supertest)

Cada microservicio cuenta con pruebas unitarias (con repositorios *mockeados*) y pruebas de integración HTTP (Supertest).

### Microservicio de Estudiantes
```bash
cd ms-estudiantes
npm install
npm test
npm run test:e2e
```

### Microservicio de Cursos
```bash
cd ms-cursos
npm install
npm test
npm run test:e2e
```