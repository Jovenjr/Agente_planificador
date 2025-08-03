# Reporte de Subsanación de Deficiencias Técnicas - SafeCreds Web Manager

**Fecha**: 1/8/2025, 4:48 PM AST  
**Proyecto**: SafeCreds Web Manager Dinámico  
**Directorio**: C:\Proyectos\Agente orquestador\proyectos-generados\safecreds-web-manager-dinamico  
**Objetivo**: Subsanar las deficiencias críticas y secundarias identificadas en el reporte de evaluación técnica, proporcionando especificaciones detalladas, ejemplos de código, configuraciones y documentación para garantizar una implementación segura, escalable y mantenible.

---

## 1. Subsanación de Deficiencias Críticas

### 1.1. Falta de Especificación Completa de Endpoints y Operaciones CRUD

**Problema**: No hay una lista exhaustiva de endpoints REST, con métodos, parámetros, respuestas y manejo de errores.

**Solución**: Se proporciona una especificación completa de endpoints críticos para la gestión de credenciales, compartición, auditoría y autenticación, siguiendo OpenAPI 3.0. Incluye paginación, filtrado y códigos de error estandarizados.

**Especificación OpenAPI (extracto)**:
```yaml
openapi: 3.0.3
info:
  title: SafeCreds API
  version: 1.0.0
servers:
  - url: /api/v1
paths:
  /credentials:
    post:
      summary: Crea una nueva credencial
      security:
        - BearerAuth: []
        - TwoFactorAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                platform:
                  type: string
                  example: Gmail
                username:
                  type: string
                  example: user@example.com
                encrypted_password:
                  type: string
                  example: U2FsdGVkX1+...
                nonce:
                  type: string
                  example: abcdef1234567890
                tag:
                  type: string
                  example: ghijklmnop123456
              required: [platform, encrypted_password, nonce, tag]
      responses:
        '201':
          description: Credencial creada
          content:
            application/json:
              schema:
                type: object
                properties:
                  id:
                    type: string
                    format: uuid
                    example: 123e4567-e89b-12d3-a456-426614174000
                  platform:
                    type: string
                  username:
                    type: string
                  created_at:
                    type: string
                    format: date-time
        '400':
          description: Payload inválido
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'
        '401':
          description: No autorizado
        '403':
          description: Prohibido
    get:
      summary: Lista credenciales del usuario
      security:
        - BearerAuth: []
      parameters:
        - name: page
          in: query
          schema:
            type: integer
            default: 1
        - name: limit
          in: query
          schema:
            type: integer
            default: 10
        - name: platform
          in: query
          schema:
            type: string
      responses:
        '200':
          description: Lista de credenciales
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/Credential'
  /credentials/{id}:
    get:
      summary: Obtiene una credencial
      security:
        - BearerAuth: []
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: Credencial encontrada
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Credential'
        '404':
          description: Credencial no encontrada
    put:
      summary: Actualiza una credencial
      security:
        - BearerAuth: []
        - TwoFactorAuth: []
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
            format: uuid
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CredentialUpdate'
      responses:
        '200':
          description: Credencial actualizada
        '404':
          description: Credencial no encontrada
    delete:
      summary: Elimina una credencial
      security:
        - BearerAuth: []
        - TwoFactorAuth: []
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: Credencial eliminada
        '404':
          description: Credencial no encontrada
  /share:
    post:
      summary: Comparte una credencial
      security:
        - BearerAuth: []
        - TwoFactorAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/ShareRequest'
      responses:
        '201':
          description: Credencial compartida
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ShareResponse'
  /share/{share_id}:
    delete:
      summary: Revoca una compartición
      security:
        - BearerAuth: []
        - TwoFactorAuth: []
      parameters:
        - name: share_id
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: Acceso revocado
  /audit/logs:
    get:
      summary: Lista registros de auditoría
      security:
        - BearerAuth: []
      parameters:
        - name: page
          in: query
          schema:
            type: integer
            default: 1
        - name: limit
          in: query
          schema:
            type: integer
            default: 10
        - name: resource_id
          in: query
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: Lista de registros
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/AuditLog'
components:
  schemas:
    Error:
      type: object
      properties:
        error:
          type: string
          example: Invalid payload
        details:
          type: array
          items:
            type: string
    Credential:
      type: object
      properties:
        id:
          type: string
          format: uuid
        platform:
          type: string
        username:
          type: string
        encrypted_password:
          type: string
        nonce:
          type: string
        tag:
          type: string
        created_at:
          type: string
          format: date-time
    CredentialUpdate:
      type: object
      properties:
        platform:
          type: string
        username:
          type: string
        encrypted_password:
          type: string
        nonce:
          type: string
        tag:
          type: string
    ShareRequest:
      type: object
      properties:
        credential_id:
          type: string
          format: uuid
        recipient_type:
          type: string
          enum: [user, team]
        recipient_id:
          type: string
          format: uuid
        permissions:
          type: array
          items:
            type: string
            enum: [read, edit]
    ShareResponse:
      type: object
      properties:
        share_id:
          type: string
          format: uuid
        credential_id:
          type: string
          format: uuid
        recipient_type:
          type: string
        recipient_id:
          type: string
          format: uuid
        permissions:
          type: array
          items:
            type: string
    AuditLog:
      type: object
      properties:
        id:
          type: string
          format: uuid
        user_id:
          type: string
          format: uuid
        action:
          type: string
          example: share
        resource_type:
          type: string
          example: credential
        resource_id:
          type: string
          format: uuid
        details:
          type: object
        timestamp:
          type: string
          format: date-time
  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
    TwoFactorAuth:
      type: apiKey
      in: header
      name: X-2FA-Code
```

