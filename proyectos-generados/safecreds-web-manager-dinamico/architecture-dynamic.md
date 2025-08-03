```markdown
# Documento Técnico de Arquitectura  
**Aplicación Web para Gestión Segura de Credenciales**

---

## 1. Visión arquitectónica general

La aplicación es una solución web moderna y segura orientada a equipos y usuarios individuales para la gestión, generación, compartición y auditoría de credenciales sensibles (contraseñas, claves de API, etc.). Está diseñada bajo principios de seguridad Zero Trust, encriptación de extremo a extremo, autohospedaje y escalabilidad. La arquitectura está basada en microservicios desacoplados, contenedores Docker y patrones de seguridad recomendados por OWASP.

**Tecnologías clave:**
- **Frontend:** React.js (JSX), Tailwind CSS, Web Crypto API
- **Backend:** Node.js + Express.js (opcional: Django/Python)
- **Base de datos:** PostgreSQL (+ pgcrypto)
- **Infraestructura:** Docker, Docker Compose, Nginx, LetsEncrypt
- **Seguridad:** JWT, OAuth 2.0, 2FA (TOTP), OpenSSL
- **Auditoría y monitoreo:** ELK Stack, Prometheus, Grafana, Alertmanager
- **Notificaciones:** Nodemailer, colas asíncronas (BullMQ/Redis)
- **Pruebas:** Jest, Supertest, Artillery

---

## 2. Diagramas de componentes (en texto/ASCII)

```
+-------------------------------+
|      Cliente (Navegador)      |
|-------------------------------|
| Frontend: React.js + Tailwind |
| - Encriptación: Web Crypto API|
+-------------------------------+
               |
          HTTPS (TLS 1.3)
               |
+-------------------------------+
|      VPS Linux (Docker)       |
|-------------------------------|
| [Nginx] Proxy inverso, TLS    |
|-------------------------------|
| [Frontend] Nginx + React      |
| [Backend] Node.js + Express   |
| [DB] PostgreSQL (pgcrypto)    |
| [Cola] Redis (opcional)       |
|-------------------------------|
| Firewall, SSL, WAF, Backups   |
+-------------------------------+
```

**Componentes clave:**
- **Frontend:** Interfaz de usuario, cifrado/desencriptado local, lógica UX
- **Backend:** API REST, lógica de negocio, verificación de permisos, auditoría, orquestación de notificaciones
- **DB:** Almacenamiento cifrado, registros de auditoría, relaciones de compartición
- **Infra:** Orquestación, seguridad perimetral, balanceo, failover, monitoreo

---

## 3. Diagramas de Secuencia Detallados

### 3.1. Flujo de Compartición Segura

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

### 3.2. Flujo de Autenticación con 2FA

```
Usuario -> Frontend: Login (email + password)
Frontend -> Backend: POST /api/v1/auth/login
Backend -> PostgreSQL: SELECT user WHERE email = :email
Backend -> Frontend: 200 OK (requiere 2FA)
Frontend -> Usuario: Solicitar código TOTP
Usuario -> Frontend: Código TOTP
Frontend -> Backend: POST /api/v1/auth/login (con 2FA)
Backend -> PostgreSQL: Verificar TOTP
Backend -> Frontend: 200 OK (JWT + refresh token)
Frontend -> Usuario: Login exitoso
```

### 3.3. Flujo de OAuth (Google)

```
Usuario -> Frontend: Login con Google
Frontend -> Backend: GET /api/v1/auth/oauth/google
Backend -> Google: Redirigir a OAuth
Google -> Usuario: Autorización
Google -> Backend: Callback con code
Backend -> Google: Exchange code por token
Backend -> Google: Obtener perfil de usuario
Backend -> PostgreSQL: INSERT/UPDATE user
Backend -> Frontend: 200 OK (JWT + refresh token)
Frontend -> Usuario: Login exitoso
```

---

## 4. Diagrama de Despliegue Completo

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
| | - WAF (ModSecurity)| |
| | - Rate Limiting    | |
| +---------------------+ |
| | Frontend (React)   | |
| | - Build estático   | |
| +---------------------+ |
| | Backend (Node.js)  | |
| | - Instancia 1      | |
| | - Instancia 2      | |
| | - Load Balancer    | |
| +---------------------+ |
| | PostgreSQL         | |
| | - Primario         | |
| | - Réplica (Hot)    | |
| | - pgcrypto         | |
| +---------------------+ |
| | Prometheus         | |
| | - Métricas         | |
| +---------------------+ |
| | Grafana            | |
| | - Dashboards       | |
| +---------------------+ |
| | Alertmanager       | |
| | - Alertas          | |
| +---------------------+ |
| - UFW: 80/443        | |
| - Backups: S3        | |
| - Vault: Secretos    | |
+-------------------------+
```

