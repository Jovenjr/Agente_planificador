# 📄 Documento de Requisitos Técnicos: Backend Multi-tenant Jurídico

---

## 1. Resumen Ejecutivo

**Problema:**  
Los despachos jurídicos necesitan una plataforma escalable y segura para gestionar clientes, casos, documentos, tareas, tiempos e invoices, con soporte multi-tenant y preparada para futuras integraciones de IA. Los sistemas actuales suelen ser monolíticos y poco flexibles para nuevas integraciones o escalabilidad.

**Solución Técnica:**  
Desarrollo de una API REST robusta basada en FastAPI (v0.110+), SQLAlchemy (v2.0+), y PostgreSQL (v15+), con arquitectura lista para microservicios, autenticación JWT, encriptación bcrypt, y validaciones estrictas. Soporte para multi-tenancy y preparado para extensiones de IA.

---

## 2. Stack Tecnológico

| Tecnología       | Versión Requerida | Justificación                                                               | Alternativas Consideradas           |
|------------------|-------------------|----------------------------------------------------------------------------|-------------------------------------|
| Python           | 3.11+             | Lenguaje robusto, soporte comunidad y ecosistema amplio                    | Node.js, Go                        |
| FastAPI          | 0.110+            | API asíncrona, validaciones automáticas, OpenAPI out-of-the-box            | Flask, Django REST Framework        |
| SQLAlchemy       | 2.0+              | ORM popular, expresivo y flexible para SQL                                  | Prisma, Tortoise ORM                |
| PostgreSQL       | 15+               | DB relacional, transacciones ACID, soporte avanzado de JSON y particiones   | MySQL, SQLite                       |
| bcrypt           | 4.0+ (py-bcrypt)  | Hashing seguro de contraseñas                                               | Argon2, scrypt                      |
| JWT              | pyjwt 2.8+        | Autenticación robusta y stateless                                           | OAuth2, Session cookies             |
| Docker           | 24+               | Contenerización y portabilidad                                              | Podman, Vagrant                     |

---

## 3. Requisitos Funcionales

### 3.1. Registro y Login de Usuario (`Lawyer`)

- **Registro:**  
  - Endpoint: `POST /lawyers/register`
  - Valida email, nombre, password fuerte.
  - Encripta contraseña con bcrypt.
  - Crea registro con índices para email único.
  - **Ejemplo de Request:**
    ```json
    {
      "email": "abogado@firma.com",
      "name": "María Pérez",
      "password": "Fuerte123!"
    }
    ```
  - **Ejemplo de Response:**
    ```json
    {
      "id": 1,
      "email": "abogado@firma.com",
      "created_at": "2024-07-01T12:34:56"
    }
    ```

- **Login:**  
  - Endpoint: `POST /lawyers/login`
  - Valida credenciales.
  - Retorna JWT válido por 24h.
  - **Ejemplo de Request:**
    ```json
    {
      "email": "abogado@firma.com",
      "password": "Fuerte123!"
    }
    ```
  - **Ejemplo de Response:**
    ```json
    {
      "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJI...",
      "token_type": "bearer"
    }
    ```

### 3.2. Gestión de Clientes, Casos, Documentos, Tareas, Tiempos, Invoices

- **Crear Caso:**  
  - Endpoint: `POST /cases/`
  - Asocia Cliente, Documentos y asigna Tareas.
  - **Ejemplo de Request:**
    ```json
    {
      "client_id": 5,
      "title": "Demanda civil",
      "description": "Nueva demanda presentada",
      "documents": [{"rutaArchivo": "docs/expediente_1.pdf"}]
    }
    ```

- **Listar Casos:**  
  - Endpoint: `GET /cases/`
  - Soporta filtros por cliente, estado, fecha.
  - **Ejemplo de Response:**
    ```json
    [
      {
        "id": 17,
        "title": "Demanda civil",
        "client_id": 5,
        "created_at": "2024-06-25"
      }
    ]
    ```

- **Subida de Documento:**  
  - Endpoint: `POST /documents/upload`
  - Guarda referencia a `rutaArchivo`.

---

## 4. Requisitos No Funcionales

- **Performance:**  
  - Respuesta endpoints POST < 200 ms  
  - Respuesta endpoints GET < 150 ms  
- **Escalabilidad:**  
  - Arquitectura monolítica inicial, preparada para microservicios.
- **Seguridad:**  
  - Contraseñas encriptadas con bcrypt (cost >= 12).
  - JWT firmado, expiración máxima 24h.
  - Limitar intentos de login: 5/min por IP.
- **Disponibilidad:**  
  - Uptime anual ≥ 99.5%
- **Mantenibilidad:**  
  - Código modular y documentado.
  - Cobertura de tests ≥ 90%
- **Auditoría:**  
  - Bitácora de accesos y cambios críticos.

---

## 5. Arquitectura y Flujos de Datos