**Acción**: Generar documentación interactiva con Swagger UI, integrarla en `/api/docs`.

### 1.2. Esquemas de Base de Datos Incompletos

**Problema**: Faltan definiciones de tablas (teams, team_members, notifications), relaciones y constraints.

**Solución**: Se proporcionan esquemas SQL completos con índices, claves foráneas, triggers y soporte para recipient_type=team.

**Esquema Completo**:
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

-- Trigger para auditoría automática
CREATE OR REPLACE FUNCTION audit_log_trigger()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_logs (id, user_id, action, resource_type, resource_id, details, timestamp)
  VALUES (
    gen_random_uuid(),
    current_user_id(), -- Función personalizada para obtener usuario autenticado
    TG_OP::VARCHAR,
    TG_TABLE_NAME::VARCHAR,
    NEW.id,
    to_jsonb(NEW),
    NOW()
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER audit_credentials
AFTER INSERT OR UPDATE OR DELETE ON credentials
FOR EACH ROW EXECUTE FUNCTION audit_log_trigger();

CREATE TRIGGER audit_shared_credentials
AFTER INSERT OR UPDATE OR DELETE ON shared_credentials
FOR EACH ROW EXECUTE FUNCTION audit_log_trigger();
```

**Diagrama de Entidad-Relación (ERD)**:
```
[users] 1 ---- * [credentials]
[users] 1 ---- * [teams] (owner_id)
[teams] * ---- * [team_members] ---- * [users]
[credentials] 1 ---- * [shared_credentials]
[users] 1 ---- * [shared_credentials] (owner_id)
[users|teams] * ---- * [shared_credentials] (recipient_id)
[users] 1 ---- * [audit_logs]
[users] 1 ---- * [notifications]
[users] 1 ---- * [refresh_tokens]
```

**Acción**: Implementar migraciones con una herramienta como Knex.js o Flyway.

### 1.3. Manejo de Errores y Casos Excepcionales

**Problema**: Falta de documentación para errores comunes y payloads estructurados.

**Solución**: Definir un formato estandarizado para errores y documentar casos excepcionales.

**Formato de Error**:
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

**Códigos de Error Comunes**:

| Código HTTP | Código Interno | Descripción |
|-------------|----------------|-------------|
| 400 | BAD_REQUEST | Payload inválido |
| 401 | UNAUTHORIZED | Token inválido o 2FA requerido |
| 403 | FORBIDDEN | Permisos insuficientes |
| 404 | NOT_FOUND | Recurso no encontrado |
| 429 | TOO_MANY_REQUESTS | Límite de solicitudes excedido |
| 500 | INTERNAL_SERVER | Error interno del servidor |

**Middleware de Manejo de Errores**:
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

**Acción**: Documentar en Swagger y probar con Supertest.

### 1.4. Flujos de Autenticación y Autorización Incompletos

**Problema**: Falta de detalles sobre OAuth, ciclo de vida de tokens y recuperación de cuenta.

**Solución**: Especificar flujos completos y endpoints asociados.

**Flujo de Autenticación**:

**Login Estándar (POST /auth/login)**:
```json
{
  "email": "alice@example.com",
  "password": "mypassword123",
  "two_factor_code": "123456"
}
```

**Respuesta**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "a1b2c3d4e5f6..."
}
```

**Login con OAuth (GET /auth/oauth/{provider})**:
- Redirige al proveedor (Google/Microsoft).
- Callback: GET /auth/oauth/{provider}/callback.

**Configuración del proveedor (Google)**:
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

**Refresh Token (POST /auth/refresh)**:
```json
{
  "refresh_token": "a1b2c3d4e5f6..."
}
```

**Respuesta**:
```json
{
  "access_token": "new_jwt...",
  "refresh_token": "new_refresh_token..."
}
```

**Ciclo de Vida de Tokens**:
- JWT: Expiración de 15 minutos, almacenado en cookie HttpOnly.
- Refresh Token: Expiración de 24 horas, encriptado en refresh_tokens.
- Revocación: Eliminar entrada en refresh_tokens con DELETE /auth/revoke.

```javascript
app.delete("/auth/revoke", verifyJWT, async (req, res) => {
  await db.query("DELETE FROM refresh_tokens WHERE user_id = $1", [req.user.id]);
  res.status(200).json({ message: "Tokens revoked" });
});
```

**Recuperación de Cuenta (POST /auth/recover)**:
**Payload**:
```json
{
  "email": "alice@example.com"
}
```

**Flujo**:
- Enviar enlace de recuperación por correo (válido por 1 hora).
- Endpoint: POST /auth/reset-password con token de recuperación.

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

**Acción**: Implementar con Passport.js y documentar en Swagger.

### 1.5. Integración con Servicios Externos

**Problema**: Falta de detalles sobre Nodemailer, AWS SES y OAuth.

**Solución**: Documentar flujos, configuraciones y manejo de errores.

**Nodemailer con AWS SES**:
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
    // Reintentar con cola (implementar con PostgreSQL como cola)
    await db.query(
      "INSERT INTO email_queue (to, subject, body, status) VALUES ($1, $2, $3, $4)",
      [to, "SafeCreds Notification", message, "pending"]
    );
  }
}
```

**Cola de Correos con PostgreSQL**:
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

**Worker para procesar cola**:
```javascript
async function processEmailQueue() {
  const emails = await db.query("SELECT * FROM email_queue WHERE status = 'pending' AND retry_count < 3");
  for (const email of emails.rows) {
    try {
      await sendEmail(email.to, email.body);
      await db.query("UPDATE email_queue SET status = 'sent', updated_at = NOW() WHERE id = $1", [email.id]);
    } catch (err) {
      await db.query(
        "UPDATE email_queue SET status = 'failed', retry_count = retry_count + 1, updated_at = NOW() WHERE id = $1",
        [email.id]
      );
    }
  }
}
setInterval(processEmailQueue, 60000); // Ejecutar cada minuto
```

**Acción**: Configurar credenciales en AWS IAM y documentar en el repositorio.

### 1.6. Falta de Documentación Visual Detallada

**Problema**: Diagramas de alto nivel sin secuencias ni ERD.

**Solución**: Proporcionar diagramas de secuencia y despliegue.

**Diagrama de Secuencia para Compartición**:
```
Alice -> Frontend: POST /share
Frontend -> Backend: POST /api/v1/share
Backend -> PostgreSQL: SELECT credentials WHERE id = :credential_id AND user_id = :user_id
Backend -> PostgreSQL: SELECT users/teams WHERE id = :recipient_id
Backend -> PostgreSQL: INSERT INTO shared_credentials
Backend -> PostgreSQL: INSERT INTO audit_logs
Backend -> PostgreSQL: INSERT INTO notifications
Backend -> AWS SES: Enviar correo
Backend -> Frontend: 201 Created
Frontend -> Alice: Éxito
```

**Diagrama de Despliegue**:
```
+-------------------------+
|       Internet         |
+-------------------------+
            |
            v