---

## 5. Justificación de decisiones técnicas

- **Zero Trust y cifrado extremo a extremo:** Las credenciales nunca son almacenadas en texto plano ni enviadas sin cifrado. La clave de cifrado se deriva de la contraseña maestra, nunca llega al servidor.
- **React + Tailwind:** Permite construir UIs modernas, reactivas y accesibles rápidamente, siguiendo Material Design y soporte para dark mode.
- **Node.js/Express:** Framework robusto y minimalista, con gran ecosistema para seguridad, middleware y pruebas.
- **PostgreSQL + pgcrypto:** Solidez, escalabilidad y funciones de cifrado a nivel de base de datos para metadatos.
- **JWT + OAuth + 2FA:** Autenticación segura, sesiones cortas, integración con proveedores externos y protección de acciones críticas.
- **Docker & Compose:** Facilita despliegue, portabilidad, pruebas y escalabilidad horizontal.
- **Nginx + LetsEncrypt:** Servidor seguro, balanceo de carga, automatización de certificados SSL.
- **OWASP y WAF:** Protección activa contra amenazas comunes.
- **Pruebas y monitoreo integrados:** Permite calidad continua, resiliencia y rápida respuesta ante incidentes.

---

## 6. Patrones de diseño aplicables

- **Microservicios desacoplados:** Separación de frontend, backend, DB y servicios auxiliares.
- **Gateway API (Nginx):** Unifica y protege el acceso a los servicios.
- **CQRS (Command Query Responsibility Segregation):** Separación clara entre comandos (modificación de datos) y consultas (lectura de datos).
- **Cache Aside:** Permisos y sesiones pueden ser cacheados en Redis o en memoria para minimizar latencia.
- **Event Sourcing para auditoría:** Todas las acciones quedan registradas (audit_logs), permitiendo trazabilidad total.
- **Circuit Breaker/Bulkhead:** Aísla fallos de servicios auxiliares (colapso de notificaciones no afecta la funcionalidad principal).
- **Factory/Builder:** Para construcción segura de objetos de credencial en frontend.

---

## 7. Consideraciones de escalabilidad

- **Escalado horizontal:** Backends stateless (Node.js) permiten múltiples réplicas; Nginx distribuye carga.
- **DB optimizada:** Uso de índices en columnas de búsqueda, particionado de logs de auditoría, hot standby y replicación.
- **Cacheo selectivo:** Permisos y sesiones pueden ser cacheados (TTL corto) en memoria o Redis.
- **Balanceo de carga:** Nginx con política least_conn, health checks automáticos.
- **Desacople de notificaciones:** Uso de colas (BullMQ) permite procesar notificaciones y correos asíncronamente.
- **Backups y disaster recovery:** Backups diarios, retención de 30 días, restauración automatizada.
- **Monitoreo y alertas:** Prometheus/Grafana/Alertmanager para métricas, latencias, errores y alertas automáticas.
- **SLA:** Uptime objetivo 99.9%, failover automático para DB.

---

## 8. Flujos de datos principales

### 8.1. Almacenamiento Seguro de Credenciales
1. Usuario ingresa credencial en frontend.
2. Frontend deriva clave con PBKDF2 usando contraseña maestra.
3. Credencial es cifrada localmente (Web Crypto API, AES-256-GCM).
4. Payload cifrado se envía vía HTTPS a backend (/credentials).
5. Backend valida JWT, almacena blob cifrado en PostgreSQL.

### 8.2. Recuperación/Visualización de Credenciales
1. Usuario solicita credencial (GET /credentials/:id).
2. Backend valida JWT, retorna blob cifrado.
3. Frontend descifra con clave derivada localmente.

### 8.3. Compartición Segura
1. Usuario selecciona credencial, elige destinatario y permisos.
2. Frontend envía POST /share con IDs y permisos.
3. Backend valida JWT, 2FA, existencia de credencial y destinatario.
4. Se inserta registro en shared_credentials y audit_logs.
5. Notificación al destinatario vía correo (Nodemailer) y/o in-app.
6. Destinatario accede a la credencial según permisos.

### 8.4. Revocación de Acceso
1. Propietario envía DELETE /share/:share_id.
2. Backend valida JWT, 2FA y permisos.
3. Registro eliminado de shared_credentials, auditado y notificado.

