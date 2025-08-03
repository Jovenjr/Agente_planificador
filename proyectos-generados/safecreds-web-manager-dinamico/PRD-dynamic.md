```markdown
# Product Requirements Document (PRD)
## Aplicación Web para la Gestión Segura de Credenciales

---

### 1. Executive Summary

El objetivo de este proyecto es desarrollar una aplicación web moderna y segura que permita a individuos y equipos almacenar, generar, compartir y administrar credenciales (contraseñas, claves de API, etc.) de manera segura. La plataforma estará orientada a equipos y organizaciones que priorizan la soberanía de datos y buscan una solución autohospedada, siguiendo las mejores prácticas de ciberseguridad (encriptación de extremo a extremo, 2FA, auditoría de accesos, etc.), con una interfaz intuitiva, responsive y multilenguaje.

---

### 2. Problem Statement

La gestión manual y poco segura de credenciales en equipos y organizaciones genera riesgos críticos:
- Exposición de contraseñas y datos sensibles por malas prácticas o herramientas inseguras.
- Dificultad para colaborar y compartir credenciales de forma segura y controlada.
- Falta de trazabilidad y auditoría en el acceso y uso de credenciales.
- Ausencia de control sobre los datos sensibles (soberanía de datos).
- Escasa facilidad de despliegue y autohospedaje para organizaciones que lo requieren.

---

### 3. Goals and Success Metrics

**Objetivos Principales:**
- Proveer una plataforma segura y moderna para la gestión y compartición de credenciales.
- Garantizar la seguridad de la información con encriptación E2E y autenticación multifactor.
- Permitir la colaboración y el control granular sobre permisos de acceso a las credenciales.
- Facilitar el autohospedaje y la soberanía de datos.
- Cumplir con los estándares de UX/UI y accesibilidad actuales.

**Métricas de Éxito:**
- Latencia < 2 segundos en interfaz y < 500 ms en endpoints críticos.
- 0 incidentes críticos de seguridad en los primeros 12 meses.
- Soporte para al menos 1,000 usuarios concurrentes desde la fase inicial.
- Satisfacción del usuario > 85% en encuestas internas.
- Uptime ≥ 99.9% en entornos de producción.
- Tiempo de recuperación ante caídas < 5 minutos.

---

### 4. User Personas and Use Cases

**User Personas:**
- **Administradores de TI:** Buscan control total sobre la infraestructura y la seguridad.
- **Equipos de Desarrollo:** Necesitan compartir claves de API y contraseñas de servicios.
- **Usuarios Finales:** Profesionales que requieren gestionar y organizar sus contraseñas personales y laborales.
- **Organizaciones Reguladas:** Requieren cumplimiento de estándares (ISO 27001, auditorías, logs).

**Casos de Uso:**
- Guardar y organizar credenciales por categorías/proyectos.
- Generar contraseñas seguras automáticamente y asociarlas directamente a nuevas credenciales.
- Compartir credenciales de manera selectiva con usuarios o equipos, controlando permisos (lectura, edición).
- Revocar o modificar permisos de acceso en cualquier momento.
- Auditar accesos y acciones sobre las credenciales.
- Recuperar cuentas de forma segura sin comprometer la confidencialidad.
- Exportar credenciales de manera segura para uso offline.

---

### 5. Feature Requirements

**Gestión de Credenciales**
- Almacenamiento seguro (E2E, AES-256-GCM en cliente).
- Organización en carpetas/categorías personalizables.
- Búsqueda rápida y filtrado por nombre, plataforma o categoría.
- Copia rápida al portapapeles con temporizador de limpieza.

**Generación de Contraseñas**
- Generador configurable (longitud, símbolos, etc.).
- Indicador visual de fortaleza.
- Integración directa con el flujo de creación de credenciales.

**Compartición Segura**
- Compartir con usuarios/equipos registrados.
- Control granular de permisos (lectura, edición).
- Registro de actividad y auditoría detallada.
- Notificaciones por correo y en la plataforma.
- Revocación inmediata de acceso.

**Gestión de Usuarios**
- Registro con correo y contraseña maestra.
- Integración con OAuth (Google, Microsoft, etc.).
- 2FA obligatorio para acciones críticas (TOTP compatibles).
- Recuperación segura de cuentas (preguntas de seguridad, claves de recuperación).

**Seguridad y Compliance**
- Encriptación E2E (Web Crypto API, AES-256-GCM).
- JWT para sesiones (expiración 15 min, refresh tokens 24h).
- Protección contra XSS, CSRF, inyección SQL (OWASP Top 10).
- Cumplimiento de estándares de seguridad y privacidad (ISO 27001, WCAG 2.1).

**Infraestructura y Disponibilidad**
- Despliegue vía Docker Compose.
- Autohospedaje en VPS Linux o despliegue en la nube (AWS, Azure).
- Balanceo de carga y alta disponibilidad con Nginx.
- Backups automáticos y restauración fácil.
- Monitoreo con Prometheus + Grafana, alertas con Alertmanager.

**Experiencia de Usuario**
- Interfaz moderna y minimalista (React.js + Tailwind CSS).
- Responsive y compatible con navegadores y móviles.
- Soporte multilenguaje (español e inglés inicial).
- Accesibilidad (WCAG 2.1 Compliance).

---

### 6. Technical Specifications

#### Tecnologías Seleccionadas y Repositorios Oficiales (Context7/DeepWiki)

| Componente        | Tecnología            | Context7 ID / Doc Oficial                                                                                         |
|-------------------|----------------------|------------------------------------------------------------------------------------------------------------------|
| **Frontend**      | React.js, JSX, Tailwind CSS | [/reactjs/react.dev](https://github.com/reactjs/react.dev), [/context7/tailwindcss](https://github.com/context7/tailwindcss) |
| **Backend**       | Node.js, Express.js  | [/nodejs/node](https://github.com/nodejs/node), [/expressjs/express](https://github.com/expressjs/express)        |
| **Base de datos** | PostgreSQL, pgcrypto | [/postgres/postgres](https://github.com/postgres/postgres)                                                        |
| **Criptografía**  | Web Crypto API, CryptoJS, OpenSSL | [CryptoJS](https://github.com/brix/crypto-js), [OpenSSL](https://github.com/openssl/openssl)                  |
| **Autenticación** | JWT, OAuth 2.0, TOTP | [JWT](https://github.com/tymondesigns/jwt-auth), [OAuth2](https://github.com/thephpleague/oauth2-server), [OTP](https://github.com/oslo-project/otp) |
| **Infraestructura** | Docker, Docker Compose, Nginx, Let's Encrypt | [Docker](https://github.com/docker/docs), [Compose](https://github.com/docker/compose), [Nginx](https://github.com/nginx/nginx.org), [Let's Encrypt](https://github.com/letsencrypt/website) |
| **Monitoring**    | Prometheus, Grafana, Alertmanager | [Prometheus](https://github.com/prometheus/prometheus), [Grafana](https://github.com/grafana/grafana), [Alertmanager](https://github.com/prometheus/alertmanager) |
| **Testing**       | Jest, Supertest, Artillery | [Jest](https://github.com/jestjs/jest), [Supertest](https://github.com/ladjs/supertest), [Artillery](https://github.com/artilleryio/artillery) |
| **Notificaciones**| Nodemailer, AWS SES  | [Nodemailer](https://github.com/nodemailer/nodemailer), [AWS SDK](https://github.com/aws/aws-sdk-js-v3)           |

#### Arquitectura General

- **Cliente:** Aplicación React.js + Tailwind CSS, encriptación/desencriptación local (Web Crypto API), comunicación segura sobre TLS 1.3.
- **Backend:** Node.js + Express.js, APIs RESTful, JWT, OAuth 2.0, 2FA (TOTP).
- **Base de Datos:** PostgreSQL (con pgcrypto para campos sensibles).
- **Infraestructura:** Docker Compose, Nginx como proxy inverso, certificados SSL/TLS con Let's Encrypt.
- **Auditoría:** Logging exhaustivo en audit_logs (acciones, tiempos, usuarios).
- **Monitoreo:** Prometheus (métricas), Grafana (dashboards), Alertmanager (alertas).
- **Testing:** Jest (unitarias), Supertest (endpoints), Artillery (carga).

#### Esquemas de Base de Datos Completos

```sql
-- Tabla: users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL, -- bcrypt
  two_factor_secret VARCHAR(255), -- TOTP secret
  recovery_key BYTEA, -- Encriptado
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);
CREATE INDEX idx_users_email ON users(email);