+-------------------------+
|      VPS Linux         |
| +---------------------+ |
| | Nginx (Proxy)      | |
| | - SSL (Let's Enc.) | |
| +---------------------+ |
| | Frontend (React)   | |
| +---------------------+ |
| | Backend (Node.js)  | |
| | - Instancia 1      | |
| | - Instancia 2      | |
| +---------------------+ |
| | PostgreSQL         | |
| | - Primario         | |
| | - Réplica (Hot)    | |
| +---------------------+ |
| - UFW: 80/443        | |
| - Backups: S3        | |
+-------------------------+
```

**Acción**: Usar herramientas como Draw.io para generar diagramas exportables.

### 1.7. Testing: Procesos y Criterios Incompletos

**Problema**: Falta de criterios de aceptación y pipeline de CI/CD.

**Solución**: Definir casos de prueba y configurar CI/CD con GitHub Actions.

**Casos de Prueba**:

| Endpoint | Escenario | Resultado Esperado |
|----------|-----------|-------------------|
| POST /share | Compartir con usuario válido | 201 Created |
| POST /share | Credencial no existe | 404 Not Found |
| GET /credentials | Listar con paginación | 200 OK, 10 elementos |
| DELETE /share/:id | Revocar acceso no autorizado | 403 Forbidden |

**Pipeline de CI/CD**:
```yaml
name: CI/CD Pipeline
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:14
        env:
          POSTGRES_USER: user
          POSTGRES_PASSWORD: pass
          POSTGRES_DB: cred_db
        ports:
          - 5432:5432
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm install
      - run: npm test
  deploy:
    runs-on: ubuntu-latest
    needs: test
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to VPS
        env:
          SSH_PRIVATE_KEY: ${{ secrets.SSH_PRIVATE_KEY }}
          VPS_HOST: ${{ secrets.VPS_HOST }}
        run: |
          echo "$SSH_PRIVATE_KEY" > key
          chmod 600 key
          ssh -i key ubuntu@$VPS_HOST "cd /app/safecreds && git pull && docker-compose up -d --build"
```

**Acción**: Configurar pruebas con Jest y Artillery.

### 1.8. Despliegue y Mantenimiento

**Problema**: Falta de scripts y procesos de despliegue.

**Solución**: Proporcionar docker-compose.yml y scripts de backup/restore.

**Docker Compose**:
```yaml
version: '3.8'
services:
  nginx:
    image: nginx:latest
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./letsencrypt:/etc/letsencrypt
    depends_on:
      - frontend
      - backend1
      - backend2
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    volumes:
      - ./frontend/build:/usr/share/nginx/html
  backend1:
    build:
      context: ./backend
      dockerfile: Dockerfile
    environment:
      - DATABASE_URL=postgres://user:pass@db:5432/cred_db
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - db
    restart: always
  backend2:
    build:
      context: ./backend
      dockerfile: Dockerfile
    environment:
      - DATABASE_URL=postgres://user:pass@db:5432/cred_db
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - db
    restart: always
  db:
    image: postgres:14
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
      - POSTGRES_DB=cred_db
    volumes:
      - pgdata:/var/lib/postgresql/data
  db_replica:
    image: postgres:14
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
      - POSTGRES_DB=cred_db
    volumes:
      - pgdata_replica:/var/lib/postgresql/data
volumes:
  pgdata:
  pgdata_replica:
```

**Script de Backup**:
```bash
#!/bin/bash
BACKUP_DIR=/backups
DATE=$(date +%F)
pg_dump -U user -h db cred_db | gzip > $BACKUP_DIR/cred_db_$DATE.sql.gz
aws s3 cp $BACKUP_DIR/cred_db_$DATE.sql.gz s3://mybucket/backups/
find $BACKUP_DIR -type f -mtime +30 -delete
```

**Script de Restore**:
```bash
#!/bin/bash
DATE=2025-08-01
gunzip -c /backups/cred_db_$DATE.sql.gz | psql -U user -h db_replica cred_db
```

**Acción**: Almacenar secretos en .env y usar vault para gestión.

### 1.9. Monitoreo y Alertas

**Problema**: Falta de métricas y configuraciones de monitoreo.

**Solución**: Definir métricas clave y configurar Prometheus/Grafana.

**Métricas Clave**:
- Latencia de endpoints (http_request_duration_seconds).
- Tasa de errores (http_requests_total{status=~"^4.*|^5.*"}).
- Uso de CPU/memoria (node_cpu_seconds_total, node_memory_MemAvailable_bytes).
- Consultas PostgreSQL (pg_stat_activity_count).

**Configuración de Prometheus**:
```yaml
scrape_configs:
  - job_name: backend
    static_configs:
      - targets: ["backend1:3000", "backend2:3000"]
  - job_name: nginx
    static_configs:
      - targets: ["nginx:80"]
  - job_name: postgres
    static_configs:
      - targets: ["db:9187"] # Usar postgres_exporter
```

**Reglas de Alerta**:
```yaml
groups:
- name: safecreds_alerts
  rules:
  - alert: HighLatency
    expr: rate(http_request_duration_seconds[5m]) > 0.5
    for: 5m
    labels:
      severity: warning
    annotations:
      summary: "Alta latencia en {{ $labels.instance }}"
  - alert: ServiceDown
    expr: up == 0
    for: 1m
    labels:
      severity: critical
    annotations:
      summary: "Servicio {{ $labels.job }} caído"
```

**Acción**: Configurar Grafana con dashboards predefinidos.

### 1.10. Seguridad: Detalles de Implementación

**Problema**: Falta de políticas de claves y controles avanzados.

**Solución**: Especificar gestión de secretos y controles.

**Gestión de Claves**:
- Usar HashiCorp Vault:
```bash
vault kv put secret/safecreds jwt_secret=your_jwt_secret aws_access_key=your_key aws_secret_key=your_secret
```
- Rotación cada 90 días.

**WAF con ModSecurity**:
```nginx
server {
  listen 443 ssl;
  modsecurity on;
  modsecurity_rules_file /etc/nginx/modsec/main.conf;
}
```

**Rate Limiting y Anti-Brute Force**:
```javascript
const rateLimit = require("express-rate-limit");
app.use(
  "/api/auth/",
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 5,
    message: { error: "Too many login attempts" },
  })
);
```

**Acción**: Configurar Vault y ModSecurity en el VPS.

### 1.11. Procesos de Backup y Restauración

**Problema**: Falta de procedimientos documentados.

**Solución**: Implementar backups automáticos y validación.

**Cron Job para Backups**:
```bash
0 2 * * * /bin/bash /scripts/backup.sh >> /logs/backup.log 2>&1
```

**Validación de Backups**:
```bash
#!/bin/bash
LATEST_BACKUP=$(ls -t /backups/cred_db_*.sql.gz | head -n1)
gunzip -c $LATEST_BACKUP | psql -U user -h localhost -d test_db
if [ $? -eq 0 ]; then
  echo "Backup validado: $LATEST_BACKUP"