---

## 9. Configuraciones de Seguridad

### 9.1. Nginx con ModSecurity
```nginx
server {
    listen 443 ssl http2;
    server_name safecreds.example.com;
    
    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/safecreds.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/safecreds.example.com/privkey.pem;
    
    # Security Headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains";
    
    # ModSecurity
    modsecurity on;
    modsecurity_rules_file /etc/nginx/modsec/main.conf;
    
    # Rate Limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req zone=api burst=20 nodelay;
    
    location /api/ {
        proxy_pass http://backend:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
    }
}
```

### 9.2. Docker Compose con Monitoreo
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
    restart: always

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    volumes:
      - ./frontend/build:/usr/share/nginx/html
    restart: always

  backend1:
    build:
      context: ./backend
      dockerfile: Dockerfile
    environment:
      - DATABASE_URL=postgres://user:pass@db:5432/cred_db
      - JWT_SECRET=${JWT_SECRET}
      - AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}
      - AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY}
    depends_on:
      - db
    restart: always
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  backend2:
    build:
      context: ./backend
      dockerfile: Dockerfile
    environment:
      - DATABASE_URL=postgres://user:pass@db:5432/cred_db
      - JWT_SECRET=${JWT_SECRET}
      - AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}
      - AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY}
    depends_on:
      - db
    restart: always
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  db:
    image: postgres:14
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
      - POSTGRES_DB=cred_db
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql
    restart: always
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U user -d cred_db"]
      interval: 30s
      timeout: 10s
      retries: 3

  prometheus:
    image: prom/prometheus:latest
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'
      - '--web.console.libraries=/etc/prometheus/console_libraries'
      - '--web.console.templates=/etc/prometheus/consoles'
      - '--storage.tsdb.retention.time=200h'
      - '--web.enable-lifecycle'
    restart: always

  grafana:
    image: grafana/grafana:latest
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=${GRAFANA_PASSWORD}
    volumes:
      - grafana_data:/var/lib/grafana
      - ./grafana/dashboards:/etc/grafana/provisioning/dashboards
      - ./grafana/datasources:/etc/grafana/provisioning/datasources
    depends_on:
      - prometheus
    restart: always

  alertmanager:
    image: prom/alertmanager:latest
    ports:
      - "9093:9093"
    volumes:
      - ./alertmanager.yml:/etc/alertmanager/alertmanager.yml
      - alertmanager_data:/alertmanager
    command:
      - '--config.file=/etc/alertmanager/alertmanager.yml'
      - '--storage.path=/alertmanager'
    restart: always

volumes:
  pgdata:
  prometheus_data:
  grafana_data:
  alertmanager_data:
```

### 9.3. Configuración de Prometheus
```yaml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "alert_rules.yml"

alerting:
  alertmanagers:
    - static_configs:
        - targets:
          - alertmanager:9093

scrape_configs:
  - job_name: 'backend'
    static_configs:
      - targets: ['backend1:3000', 'backend2:3000']
    metrics_path: '/metrics'
    scrape_interval: 5s

  - job_name: 'nginx'
    static_configs:
      - targets: ['nginx:80']
    metrics_path: '/nginx_status'

  - job_name: 'postgres'
    static_configs:
      - targets: ['db:9187']
    scrape_interval: 30s
```

### 9.4. Reglas de Alerta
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
      description: "La latencia promedio es {{ $value }}s"

  - alert: ServiceDown
    expr: up == 0
    for: 1m
    labels:
      severity: critical
    annotations:
      summary: "Servicio {{ $labels.job }} caído"
      description: "El servicio {{ $labels.job }} en {{ $labels.instance }} está caído"

  - alert: HighErrorRate
    expr: rate(http_requests_total{status=~"^4.*|^5.*"}[5m]) > 0.1
    for: 5m
    labels:
      severity: warning
    annotations:
      summary: "Alta tasa de errores en {{ $labels.instance }}"
      description: "La tasa de errores es {{ $value }}"

  - alert: DatabaseConnections
    expr: pg_stat_activity_count > 80
    for: 5m
    labels:
      severity: warning
    annotations:
      summary: "Muchas conexiones a la base de datos"
      description: "Hay {{ $value }} conexiones activas"
```

---

## 10. Integraciones y dependencias (con enlaces oficiales)