-- Tabla: teams
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_team_name UNIQUE (name)
);
CREATE INDEX idx_teams_owner_id ON teams(owner_id);

-- Tabla: team_members
CREATE TABLE team_members (
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'member')),
  joined_at TIMESTAMP NOT NULL DEFAULT NOW(),
  PRIMARY KEY (team_id, user_id)
);
CREATE INDEX idx_team_members_user_id ON team_members(user_id);

-- Tabla: credentials
CREATE TABLE credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  platform VARCHAR(255) NOT NULL,
  username VARCHAR(255),
  encrypted_password BYTEA NOT NULL,
  nonce BYTEA NOT NULL,
  tag BYTEA NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_credentials_user_id ON credentials(user_id);

-- Tabla: shared_credentials
CREATE TABLE shared_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  credential_id UUID REFERENCES credentials(id) ON DELETE CASCADE,
  owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
  recipient_type VARCHAR(50) NOT NULL CHECK (recipient_type IN ('user', 'team')),
  recipient_id UUID NOT NULL,
  permissions VARCHAR(50)[] NOT NULL CHECK (permissions <@ ARRAY['read', 'edit']::VARCHAR[]),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT valid_recipient CHECK (
    (recipient_type = 'user' AND EXISTS (SELECT 1 FROM users WHERE id = recipient_id)) OR
    (recipient_type = 'team' AND EXISTS (SELECT 1 FROM teams WHERE id = recipient_id))
  )
);
CREATE INDEX idx_shared_credentials_credential_id ON shared_credentials(credential_id);
CREATE INDEX idx_shared_credentials_recipient_id ON shared_credentials(recipient_id);