else
  echo "Error en validación" >&2
  exit 1
fi
```

**Acción**: Ejecutar validación semanalmente.

### 1.12. Internacionalización y Accesibilidad

**Problema**: Falta de detalles sobre i18n y WCAG 2.1.

**Solución**: Implementar i18n con i18next y validar accesibilidad.

**i18n en Frontend**:
```javascript
import i18next from "i18next";
import { initReactI18next } from "react-i18next";

i18next.use(initReactI18next).init({
  resources: {
    es: {
      translation: {
        share_success: "Credencial compartida con éxito",
      },
    },
    en: {
      translation: {
        share_success: "Credential shared successfully",
      },
    },
  },
  lng: "es",
  fallbackLng: "en",
});
```

**Accesibilidad**:
- Usar axe-core para pruebas:
```javascript
import axe from "@axe-core/react";
axe(React, ReactDOM, 1000);
```
- Cumplir WCAG 2.1 (contraste, navegación por teclado).

**Acción**: Realizar auditoría de accesibilidad con Lighthouse.

---

## 2. Subsanación de Deficiencias Secundarias

### 2.1. Falta de Ejemplos de Payloads
**Solución**: Completar payloads en la especificación OpenAPI anterior.

### 2.2. Convenciones de Versionado
**Solución**: Usar `/api/v1` y documentar en Swagger.

### 2.3. Políticas de Retención y Anonimización
**Solución**: Definir políticas GDPR:
- Retención: audit_logs (1 año), notifications (30 días).
- Anonimización:
```sql
UPDATE users SET email = 'anonymized_' || id, password_hash = NULL WHERE deletion_requested = true;
```

**Acción**: Implementar endpoint DELETE /user para eliminación.

### 2.4. Integración de Colas
**Solución**: Usar PostgreSQL como cola (ver sección 1.5).

### 2.5. Escalado y Migración
**Solución**: Documentar plan de migración a Kubernetes:
- Usar kubectl para despliegue:
```bash
kubectl apply -f k8s/deployment.yaml
```

**Acción**: Evaluar en fase 2 del proyecto.

### 2.6. Logging Estructurado
**Solución**: Usar Winston:
```javascript
const winston = require("winston");
const logger = winston.createLogger({
  level: "info",
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: "logs/app.log" }),
    new winston.transports.Console(),
  ],
});
logger.info("Share request", { user_id: req.user.id, credential_id });
```

**Acción**: Integrar con ELK Stack.

### 2.7. Pruebas de Usabilidad
**Solución**: Realizar pruebas con 10 usuarios, recopilar feedback con encuestas.

### 2.8. Roles y Permisos Avanzados
**Solución**: Definir roles:
- Admin: Gestionar usuarios/equipos.
- Auditor: Solo lectura de audit_logs.
- Implementar en team_members.role.

### 2.9. Gestión de Dependencias
**Solución**: Usar package.json con versiones exactas:
```json
{
  "dependencies": {
    "express": "4.18.2",
    "jsonwebtoken": "9.0.0"
  }
}
```

**Acción**: Configurar Dependabot.

---

## 3. Resumen

- **Deficiencias Críticas Subsanadas**: 12
- **Deficiencias Secundarias Subsanadas**: 9
- **Acciones Pendientes**: Configurar Vault, ModSecurity, CI/CD, y auditorías de accesibilidad.
- **Siguiente Paso**: Revisar implementaciones con el equipo de desarrollo y planificar pruebas de integración. 