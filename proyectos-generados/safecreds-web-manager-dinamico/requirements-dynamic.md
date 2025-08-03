# Documento Técnico de Requisitos — Aplicación Web para Gestión Segura de Credenciales

---

## 1. Resumen Ejecutivo

**Problema Específico:**  
Equipos y usuarios individuales carecen de una herramienta segura, moderna y autohospedada para almacenar, compartir y auditar credenciales, exponiéndose a riesgos de filtraciones, ataques y mal manejo de contraseñas.

**Solución Técnica:**  
Desarrollar una aplicación web con arquitectura cliente-servidor, cifrado de extremo a extremo (AES-256-GCM), autenticación multifactor (2FA), granularidad en permisos de compartición, auditoría exhaustiva y despliegue sencillo en Docker. La solución estará alineada con los estándares OWASP Top 10, será escalable (1,000 usuarios concurrentes iniciales) y fácil de mantener.

---

## 2. Stack Tecnológico

| Componente      | Tecnología | Versión    | Justificación | Alternativas Consideradas |
|-----------------|------------|------------|---------------|--------------------------|
| Frontend        | React.js   | 18.x       | Popularidad, ecosistema, soporte JSX, integración con Web Crypto API | Vue.js, Angular |
| CSS Framework   | Tailwind CSS | 3.x     | Productividad, diseño moderno, personalizable | Material UI, Bootstrap |
| Backend         | Node.js + Express.js | Node 18.x, Express 4.x | Performance, ecosistema npm, soporte JWT, fácil integración con PostgreSQL | Django (Python), FastAPI |
| DB Relacional   | PostgreSQL + pgcrypto | PostgreSQL 14.x, pgcrypto 1.3 | Robusto, soporte de extensiones criptográficas, ACID, replicación | MongoDB, MySQL |
| Encriptación    | Web Crypto API (browser), CryptoJS (Node) | n/a, 4.x | Soporte nativo en navegador, compatibilidad multiplataforma | libsodium, OpenSSL |
| Autenticación   | JWT (jsonwebtoken), TOTP (speakeasy), OAuth 2.0 | 9.x, 2.x | Seguridad moderna, integración fácil, TOTP estándar | Auth0, Passport.js |
| Infraestructura | Docker, Docker Compose | 24.x, 1.29.x | Portabilidad, despliegue rápido, aislamiento | Kubernetes, Podman |
| Web Server      | Nginx      | 1.24.x     | Proxy inverso, TLS, balanceo de carga | Apache, Caddy |
| Testing         | Jest, Supertest, Artillery | 29.x, 6.x, 3.x | Pruebas unitarias, integración y carga | Mocha, Chai, K6 |
| Monitoring      | Prometheus, Grafana, Alertmanager | 2.x, 10.x, 0.27.x | Métricas, alertado, dashboards | Datadog, NewRelic |