-- Tabla: audit_logs
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(50) NOT NULL CHECK (action IN ('create', 'read', 'update', 'delete', 'share', 'revoke', 'access')),
  resource_type VARCHAR(50) NOT NULL CHECK (resource_type IN ('credential', 'user', 'team')),
  resource_id UUID NOT NULL,
  details JSONB,
  timestamp TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_resource_id ON audit_logs(resource_id);

-- Tabla: notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL CHECK (type IN ('share', 'revoke', 'account_update')),
  message TEXT NOT NULL,
  resource_id UUID,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);

-- Tabla: refresh_tokens
CREATE TABLE refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token BYTEA NOT NULL, -- Encriptado
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
```

#### Especificación de Endpoints API (OpenAPI 3.0)

**Endpoints Principales:**

1. **Autenticación:**
   - `POST /api/v1/auth/register` - Registro de usuario
   - `POST /api/v1/auth/login` - Login con 2FA
   - `POST /api/v1/auth/refresh` - Renovar token
   - `DELETE /api/v1/auth/revoke` - Revocar tokens
   - `POST /api/v1/auth/recover` - Recuperación de cuenta
   - `GET /api/v1/auth/oauth/{provider}` - OAuth login
   - `GET /api/v1/auth/oauth/{provider}/callback` - OAuth callback

2. **Gestión de Credenciales:**
   - `GET /api/v1/credentials` - Listar credenciales (con paginación)
   - `POST /api/v1/credentials` - Crear credencial (requiere 2FA)
   - `GET /api/v1/credentials/{id}` - Obtener credencial
   - `PUT /api/v1/credentials/{id}` - Actualizar credencial (requiere 2FA)
   - `DELETE /api/v1/credentials/{id}` - Eliminar credencial (requiere 2FA)

3. **Compartición:**
   - `POST /api/v1/share` - Compartir credencial (requiere 2FA)
   - `GET /api/v1/share` - Listar comparticiones
   - `DELETE /api/v1/share/{share_id}` - Revocar acceso (requiere 2FA)

4. **Auditoría:**
   - `GET /api/v1/audit/logs` - Listar registros de auditoría
   - `GET /api/v1/audit/logs/{resource_id}` - Auditoría de recurso específico

5. **Gestión de Equipos:**
   - `GET /api/v1/teams` - Listar equipos del usuario
   - `POST /api/v1/teams` - Crear equipo
   - `GET /api/v1/teams/{id}` - Obtener equipo
   - `PUT /api/v1/teams/{id}` - Actualizar equipo
   - `DELETE /api/v1/teams/{id}` - Eliminar equipo
   - `POST /api/v1/teams/{id}/members` - Agregar miembro
   - `DELETE /api/v1/teams/{id}/members/{user_id}` - Remover miembro

6. **Notificaciones:**
   - `GET /api/v1/notifications` - Listar notificaciones
   - `PUT /api/v1/notifications/{id}/read` - Marcar como leída

#### Manejo de Errores Estandarizado

**Formato de Error:**
```json
{
  "error": "Invalid payload",
  "code": "BAD_REQUEST",
  "details": [
    {
      "field": "platform",
      "message": "Platform is required"
    }
  ],
  "timestamp": "2025-08-01T16:48:00Z"
}
```

**Códigos de Error:**
- `400` - BAD_REQUEST: Payload inválido
- `401` - UNAUTHORIZED: Token inválido o 2FA requerido
- `403` - FORBIDDEN: Permisos insuficientes
- `404` - NOT_FOUND: Recurso no encontrado
- `429` - TOO_MANY_REQUESTS: Límite de solicitudes excedido
- `500` - INTERNAL_SERVER: Error interno del servidor

#### Seguridad

- Encriptación E2E estricta: las claves nunca llegan al servidor.
- JWT con expiración corta (15 min), refresh tokens encriptados (24h).
- TOTP obligatorio para operaciones críticas.
- Protección anti-XSS/CSRF/Inyección con librerías recomendadas.
- Cumplimiento OWASP Top 10.
- Rate limiting y protección anti-brute force.
- WAF con ModSecurity.

#### Despliegue

- Docker Compose con servicios: frontend, backend, db, nginx, prometheus, grafana.
- Balanceo de carga y failover con Nginx y PostgreSQL en replicación.
- Backups automáticos diarios y scripts de restauración.
- Configuración de alertas y monitoreo desde el día 1.
- Certificados SSL automáticos con Let's Encrypt.

---

### 7. Implementation Timeline

| Fase                       | Duración (semanas) | Entregables Clave                                       |
|----------------------------|-------------------|---------------------------------------------------------|
| Análisis y Diseño          | 4-6               | Requisitos detallados, prototipos UI, arquitectura      |
| Desarrollo (Frontend/Back) | 12-16             | Módulos principales, APIs REST, integración E2E         |
| Pruebas (QA, Seguridad)    | 4-6               | Pruebas unitarias, de integración, pentesting           |
| Despliegue y Monitoreo     | 2-4               | Infraestructura Docker, monitoreo, alertas, backups     |
| Mantenimiento y Mejoras    | Continuo          | Parches de seguridad, feedback, nuevas funcionalidades  |

---

### 8. Risk Assessment

| Riesgo                                 | Impacto        | Mitigación                                                         |
|----------------------------------------|----------------|--------------------------------------------------------------------|
| Brechas de seguridad (E2E, 2FA, JWT)  | Crítico        | Pruebas de penetración, revisión de código, auditorías externas    |
| Pérdida de datos                      | Alto           | Backups automáticos, restauración probada y documentada            |
| Baja adopción por UX/UI deficiente     | Medio          | Prototipos y pruebas de usabilidad, iteración en base a feedback   |
| Escalabilidad insuficiente             | Medio-Alto     | Pruebas de carga, arquitectura modular y balanceo de carga         |
| Cumplimiento normativo                 | Medio          | Implementar controles ISO 27001, auditoría de logs y privacidad    |
| Complejidad en despliegue/autohospedaje| Bajo-Medio     | Documentación clara, scripts automatizados, soporte comunitario    |

---

### 9. Success Criteria

- Lanzamiento de la versión 1.0 con todas las funcionalidades críticas en producción.
- Sin incidentes críticos de seguridad reportados tras 12 meses.
- Uptime operativo ≥ 99.9% desde el primer mes.
- Feedback positivo (>85%) en UX y facilidad de uso.
- Cumplimiento de métricas de rendimiento, seguridad y auditoría.
- Documentación técnica y de usuario completa y clara.
- Capacidad de escalar a más de 1,000 usuarios concurrentes sin degradación.

---

> **Referencias técnicas y documentación oficial de todas las tecnologías disponibles bajo Context7/DeepWiki. Para detalles de integración, ejemplos de código y mejores prácticas, consultar los enlaces a los repositorios indicados en la sección de especificaciones técnicas.**

```
¿Necesitas anexos técnicos, ejemplos de endpoints, o documentación de alguna tecnología específica? Puedo extraer documentación oficial y ejemplos detallados directamente de los repositorios MCP bajo demanda.
```