| Tecnología      | Context7 ID                   | Repositorio/documentación oficial                       | Rol en arquitectura                |
|-----------------|------------------------------|--------------------------------------------------------|------------------------------------|
| React.js        | `/reactjs/react.dev`         | [React](https://github.com/reactjs/react.dev)          | Frontend principal                 |
| Tailwind CSS    | `/context7/tailwindcss`      | [Tailwind CSS](https://github.com/context7/tailwindcss)| UI framework                       |
| Node.js         | `/nodejs/node`               | [Node.js](https://github.com/nodejs/node)              | Backend principal                  |
| Express.js      | `/expressjs/express`         | [Express.js](https://github.com/expressjs/express)     | Framework backend                  |
| PostgreSQL      | `/postgres/postgres`         | [PostgreSQL](https://github.com/postgres/postgres)     | Base de datos                      |
| CryptoJS        | `/brix/crypto-js`            | [CryptoJS](https://github.com/brix/crypto-js)          | Cifrado JS (alternativo WebCrypto) |
| Web Crypto API  | -                            | [MDN Web Crypto](https://developer.mozilla.org/docs/Web/API/Web_Crypto_API) | Cifrado en frontend                |
| JWT             | `/tymondesigns/jwt-auth`     | [JWT-auth](https://github.com/tymondesigns/jwt-auth)   | Autenticación                      |
| OAuth 2.0       | `/thephpleague/oauth2-server`| [OAuth2-Server](https://github.com/thephpleague/oauth2-server) | Autenticación externa              |
| TOTP            | `/oslo-project/otp`          | [OTP](https://github.com/oslo-project/otp)             | 2FA (TOTP/HOTP)                    |
| OpenSSL         | `/openssl/openssl`           | [OpenSSL](https://github.com/openssl/openssl)          | Cifrado en backend                 |
| Docker          | `/docker/docs`               | [Docker](https://github.com/docker/docs)                | Contenerización                    |
| Docker Compose  | `/docker/compose`            | [Compose](https://github.com/docker/compose)            | Orquestación                       |
| Nginx           | `/nginx/nginx.org`           | [Nginx](https://github.com/nginx/nginx.org)             | Proxy, TLS, balanceo               |
| LetsEncrypt     | `/letsencrypt/website`       | [LetsEncrypt](https://github.com/letsencrypt/website)   | Certificados SSL gratuitos         |
| Jest            | `/jestjs/jest`               | [Jest](https://github.com/jestjs/jest)                  | Pruebas unitarias                  |
| Supertest       | `/ladjs/supertest`           | [Supertest](https://github.com/ladjs/supertest)         | Pruebas API                        |
| Artillery       | `/artilleryio/artillery`     | [Artillery](https://github.com/artilleryio/artillery)   | Pruebas de carga                   |
| Prometheus      | `/prometheus/prometheus`     | [Prometheus](https://github.com/prometheus/prometheus)  | Métricas y monitoreo               |
| Grafana         | `/grafana/grafana`           | [Grafana](https://github.com/grafana/grafana)           | Visualización de métricas          |
| Alertmanager    | `/prometheus/alertmanager`   | [Alertmanager](https://github.com/prometheus/alertmanager)| Gestión de alertas                 |
| Nodemailer      | `/nodemailer/nodemailer`     | [Nodemailer](https://github.com/nodemailer/nodemailer)  | Notificaciones por correo          |
| BullMQ          | `/taskforcesh/bullmq`        | [BullMQ](https://github.com/taskforcesh/bullmq)         | Colas asíncronas                   |

---

## Anexos: Referencias y recomendaciones adicionales

- **Estándares de seguridad:** Seguir OWASP Top 10, aplicar principios de "defensa en profundidad".
- **Accesibilidad:** Cumplir WCAG 2.1 AA en frontend.
- **Internacionalización:** Soporte multilenguaje desde el inicio.
- **Despliegue:** Scripts automatizados para Docker Compose, respaldo y restauración.
- **Auditoría:** Logging estructurado, particionado, retención mínima de 1 año.
- **Escalado futuro:** Considerar migración a Kubernetes si se superan los límites de Docker Compose.
- **Open Source:** Licencia sugerida: GNU AGPL 3.0 para máxima transparencia y colaboración comunitaria.
- **Pruebas de seguridad:** Pentesting obligatorio antes de cada entrega mayor.

---

**Este documento está alineado con mejores prácticas de la industria y utiliza referencias oficiales verificadas mediante Context7 y DeepWiki. Para detalles específicos de cada dependencia, consulte los enlaces proporcionados.**

```
¿Necesitas expandir algún apartado (por ejemplo, un diagrama más detallado, ejemplos de endpoints, o detalles de integración específica)?
```