**Referencias Oficiales:**  
- [React.js](https://github.com/reactjs/react.dev)  
- [Tailwind CSS](https://github.com/context7/tailwindcss)  
- [Node.js](https://github.com/nodejs/node)  
- [PostgreSQL](https://github.com/postgres/postgres)  
- [Express.js](https://github.com/expressjs/express)  
- [Docker](https://github.com/docker/docs)  
- [Nginx](https://github.com/nginx/nginx.org)  
- [Jest](https://github.com/jestjs/jest)  
- [Prometheus](https://github.com/prometheus/prometheus)  
- [Grafana](https://github.com/grafana/grafana)

---

## 3. Requisitos Funcionales

### 3.1. Casos de Uso Paso a Paso y Ejemplos

#### CU1. Registro y Autenticación con 2FA

- **Flujo:**  
  1. Usuario registra cuenta con email y contraseña maestra.
  2. Activa 2FA (QR TOTP, ej. Google Authenticator).
  3. Login requiere contraseña + código TOTP.
- **Ejemplo de Payload Login:**
  ```json
  {
    "email": "alice@example.com",
    "password": "MyS3cretPass!",
    "two_factor_code": "123456"
  }
  ```
- **Criterio de aceptación:**  
  - 100% de usuarios deben activar 2FA antes de acceder a acciones críticas.

#### CU2. Autenticación OAuth (Google/Microsoft)

- **Flujo:**
  1. Usuario selecciona "Login con Google".
  2. Redirige a Google OAuth.
  3. Usuario autoriza la aplicación.
  4. Google envía callback con código.
  5. Backend intercambia código por token y obtiene perfil.
  6. Crea/actualiza usuario en base de datos.
  7. Retorna JWT + refresh token.

- **Configuración Google OAuth:**
  ```javascript
  const passport = require("passport");
  const GoogleStrategy = require("passport-google-oauth20").Strategy;

  passport.use(
    new GoogleStrategy({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "/api/v1/auth/oauth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      const user = await db.query("SELECT * FROM users WHERE email = $1", [profile.emails[0].value]);
      if (!user.rows[0]) {
        const newUser = await db.query(
          "INSERT INTO users (id, email, created_at) VALUES (gen_random_uuid(), $1, NOW()) RETURNING *",
          [profile.emails[0].value]
        );
        return done(null, newUser.rows[0]);
      }
      done(null, user.rows[0]);
    }
  ));
  ```

#### CU3. Gestión de Credenciales

- **Flujo:**  
  1. Añadir credencial: El usuario ingresa datos (plataforma, usuario, password).
  2. El frontend genera clave con PBKDF2 y cifra `password` con AES-256-GCM (WebCrypto).
  3. Se almacena en el backend como blob cifrado.
- **Ejemplo de Payload POST:**
  ```json
  {
    "platform": "AWS",
    "username": "user@aws",
    "encrypted_password": "U2FsdGVkX1+...",
    "nonce": "abcdef1234567890",
    "tag": "ghijklmnop123456"
  }
  ```
- **Criterio de aceptación:**  
  - El backend nunca recibe ni almacena contraseñas en texto plano.

#### CU4. Compartición Segura de Credenciales

- **Flujo:**  
  1. Propietario selecciona credencial y destinatario (usuario o equipo).
  2. Define permisos ("read", "edit").
  3. Envía solicitud, backend registra en `shared_credentials` y notifica al destinatario.
- **Ejemplo Payload POST /share:**
  ```json
  {
    "credential_id": "123e4567-e89b-12d3-a456-426614174000",
    "recipient_type": "user",
    "recipient_id": "987fcdeb-12ab-34cd-5678-1234567890ab",
    "permissions": ["read"]
  }
  ```
- **Criterio de aceptación:**  
  - El destinatario debe poder visualizar la credencial compartida bajo los permisos asignados.

#### CU5. Auditoría y Revocación

- **Flujo:**  
  1. Acciones (share/revoke/access) se registran en `audit_logs`.
  2. Propietario puede listar con quién está compartida cada credencial y revocar acceso.
- **Ejemplo Response GET /audit/logs:**
  ```json
  [
    {
      "user_id": "111e2223-333a-444b-555c-666777888999",
      "action": "share",
      "resource_id": "123e4567-e89b-12d3-a456-426614174000",
      "details": { "recipient_id": "987fcdeb-12ab-34cd-5678-1234567890ab" },
      "timestamp": "2025-08-01T16:25:00Z"
    }
  ]
  ```
- **Criterio de aceptación:**  
  - El 100% de los eventos críticos deben aparecer en la auditoría en menos de 2 segundos tras ejecutarse.

#### CU6. Recuperación de Cuenta

- **Flujo:**
  1. Usuario solicita recuperación con email.
  2. Backend genera token único válido por 1 hora.
  3. Envía correo con enlace de recuperación.
  4. Usuario accede al enlace y establece nueva contraseña.
  5. Token se invalida tras uso.

- **Ejemplo Payload POST /auth/recover:**
  ```json
  {
    "email": "alice@example.com"
  }
  ```

- **Implementación:**
  ```javascript
  app.post("/auth/recover", async (req, res) => {
    const { email } = req.body;
    const user = await db.query("SELECT * FROM users WHERE email = $1", [email]);
    if (!user.rows[0]) return res.status(404).json({ error: "User not found" });
    
    const token = crypto.randomBytes(32).toString("hex");
    await db.query(
      "INSERT INTO recovery_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)",
      [user.rows[0].id, encrypt(token), new Date(Date.now() + 60 * 60 * 1000)]
    );
    
    await sendEmail(email, `Recupera tu cuenta: ${process.env.APP_URL}/reset?token=${token}`);
    res.status(200).json({ message: "Recovery email sent" });
  });
  ```

#### CU7. Notificaciones por Correo

- **Flujo:**
  1. Evento crítico (compartición, revocación).
  2. Backend inserta en cola de correos (PostgreSQL).
  3. Worker procesa cola cada minuto.
  4. Envía correo vía AWS SES.
  5. Actualiza estado en cola.

- **Configuración Nodemailer con AWS SES:**
  ```javascript
  const nodemailer = require("nodemailer");

  const transporter = nodemailer.createTransporter({
    SES: {
      ses: new AWS.SES({ region: "us-east-1" }),
      aws: AWS,
    },
    sendingRate: 10, // Límite de correos por segundo
  });

  async function sendEmail(to, message) {
    try {
      await transporter.sendMail({
        from: "no-reply@safecreds.com",
        to,
        subject: "SafeCreds Notification",
        text: message,
      });
    } catch (err) {
      console.error("Email sending failed:", err);
      // Reintentar con cola
      await db.query(
        "INSERT INTO email_queue (to, subject, body, status) VALUES ($1, $2, $3, $4)",
        [to, "SafeCreds Notification", message, "pending"]
      );
    }
  }
  ```

---

## 4. Requisitos No Funcionales

| Métrica                         | Valor |
|----------------------------------|-------|
| Latencia endpoints críticos      | POST /share: < 500ms (p95) |
| Usuarios concurrentes soportados | ≥ 1,000 iniciales |
| SLA Disponibilidad               | ≥ 99.9% anual |
| Tiempo de carga frontend         | < 2s (conexión estándar) |
| Seguridad código                 | Cumplimiento OWASP Top 10, auditoría externa anual |
| Pruebas unitarias                | Cobertura mínima: 90% líneas backend |
| Retención de logs de auditoría   | ≥ 1 año |
| Backup automático DB             | Diario, retención 30 días, restauración < 10 min |

---

## 5. Arquitectura y Flujos de Datos

### 5.1. Diagrama ASCII de Arquitectura

```
+-------------------------------+         +--------------------------+
|   Cliente (Navegador)         | HTTPS   |    VPS Linux (Docker)    |
|-------------------------------|-------->|--------------------------|
| React.js + Tailwind + WebCrypto|        | Nginx (TLS, Balanceo)    |
+-------------------------------+         |  |                        |
                                           |  +--> Backend (Node/Express)
                                           |  |    |                   |
                                           |  |    | PostgreSQL+pgcrypto|
                                           |  |    | Redis (opcional)  |
                                           |  +--> Prometheus/Grafana  |
                                           +--------------------------+
```

### 5.2. Flujo de Compartición Segura

1. **Login 2FA**  
   Usuario → POST /auth/login (JWT + TOTP) → Backend

2. **Agregar Credencial**  
   Usuario → Encriptación WebCrypto (AES-256-GCM) → POST /credentials

3. **Compartir Credencial**  
   Usuario → POST /share → Backend → `shared_credentials` → Notificación

4. **Auditoría**  
   Todas las acciones → INSERT en `audit_logs`

---

## 6. APIs y Endpoints (Ejemplos JSON)

### 6.1. Registro y Login

**POST /auth/register**
```json
{ "email": "alice@example.com", "password": "MiClaveFuerte123" }
```

**POST /auth/login**
```json
{ "email": "alice@example.com", "password": "MiClaveFuerte123", "two_factor_code": "123456" }
```

**Response:**
```json
{ "access_token": "<jwt>", "refresh_token": "<token>" }
```

**POST /auth/refresh**
```json
{ "refresh_token": "a1b2c3d4e5f6..." }
```

**Response:**
```json
{ "access_token": "new_jwt...", "refresh_token": "new_refresh_token..." }
```

### 6.2. Gestión de Credenciales

**POST /credentials**
```json
{
  "platform": "Gmail",
  "username": "user@gmail.com",
  "encrypted_password": "U2FsdGVkX1+...",
  "nonce": "abcd...",
  "tag": "xyz..."
}
```

**GET /credentials?page=1&limit=10&platform=Gmail**
```json
{
  "data": [
    {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "platform": "Gmail",
      "username": "user@gmail.com",
      "created_at": "2025-08-01T16:25:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "pages": 3
  }
}
```

### 6.3. Compartición y Auditoría

**POST /share**
```json
{
  "credential_id": "uuid-credencial",
  "recipient_type": "user",
  "recipient_id": "uuid-usuario",
  "permissions": ["read"]
}
```

**DELETE /share/:share_id**
```json
{ "message": "Access revoked successfully", "share_id": "uuid-share" }
```

**GET /audit/logs?page=1&limit=10&resource_id=uuid-credencial**
```json
[
  {
    "id": "uuid-audit",
    "user_id": "uuid",
    "action": "share",
    "resource_type": "credential",
    "resource_id": "uuid-credencial",
    "details": { "recipient_id": "uuid-usuario" },
    "timestamp": "2025-08-01T16:25:00Z"
  }
]
```

### 6.4. Gestión de Equipos

**POST /teams**
```json
{
  "name": "Equipo Desarrollo",
  "description": "Equipo de desarrolladores backend"
}
```

**POST /teams/{id}/members**
```json
{
  "user_id": "uuid-usuario",
  "role": "member"
}
```

---

## 7. Esquemas de Base de Datos

### Tabla: users

```sql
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
```

### Tabla: teams

```sql
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_team_name UNIQUE (name)
);
CREATE INDEX idx_teams_owner_id ON teams(owner_id);
```

### Tabla: team_members

```sql
CREATE TABLE team_members (
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'member')),
  joined_at TIMESTAMP NOT NULL DEFAULT NOW(),
  PRIMARY KEY (team_id, user_id)
);
CREATE INDEX idx_team_members_user_id ON team_members(user_id);
```

### Tabla: credentials

```sql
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
```

### Tabla: shared_credentials

```sql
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
```

### Tabla: audit_logs

```sql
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
```

### Tabla: notifications

```sql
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
```

### Tabla: refresh_tokens

```sql
CREATE TABLE refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token BYTEA NOT NULL, -- Encriptado
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
```

### Tabla: email_queue

```sql
CREATE TABLE email_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  to VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  status VARCHAR(50) NOT NULL CHECK (status IN ('pending', 'sent', 'failed')),
  retry_count INTEGER DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

---

## 8. Manejo de Errores Estandarizado

### 8.1. Formato de Error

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

### 8.2. Códigos de Error

| Código HTTP | Código Interno | Descripción |
|-------------|----------------|-------------|
| 400 | BAD_REQUEST | Payload inválido |
| 401 | UNAUTHORIZED | Token inválido o 2FA requerido |
| 403 | FORBIDDEN | Permisos insuficientes |
| 404 | NOT_FOUND | Recurso no encontrado |
| 429 | TOO_MANY_REQUESTS | Límite de solicitudes excedido |
| 500 | INTERNAL_SERVER | Error interno del servidor |

### 8.3. Middleware de Manejo de Errores

```javascript
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const code = err.code || "INTERNAL_SERVER";
  const errorResponse = {
    error: err.message || "Server error",
    code,
    details: err.details || [],
    timestamp: new Date().toISOString(),
  };
  res.status(status).json(errorResponse);
});
```

---

## 9. Criterios de Aceptación Medibles

| Funcionalidad             | Criterio de aceptación (medible)                                    |
|--------------------------|---------------------------------------------------------------------|
| Registro y login         | El 100% de los usuarios nuevos deben activar 2FA antes de operar.   |
| Agregado de credenciales | El backend nunca recibe contraseñas en texto plano (verificable).   |
| Compartición             | El destinatario ve la credencial en <2s tras compartir.             |
| Revocación               | Acceso revocado inmediatamente tras DELETE /share/:share_id.         |
| Auditoría                | Todas las acciones críticas logueadas en <2s (p95).                 |
| Disponibilidad           | Uptime ≥ 99.9% mensualmente (medido por Prometheus).                |
| Seguridad                | Sin vulnerabilidades críticas abiertas (OWASP Top 10).              |

---

## 10. Riesgos Técnicos y Mitigaciones

| Riesgo                                 | Mitigación                                                      |
|----------------------------------------|------------------------------------------------------------------|
| Filtración de credenciales             | Encriptación E2E; nunca texto plano en tránsito/almacenamiento   |
| Fugas de JWT/CSRF                      | Cookies HttpOnly + CSRF Tokens + exp. 15min                      |
| Escalabilidad limitada (picos de carga) | Balanceo con Nginx, caché en memoria, consultas optimizadas      |
| Pérdida de datos DB                    | Backups automáticos diarios, retención 30 días                   |
| Fallo de componente crítico            | Docker restart: always, monitoreo con Prometheus/Alertmanager    |
| Ataques XSS/SQLi/CSRF                  | Sanitización, express-validator, tokens CSRF, rate limiting      |
| Error en 2FA/TOTP                      | Bibliotecas auditadas y pruebas unitarias para flujo de login    |

---

## 11. Plan de Testing

### 11.1. Tipos de Pruebas

- **Pruebas Unitarias**:  
  - Cobertura ≥ 90% en backend (Jest).
  - Ejemplo: Verificar que el endpoint POST /credentials sólo acepte blobs cifrados.

- **Pruebas de Integración**:  
  - Supertest: flujos completos (login, agregar, compartir, revocar).
  - Ejemplo: Simular compartición y revocación, verificar acceso.

- **Pruebas de Seguridad**:  
  - Ataques XSS, CSRF, SQLi (herramientas automatizadas y manuales).
  - Verificar que el backend rechaza payloads maliciosos.

- **Pruebas de Carga**:  
  - Artillery: Simular 1,000 usuarios concurrentes en endpoints críticos.
  - Objetivo: <500ms latencia en p95.

- **Pruebas de Backup/Restore**:  
  - Validar restauración de DB en <10 minutos.

- **Pruebas de Auditoría**:  
  - Confirmar registro de 100% de acciones en audit_logs.

### 11.2. Casos de Prueba Específicos

| Endpoint | Escenario | Resultado Esperado |
|----------|-----------|-------------------|
| POST /auth/login | Login con credenciales válidas | 200 OK, JWT token |
| POST /auth/login | Login sin 2FA | 401 Unauthorized |
| POST /share | Compartir con usuario válido | 201 Created |
| POST /share | Credencial no existe | 404 Not Found |
| GET /credentials | Listar con paginación | 200 OK, 10 elementos |
| DELETE /share/:id | Revocar acceso no autorizado | 403 Forbidden |

---

## Referencias Repositorios Oficiales (MCP/Context7)

- [React.js](https://github.com/reactjs/react.dev)  
- [Tailwind CSS](https://github.com/context7/tailwindcss)  
- [Node.js](https://github.com/nodejs/node)  
- [Express.js](https://github.com/expressjs/express)  
- [PostgreSQL](https://github.com/postgres/postgres)  
- [Docker](https://github.com/docker/docs)  
- [Nginx](https://github.com/nginx/nginx.org)  
- [Jest](https://github.com/jestjs/jest)  
- [Prometheus](https://github.com/prometheus/prometheus)  
- [Grafana](https://github.com/grafana/grafana)  

---

**¿Necesitas ejemplos de código más detallados, guías de despliegue específicas o documentación sobre alguna tecnología del stack? Solicítalo y lo genero automáticamente usando las herramientas MCP.**