### 5.1. Diagrama Arquitectónico (ASCII)

```
+--------------------+
|   Usuario Final    |
+--------+-----------+
         |
         v
+--------+----------+           +----------------+
|      FastAPI      +---------> |  PostgreSQL DB |
|   (API Gateway)   |           +----------------+
+--------+----------+
         |
         v
+--------+----------+
|   SQLAlchemy ORM  |
+-------------------+
         |
         v
+-------------------+
|   Almacenamiento  |
|   de Documentos   |
+-------------------+
```

### 5.2. Flujo de Registro/Login

1. Usuario envía datos → FastAPI valida → bcrypt encripta → SQLAlchemy guarda → PostgreSQL.
2. Login: verifica hash → genera JWT → responde token.

---

## 6. APIs y Endpoints

```http
POST /lawyers/register
POST /lawyers/login
GET  /cases/
POST /cases/
GET  /clients/
POST /clients/
POST /documents/upload
GET  /documents/{id}
...
```

**Ejemplo de Request:**  
`POST /cases/`
```json
{
  "client_id": 2,
  "title": "Juicio laboral",
  "description": "Reclamación de horas extras"
}
```

**Ejemplo de Response:**
```json
{
  "id": 8,
  "title": "Juicio laboral",
  "status": "open",
  "created_at": "2024-07-01"
}
```

---

## 7. Esquemas de Base de Datos

### 7.1. Lawyer

| Campo      | Tipo           | Restricciones              |
|------------|----------------|---------------------------|
| id         | INT            | PK, autoincrement         |
| email      | VARCHAR(120)   | ÚNICO, NOT NULL, INDEX    |
| name       | VARCHAR(80)    | NOT NULL                  |
| password   | VARCHAR(128)   | HASH bcrypt, NOT NULL     |
| created_at | TIMESTAMP      | DEFAULT now()             |

### 7.2. Client, Case, Document, Task, Time, Invoice

**Ejemplo: Case**
| Campo        | Tipo         | Restricciones            |
|--------------|--------------|-------------------------|
| id           | INT          | PK                      |
| client_id    | INT          | FK → Client(id)         |
| title        | VARCHAR(120) | NOT NULL                |
| description  | TEXT         |                         |
| created_at   | TIMESTAMP    | DEFAULT now()           |

---

## 8. Criterios de Aceptación

- **Registro/Login:**  
  - Solo emails válidos y contraseñas fuertes aceptadas.
  - JWT emitido correctamente tras login.
  - No se permiten duplicados de email.

- **Rendimiento:**  
  - 95% de respuestas POST < 200 ms, GET < 150 ms (medido en pruebas automatizadas).

- **Seguridad:**  
  - Contraseñas nunca en texto claro, comprobado en toda la base.
  - JWT inválido tras expiración.

- **Auditoría:**  
  - Todo acceso de login/fallo registrado.

---

## 9. Riesgos Técnicos y Mitigaciones

| Riesgo                         | Mitigación                                    |
|--------------------------------|-----------------------------------------------|
| Fuga de contraseñas            | Solo hash bcrypt, sin almacenamiento plano    |
| Escalabilidad limitada         | Modularización, separación futura por dominios|
| Exposición de endpoints        | Validaciones + autenticación JWT obligatoria  |
| Ataques de fuerza bruta        | Rate limiting y logs de acceso                |
| Corrupción de datos multi-tenant| Pruebas exhaustivas y separación lógica de datos|

---

## 10. Plan de Testing

| Tipo de Prueba           | Objetivo                                                       | Ejemplo                       |
|--------------------------|----------------------------------------------------------------|-------------------------------|
| Unitarias                | Lógica de negocio, validaciones y hashing                      | pytest para validar modelos   |
| Integración              | Flujos completos registro-login, CRUD casos/documentos         | Test client FastAPI           |
| Seguridad                | Intentos de fuerza bruta, JWT inválido                        | Pruebas con JWT manipulado    |
| Performance              | Respuestas < 200 ms en 1000 requests simultáneos               | Locust o JMeter               |
| E2E                      | Registro → login → creación de caso → subida de documento      | Cypress + API                 |
| Cobertura                | ≥ 90% líneas y ramas                                           | coverage.py                   |

---

## Notas Finales

- Consultar documentación oficial:
  - [FastAPI](https://github.com/tiangolo/fastapi)
  - [SQLAlchemy](https://github.com/sqlalchemy/sqlalchemy)
  - [PostgreSQL](https://github.com/postgres/postgres)
  - [bcrypt](https://github.com/patrickfav/bcrypt)
  - [JWT Auth](https://github.com/tymondesigns/jwt-auth)
- El sistema está preparado para futuras integraciones de IA, como análisis automático de documentos.

---

¿Requieres ejemplos de endpoints específicos, diagramas detallados o plantillas de tests? Indícalo para generarlos automáticamente con datos reales de la documentación oficial.