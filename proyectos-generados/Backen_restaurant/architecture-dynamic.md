```markdown
# Documento Técnico de Arquitectura  
## Sistema API de Restaurante con FastAPI, IA Conversacional y WhatsApp

---

### 1. Visión Arquitectónica General

El objetivo es construir un backend robusto y escalable para un sistema de restaurante que:
- Expone una API RESTful documentada automáticamente (Swagger/OpenAPI) usando **FastAPI**.
- Utiliza **PostgreSQL** como base de datos relacional, gestionada y versionada con **SQLAlchemy** y **Alembic**.
- Implementa un flujo de pedidos automatizado, integrable con WhatsApp y una IA conversacional para gestión autónoma de órdenes.
- Incluye validaciones de clientes basadas en número de teléfono, gestión de menú, inventario, pedidos, estados, y vistas administrativas.
- Permite futuras integraciones: dashboard para administración, vista cocina y otros canales digitales.

---

### 2. Diagrama de Componentes (Texto/ASCII)

```
+-------------------+     MCP Tools     +------------------+          +----------------+
|  WhatsApp Service |<----------------->|  FastAPI Server  | <------> |   PostgreSQL   |
| (Servicio Externo)|     via HTTP      |   (Uvicorn)      |          |   + Alembic    |
+-------------------+                   +------------------+          +----------------+
                                                |                             ^
+-------------------+     MCP Tools             |                             |
|   IA Conversacional|<----------------->       |                             |
| (Servicio Externo)|     via HTTP             v                             |
+-------------------+                   +-----------------+         +----------------+
         |                              |  Redis Cache    |<------->| SQLModel/ORM   |
         v                              | (Sessions)      |         +----------------+
+----------------+                      +-----------------+
|  Dashboard Web |<--------------------+        |
| (Admin, Cocina)|                              v
+----------------+                      +-------------------+         +----------------+
         |                              |  Nginx/Traefik    |<------->|   Prometheus   |
         v                              | (Load Balancer)   |         | (Monitoreo)    |
+----------------+                      +-------------------+         +----------------+
| Logs & Metrics |
| (Structured)   |
+----------------+
```

---

### 3. Justificación de Decisiones Técnicas

- **FastAPI**: Framework Python moderno, rápido y con generación automática de documentación Swagger.
- **PostgreSQL**: Motor de base de datos robusto y escalable, ideal para relaciones complejas y consistencia.
- **SQLAlchemy + Alembic**: ORM flexible y sistema de migraciones maduro.
- **SQLModel**: Facilita la definición de modelos y la integración con FastAPI.
- **Swagger UI**: Permite a desarrolladores y testers explorar y validar endpoints fácilmente.
- **Redis**: Caché de bajo costo para datos frecuentemente consultados como menú y sesiones.
- **Uvicorn**: Servidor ASGI de alto rendimiento, óptimo para FastAPI.
- **Nginx/Traefik**: Balanceadores de carga y reverse proxy para alta disponibilidad y escalabilidad.
- **Docker & Docker Compose**: Estandariza despliegue y facilita el escalado horizontal.
- **Prometheus/structlog**: Monitoreo y logging estructurado, clave para observabilidad y diagnóstico.
- **SlowAPI**: Rate limiting para endpoints críticos.
- **Pydantic**: Validación robusta de datos de entrada/salida.

---

### 4. Integración con Servicios Externos vía MCP (Model Context Protocol)

#### 4.1 WhatsApp Service (Servicio Externo)
- **Descripción**: Sistema independiente que gestiona la comunicación con WhatsApp Business API
- **Acceso a la API**: Utiliza herramientas MCP para realizar operaciones CRUD vía HTTP
- **Operaciones principales**:
  - Verificar/crear clientes: `POST /api/customers/verify-or-create`
  - Consultar menú disponible: `GET /api/menu/available`
  - Crear pedidos: `POST /api/orders`
  - Consultar estado de pedidos: `GET /api/orders/{order_id}/status`
- **Autenticación**: API Key específica para servicios MCP
- **Rate Limiting**: 100 requests/minuto por API Key

#### 4.2 IA Conversacional (Servicio Externo)
- **Descripción**: Sistema de IA independiente que procesa lenguaje natural y gestiona conversaciones
- **Acceso a la API**: Utiliza herramientas MCP para interactuar con todos los endpoints CRUD
- **Operaciones principales**:
  - Gestión completa de clientes (CRUD)
  - Consulta y gestión de menú
  - Gestión completa de pedidos y estados
  - Consulta de inventario disponible
- **Autenticación**: API Key con permisos extendidos para servicios de IA
- **Rate Limiting**: 200 requests/minuto por API Key

#### 4.3 Contratos y Payloads MCP con Idempotencia

##### Headers Requeridos para Servicios MCP
```http
X-MCP-Service: "whatsapp" | "ia-conversational"
X-API-Key: <service_specific_key>
X-Idempotency-Key: <unique_request_id>
X-Request-ID: <trace_id_for_logging>
Content-Type: application/json
User-Agent: WhatsApp-MCP-Client/1.0 | IA-Conversational-MCP/1.0
```

##### Ejemplos de Integración WhatsApp Service

**1. Verificar/Crear Cliente (Idempotente):**
```http
POST /api/customers/verify-or-create
X-MCP-Service: whatsapp
X-API-Key: whatsapp_service_key_abc123
X-Idempotency-Key: whatsapp_customer_+1234567890_20250801_143000
X-Request-ID: req_whatsapp_001

{
  "phone_number": "+1234567890",
  "name": "Juan Pérez",
  "email": "juan@email.com",
  "context": {
    "whatsapp_session_id": "wa_session_12345",
    "first_message": "Hola, quiero ordenar una pizza",
    "timestamp": "2025-08-01T14:30:00Z"
  }
}

Response 200 (Cliente existente):
{
  "customer": {
    "id": 45,
    "phone_number": "+1234567890",
    "name": "Juan Pérez",
    "email": "juan@email.com"
  },
  "is_new": false,
  "duplicate_prevention": {
    "idempotency_key": "whatsapp_customer_+1234567890_20250801_143000",
    "original_request_time": "2025-08-01T14:30:00Z"
  }
}
```

**2. Crear Pedido con Reintento y Idempotencia:**
```http
POST /api/orders
X-MCP-Service: whatsapp
X-API-Key: whatsapp_service_key_abc123
X-Idempotency-Key: whatsapp_order_customer45_20250801_143500
X-Request-ID: req_whatsapp_002
X-Retry-Count: 1

{
  "customer_phone": "+1234567890",
  "customer_name": "Juan Pérez",
  "items": [
    {
      "menu_item_id": 15,
      "quantity": 2
    },
    {
      "menu_item_id": 8,
      "quantity": 1
    }
  ],
  "notes": "Sin cebolla en la pizza",
  "external_context": {
    "whatsapp_session_id": "wa_session_12345",
    "conversation_thread": "thread_789",
    "ai_confidence": 0.95
  }
}

Response 201 (Pedido creado):
{
  "order": {
    "id": 123,
    "customer_id": 45,
    "status": "pending",
    "total_amount": 42.50,
    "estimated_time": 25,
    "items": [
      {
        "menu_item_id": 15,
        "name": "Pizza Margherita",
        "quantity": 2,
        "unit_price": 18.00,
        "subtotal": 36.00
      }
    ]
  },
  "idempotency": {
    "key": "whatsapp_order_customer45_20250801_143500",
    "is_duplicate": false,
    "created_at": "2025-08-01T14:35:00Z"
  }
}

Response 409 (Duplicado detectado):
{
  "error": {
    "code": "DUPLICATE_REQUEST",
    "message": "Request ya procesado anteriormente",
    "details": {
      "original_order_id": 123,
      "original_request_time": "2025-08-01T14:35:00Z",
      "idempotency_key": "whatsapp_order_customer45_20250801_143500"
    }
  }
}
```

##### Ejemplos de Integración IA Conversacional

**1. Consulta de Menú Disponible:**
```http
GET /api/menu/available
X-MCP-Service: ia-conversational
X-API-Key: ia_service_key_xyz789
X-Request-ID: req_ia_003

Response 200:
{
  "categories": [
    {
      "id": 1,
      "name": "Pizzas",
      "items": [
        {
          "id": 15,
          "name": "Pizza Margherita",
          "description": "Tomate, mozzarella y albahaca",
          "price": 18.00,
          "preparation_time": 15,
          "available_stock": 10
        }
      ]
    }
  ],
  "last_updated": "2025-08-01T14:00:00Z",
  "cache_expires": "2025-08-01T14:30:00Z"
}
```

**2. Consulta de Estado de Pedido:**
```http
GET /api/orders/123/status
X-MCP-Service: ia-conversational
X-API-Key: ia_service_key_xyz789
X-Request-ID: req_ia_004

Response 200:
{
  "order_id": 123,
  "current_status": "preparing",
  "estimated_completion": "2025-08-01T15:00:00Z",
  "time_remaining_minutes": 20,
  "status_history": [
    {
      "status": "pending",
      "timestamp": "2025-08-01T14:35:00Z"
    },
    {
      "status": "confirmed",
      "timestamp": "2025-08-01T14:37:00Z"
    },
    {
      "status": "preparing",
      "timestamp": "2025-08-01T14:40:00Z"
    }
  ],
  "ai_friendly_message": "Tu pedido está siendo preparado en la cocina. Estará listo en aproximadamente 20 minutos."
}
```

##### Estrategias de Reintento y Manejo de Fallos

**Configuración de Reintentos:**
```python
# Configuración recomendada para servicios MCP
RETRY_CONFIG = {
    "max_retries": 3,
    "retry_delays": [1, 2, 4],  # Segundos entre reintentos
    "retry_on_status": [500, 502, 503, 504, 429],
    "idempotent_methods": ["GET", "PUT", "DELETE"],
    "non_idempotent_with_key": ["POST"]  # Requiere X-Idempotency-Key
}

# Headers automáticos para reintentos
X-Retry-Count: {current_attempt}
X-Original-Request-Time: {first_attempt_timestamp}
```

**Manejo de Timeouts:**
```http
Response 408 (Request Timeout):
{
  "error": {
    "code": "REQUEST_TIMEOUT",
    "message": "La operación tomó más tiempo del esperado",
    "details": {
      "timeout_seconds": 30,
      "retry_after": 60,
      "suggested_action": "retry_with_exponential_backoff"
    }
  }
}
```

**Validación de Idempotencia:**
```python
# Ejemplo de implementación de idempotencia
@app.middleware("http")
async def idempotency_middleware(request: Request, call_next):
    if request.method in ["POST", "PUT", "PATCH"]:
        idem_key = request.headers.get("X-Idempotency-Key")
        if idem_key:
            # Verificar si ya existe
            existing = await get_idempotent_result(idem_key)
            if existing:
                return existing.response
            
            # Procesar y guardar resultado
            response = await call_next(request)
            await store_idempotent_result(idem_key, response)
            return response
    
    return await call_next(request)
```

##### Health Check Específico para MCP
```http
GET /api/mcp/health
X-MCP-Service: whatsapp
X-API-Key: whatsapp_service_key_abc123

Response 200:
{
  "status": "healthy",
  "service": "whatsapp",
  "api_version": "1.0",
  "rate_limit": {
    "remaining": 95,
    "reset_time": "2025-08-01T15:00:00Z"
  },
  "dependencies": {
    "database": "healthy",
    "redis": "healthy",
    "external_apis": "healthy"
  },
  "response_time_ms": 45
}
```

---

### 5. Patrones de Diseño Aplicados

- **Repository Pattern**: Separación de lógica de acceso a datos mediante ORM, facilitando pruebas y mantenibilidad.
- **Dependency Injection**: Uso intensivo en FastAPI para inyectar dependencias como sesiones de base de datos (SessionDep).
- **DTO/Schema Pattern**: Uso de Pydantic/SQLModel para definir Data Transfer Objects y validaciones.
- **Cache Aside**: Uso de Redis para cachear resultados frecuentes (menú disponible).
- **CQRS simplificado**: Separación de comandos (crear/actualizar) y queries (consultar menú, estado de pedido).
- **Eventual Consistency**: Uso de caché y operaciones asíncronas en actualizaciones no críticas.

---

### 5. Consideraciones de Escalabilidad

- **Horizontal**: Despliegue de múltiples instancias FastAPI con Uvicorn detrás de Nginx/Traefik, soportando balanceo de carga.
- **Base de Datos**: Replicación master/slave en PostgreSQL para separar lecturas y escrituras.
- **Caché**: Redis Cluster para soportar alta concurrencia y reducir latencia de consultas frecuentes.
- **Contenedores**: Orquestación con Docker Compose (o Kubernetes en futuro), permitiendo escalar servicios de manera independiente.
- **Rate Limiting**: Protección de endpoints sensibles ante picos de tráfico malicioso.
- **Autoescalado**: Estrategias de despliegue que permiten aumentar/reducir recursos dinámicamente.

---

### 6. Flujos de Datos Principales

#### A) Proceso de Pedido por WhatsApp

1. **Verificación/Registro Cliente**
    - POST `/api/customers/verify-or-create`
    - Valida existencia por número de teléfono, crea si no existe.
2. **Consulta de Menú**
    - GET `/api/menu/available` (cacheable)
3. **Creación de Pedido**
    - POST `/api/orders`
    - Validación de stock/inventario, precios y disponibilidad.
    - Descuenta inventario, registra pedido y detalle.
    - Respuesta con estado inicial y tiempo estimado.
4. **Actualización de Estado**
    - PUT `/api/orders/{order_id}/status` (usada por cocina/admin)

#### B) Flujos Administrativos

- **Dashboard**: Consulta/actualización de menú, inventario y pedidos.
- **Vista Cocina**: Consulta y marcaje de estados de pedidos.

---

### 7. Especificación Completa de Endpoints API

#### 7.1 Autenticación y Gestión de Usuarios (JWT Completo)
```
# Autenticación principal
POST /api/auth/login              # Login con username/password
POST /api/auth/refresh            # Renovar access token con refresh token
POST /api/auth/logout             # Logout y revocación de tokens
POST /api/auth/verify             # Verificar validez de token actual

# Recuperación de contraseña
POST /api/auth/forgot-password    # Solicitar reset de contraseña por email
POST /api/auth/reset-password     # Confirmar reset con token recibido
POST /api/auth/change-password    # Cambiar contraseña (usuario logueado)

# Gestión de usuarios administrativos
GET  /api/users                   # Listar usuarios (solo admin)
POST /api/users                   # Crear nuevo usuario (solo admin)
GET  /api/users/{id}              # Obtener usuario específico
PUT  /api/users/{id}              # Actualizar usuario (admin o propio)
DELETE /api/users/{id}            # Eliminar usuario (solo admin)
PATCH /api/users/{id}/activate    # Activar/desactivar usuario
PATCH /api/users/{id}/role        # Cambiar rol de usuario (solo admin)

# MCP y Health Checks
GET  /api/mcp/health              # Health check para servicios MCP
GET  /api/auth/me                 # Información del usuario actual
```

##### Ejemplos de Autenticación

**Login Exitoso:**
```json
POST /api/auth/login
{
  "username": "admin",
  "password": "secure_password"
}

Response 200:
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "token_type": "bearer",
  "expires_in": 86400,
  "user": {
    "id": 1,
    "username": "admin",
    "email": "admin@restaurant.com",
    "role": "admin",
    "last_login": "2025-08-01T12:00:00Z"
  }
}
```

**Refresh Token:**
```json
POST /api/auth/refresh
{
  "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}

Response 200:
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "token_type": "bearer",
  "expires_in": 86400
}
```

**Solicitud de Reset de Contraseña:**
```json
POST /api/auth/forgot-password
{
  "email": "admin@restaurant.com"
}

Response 200:
{
  "message": "Si el email existe, se ha enviado un enlace de recuperación",
  "reset_token_expires": "2025-08-01T13:00:00Z"
}
```

**Confirmación de Reset:**
```json
POST /api/auth/reset-password
{
  "token": "secure_reset_token_from_email",
  "new_password": "new_secure_password"
}

Response 200:
{
  "message": "Contraseña actualizada exitosamente"
}
```

##### Control de Acceso por Roles

**Roles y Permisos:**
- **admin**: Acceso completo a toda la API
- **staff**: Gestión de pedidos, menú, clientes (no usuarios)
- **kitchen**: Solo endpoints de cocina y consulta de pedidos

**Headers Requeridos:**
```
Authorization: Bearer <access_token>
Content-Type: application/json
```

##### Claims JWT Específicos y Validaciones por Endpoint

**Estructura del JWT Access Token:**
```json
{
  "sub": "user_123",
  "email": "chef@restaurant.com", 
  "role": "kitchen",
  "permissions": ["read:orders", "update:order_status"],
  "restaurant_id": 1,
  "department": "kitchen",
  "shift": "morning",
  "iat": 1722518400,
  "exp": 1722604800,
  "iss": "smartresto-api",
  "aud": "smartresto-clients"
}
```

**Claims Obligatorios por Endpoint:**

**Gestión de Usuarios (Admin Only):**
```
GET    /api/admin/users          → Required: role=admin, permissions=["read:users"]
POST   /api/admin/users          → Required: role=admin, permissions=["create:users"]  
PUT    /api/admin/users/{id}     → Required: role=admin, permissions=["update:users"]
DELETE /api/admin/users/{id}     → Required: role=admin, permissions=["delete:users"]
```

**Gestión de Clientes:**
```
GET    /api/customers            → Required: role=[admin,staff], permissions=["read:customers"]
POST   /api/customers/verify-or-create → Public (MCP) - No JWT required
PUT    /api/customers/{id}       → Required: role=[admin,staff], permissions=["update:customers"]
DELETE /api/customers/{id}       → Required: role=admin, permissions=["delete:customers"]
```

**Gestión de Menú:**
```
GET    /api/menu/available       → Public (MCP) - No JWT required
GET    /api/menu/items           → Required: role=[admin,staff], permissions=["read:menu"]
POST   /api/menu/items           → Required: role=admin, permissions=["create:menu"]
PUT    /api/menu/items/{id}      → Required: role=admin, permissions=["update:menu"]
DELETE /api/menu/items/{id}      → Required: role=admin, permissions=["delete:menu"]
PATCH  /api/menu/items/{id}/availability → Required: role=[admin,staff], permissions=["update:menu"]
```

**Gestión de Categorías:**
```
GET    /api/menu/categories      → Public - No JWT required  
POST   /api/menu/categories      → Required: role=admin, permissions=["create:menu"]
PUT    /api/menu/categories/{id} → Required: role=admin, permissions=["update:menu"]
DELETE /api/menu/categories/{id} → Required: role=admin, permissions=["delete:menu"]
```

**Gestión de Pedidos:**
```
POST   /api/orders               → Public (MCP) - No JWT required
GET    /api/orders               → Required: role=[admin,staff,kitchen], permissions=["read:orders"]
GET    /api/orders/{id}          → Required: role=[admin,staff,kitchen], permissions=["read:orders"]
PUT    /api/orders/{id}/status   → Required: role=[admin,staff,kitchen], permissions=["update:orders"]
DELETE /api/orders/{id}          → Required: role=[admin,staff], permissions=["delete:orders"]
```

**Gestión de Inventario:**
```
GET    /api/inventory            → Required: role=[admin,staff], permissions=["read:inventory"]
POST   /api/inventory            → Required: role=admin, permissions=["create:inventory"]
PATCH  /api/inventory/{id}/stock → Required: role=[admin,staff], permissions=["update:inventory"]
```

**Auditoría (Admin Only):**
```
GET    /api/admin/audit-logs     → Required: role=admin, permissions=["read:audit"]
GET    /api/admin/audit-logs/export → Required: role=admin, permissions=["export:audit"]
```

**Middleware de Validación JWT:**
```python
from functools import wraps
import jwt
from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

security = HTTPBearer()

def validate_jwt_claims(required_roles: list = None, required_permissions: list = None):
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, credentials: HTTPAuthorizationCredentials = Depends(security), **kwargs):
            try:
                # Decodificar JWT
                payload = jwt.decode(
                    credentials.credentials, 
                    SECRET_KEY, 
                    algorithms=["HS256"],
                    audience="smartresto-clients",
                    issuer="smartresto-api"
                )
                
                # Validar claims obligatorios
                required_claims = ["sub", "role", "permissions", "exp"]
                for claim in required_claims:
                    if claim not in payload:
                        raise HTTPException(401, f"Missing required claim: {claim}")
                
                # Validar roles
                if required_roles and payload["role"] not in required_roles:
                    raise HTTPException(
                        403, 
                        f"Insufficient role. Required: {required_roles}, Got: {payload['role']}"
                    )
                
                # Validar permisos
                if required_permissions:
                    user_permissions = payload.get("permissions", [])
                    for perm in required_permissions:
                        if perm not in user_permissions:
                            raise HTTPException(
                                403,
                                f"Missing permission: {perm}"
                            )
                
                # Agregar user context para auditoria
                kwargs["current_user"] = {
                    "id": payload["sub"],
                    "role": payload["role"],
                    "permissions": payload["permissions"],
                    "restaurant_id": payload.get("restaurant_id")
                }
                
                return await func(*args, **kwargs)
                
            except jwt.ExpiredSignatureError:
                raise HTTPException(401, "Token expired")
            except jwt.InvalidTokenError:
                raise HTTPException(401, "Invalid token")
                
        return wrapper
    return decorator

# Ejemplo de uso en endpoints
@app.get("/api/admin/users")
@validate_jwt_claims(required_roles=["admin"], required_permissions=["read:users"])
async def get_users(current_user: dict = None):
    # current_user contiene la info del JWT decodificado
    pass

@app.put("/api/orders/{order_id}/status")  
@validate_jwt_claims(
    required_roles=["admin", "staff", "kitchen"], 
    required_permissions=["update:orders"]
)
async def update_order_status(order_id: int, current_user: dict = None):
    # Auditar la acción
    await audit_log.create({
        "table_name": "orders",
        "record_id": order_id,
        "action": "UPDATE",
        "user_id": current_user["id"],
        "user_role": current_user["role"]
    })
    pass
```

**Validación de Claims por Rol:**
```python
ROLE_PERMISSIONS = {
    "admin": [
        "read:users", "create:users", "update:users", "delete:users",
        "read:customers", "update:customers", "delete:customers",
        "read:menu", "create:menu", "update:menu", "delete:menu",
        "read:orders", "update:orders", "delete:orders",
        "read:inventory", "create:inventory", "update:inventory", "delete:inventory",
        "read:audit", "export:audit"
    ],
    "staff": [
        "read:customers", "update:customers",
        "read:menu", "update:menu",
        "read:orders", "update:orders", 
        "read:inventory", "update:inventory"
    ],
    "kitchen": [
        "read:orders", "update:orders"
    ]
}
```

#### 7.2 Gestión de Clientes (CRUD Completo con Paginación)
```
POST   /api/customers/verify-or-create    # Verificar/crear cliente (MCP)
GET    /api/customers                     # Listar clientes paginados (admin)
GET    /api/customers/{id}                # Obtener cliente específico
PUT    /api/customers/{id}                # Actualizar cliente
DELETE /api/customers/{id}                # Eliminar cliente
GET    /api/customers/search              # Buscar clientes con filtros
```

**Parámetros de Paginación y Filtros:**
```
GET /api/customers?page=1&size=20&phone=&name=&created_from=&created_to=&sort=created_at&order=desc

Parámetros:
- page: Número de página (default: 1)
- size: Items por página (default: 20, max: 100)
- phone: Filtro por número de teléfono (partial match)
- name: Filtro por nombre (partial match)
- created_from: Fecha de creación desde (ISO datetime)
- created_to: Fecha de creación hasta (ISO datetime)
- sort: Campo para ordenar (id, name, phone_number, created_at)
- order: Dirección del orden (asc, desc)
```

**Respuesta Paginada:**
```json
{
  "items": [
    {
      "id": 1,
      "phone_number": "+1234567890",
      "name": "Juan Pérez",
      "email": "juan@email.com",
      "created_at": "2025-08-01T10:00:00Z"
    }
  ],
  "total": 150,
  "page": 1,
  "size": 20,
  "pages": 8,
  "has_next": true,
  "has_prev": false
}
```

#### 7.3 Gestión de Menú (CRUD Completo)

**Categorías de Menú:**
```
GET    /api/menu/categories              # Listar categorías (público)
GET    /api/menu/categories/{id}         # Categoría específica
POST   /api/menu/categories              # Crear categoría (admin)
PUT    /api/menu/categories/{id}         # Actualizar categoría (admin)
DELETE /api/menu/categories/{id}         # Eliminar categoría (admin)
PATCH  /api/menu/categories/{id}/status  # Activar/desactivar categoría
```

**Items de Menú:**
```
GET    /api/menu/available               # Menú disponible (público/MCP)
GET    /api/menu/items                   # Todos los items (admin)
GET    /api/menu/items/{id}              # Item específico
POST   /api/menu/items                   # Crear item (admin)
PUT    /api/menu/items/{id}              # Actualizar item (admin)
DELETE /api/menu/items/{id}              # Eliminar item (admin)
PATCH  /api/menu/items/{id}/availability # Cambiar disponibilidad
GET    /api/menu/categories/{category_id}/items # Items por categoría
```

**Ejemplos de Requests/Responses para Categorías:**

**POST /api/menu/categories** (Crear categoría):
```json
Request:
{
  "name": "Bebidas Calientes",
  "description": "Café, té y bebidas de temporada",
  "display_order": 3,
  "is_active": true
}

Response 201:
{
  "id": 4,
  "name": "Bebidas Calientes",
  "description": "Café, té y bebidas de temporada",
  "display_order": 3,
  "is_active": true,
  "items_count": 0,
  "created_at": "2025-08-01T14:30:00Z",
  "updated_at": "2025-08-01T14:30:00Z"
}
```

**GET /api/menu/categories** (Listar categorías):
```json
Response 200:
{
  "categories": [
    {
      "id": 1,
      "name": "Entradas",
      "description": "Aperitivos y entradas",
      "display_order": 1,
      "is_active": true,
      "items_count": 8,
      "created_at": "2025-07-30T10:00:00Z"
    },
    {
      "id": 2,
      "name": "Platos Principales",
      "description": "Platos principales de la casa",
      "display_order": 2,
      "is_active": true,
      "items_count": 15,
      "created_at": "2025-07-30T10:00:00Z"
    }
  ],
  "total": 2
}
```

#### 7.4 Gestión de Inventario (CRUD Completo)
```
GET    /api/inventory                    # Listar inventario (admin)
GET    /api/inventory/{id}               # Item específico de inventario
POST   /api/inventory                    # Crear item inventario (admin)
PUT    /api/inventory/{id}               # Actualizar inventario (admin)
DELETE /api/inventory/{id}               # Eliminar item inventario
PATCH  /api/inventory/{id}/stock         # Ajustar stock específico
GET    /api/inventory/low-stock          # Items con stock bajo
```

#### 7.5 Gestión de Pedidos (CRUD Completo con Filtros Avanzados)
```
POST   /api/orders                       # Crear pedido (MCP/público)
GET    /api/orders                       # Listar pedidos con filtros paginados
GET    /api/orders/{id}                  # Obtener pedido específico
PUT    /api/orders/{id}                  # Actualizar pedido completo (admin)
DELETE /api/orders/{id}                  # Cancelar/eliminar pedido
GET    /api/orders/{id}/status           # Estado específico (MCP)
PUT    /api/orders/{id}/status           # Actualizar estado (cocina)
GET    /api/orders/customer/{customer_id} # Pedidos de cliente específico
```

**Filtros Avanzados para Pedidos:**
```
GET /api/orders?page=1&size=20&status=&customer_id=&order_type=&date_from=&date_to=&total_min=&total_max=&sort=created_at&order=desc

Parámetros:
- page: Número de página (default: 1)
- size: Items por página (default: 20, max: 100)
- status: Filtro por estado (pending, confirmed, preparing, ready, delivered, cancelled)
- customer_id: Filtro por ID de cliente específico
- order_type: Filtro por tipo (whatsapp, manual, online)
- date_from: Pedidos desde fecha (ISO datetime)
- date_to: Pedidos hasta fecha (ISO datetime)
- total_min: Total mínimo del pedido
- total_max: Total máximo del pedido
- sort: Campo para ordenar (id, created_at, total_amount, status)
- order: Dirección del orden (asc, desc)
```

**Respuesta de Pedidos con Items:**
```json
{
  "items": [
    {
      "id": 123,
      "customer": {
        "id": 45,
        "name": "Juan Pérez",
        "phone_number": "+1234567890"
      },
      "status": "preparing",
      "total_amount": 42.50,
      "order_type": "whatsapp",
      "items": [
        {
          "id": 1,
          "menu_item_name": "Pizza Margherita",
          "quantity": 2,
          "unit_price": 18.00,
          "subtotal": 36.00
        },
        {
          "id": 2,
          "menu_item_name": "Refresco",
          "quantity": 1,
          "unit_price": 6.50,
          "subtotal": 6.50
        }
      ],
      "estimated_time": 25,
      "created_at": "2025-08-01T14:30:00Z",
      "updated_at": "2025-08-01T14:35:00Z"
    }
  ],
  "total": 89,
  "page": 1,
  "size": 20,
  "pages": 5,
  "has_next": true,
  "has_prev": false
}
```

#### 7.6 Gestión de Estados de Pedido
```
GET    /api/order-statuses               # Listar estados disponibles
POST   /api/order-statuses               # Crear estado personalizado (admin)
PUT    /api/order-statuses/{id}          # Actualizar estado (admin)
DELETE /api/order-statuses/{id}          # Eliminar estado (admin)
```

#### 7.7 Administración y Reportes
```
GET    /api/admin/dashboard              # Dashboard principal (admin)
GET    /api/admin/reports/sales          # Reportes de ventas
GET    /api/admin/reports/inventory      # Reportes de inventario
GET    /api/admin/settings               # Configuraciones del sistema
PUT    /api/admin/settings               # Actualizar configuraciones
```

#### 7.8 Auditoría y Logs del Sistema
```
GET    /api/admin/audit-logs             # Listar logs de auditoría con filtros (admin)
GET    /api/admin/audit-logs/{id}        # Detalle específico de log (admin)
GET    /api/admin/audit-logs/summary     # Resumen de actividad de auditoría (admin)
GET    /api/admin/audit-logs/export      # Exportar logs a CSV/JSON (admin)
```

**Filtros Avanzados para Auditoría:**
```
GET /api/admin/audit-logs?page=1&size=20&table_name=&action=&user_id=&record_id=&date_from=&date_to=&sort=timestamp&order=desc

Parámetros:
- page: Número de página (default: 1)
- size: Items por página (default: 20, max: 100)
- table_name: Filtrar por tabla específica (customers, orders, menu_items, etc.)
- action: Filtrar por acción (CREATE, UPDATE, DELETE)
- user_id: Filtrar por usuario específico
- record_id: Filtrar por ID de registro específico
- date_from: Logs desde fecha (ISO datetime)
- date_to: Logs hasta fecha (ISO datetime)
- sort: Campo para ordenar (timestamp, table_name, action, user_id)
- order: Dirección del orden (asc, desc)
```

**Ejemplo de Response de Auditoría:**
```json
{
  "logs": [
    {
      "id": 1234,
      "table_name": "orders",
      "record_id": 89,
      "action": "UPDATE",
      "old_values": {
        "status_id": 1,
        "updated_at": "2025-08-01T14:30:00Z"
      },
      "new_values": {
        "status_id": 2,
        "updated_at": "2025-08-01T14:35:00Z"
      },
      "user_id": 5,
      "user_name": "chef_maria",
      "user_role": "kitchen",
      "ip_address": "192.168.1.15",
      "timestamp": "2025-08-01T14:35:00Z"
    }
  ],
  "total": 1567,
  "page": 1,
  "size": 20
}
```

#### 7.9 Gestión de API Keys MCP
```
GET    /api/admin/mcp-keys               # Listar API keys MCP (admin)
POST   /api/admin/mcp-keys               # Crear nueva API key (admin)
PUT    /api/admin/mcp-keys/{id}          # Actualizar API key (admin)
DELETE /api/admin/mcp-keys/{id}          # Revocar API key (admin)
POST   /api/admin/mcp-keys/{id}/regenerate # Regenerar API key (admin)
GET    /api/admin/mcp-keys/{id}/usage    # Estadísticas de uso (admin)
```

#### 7.10 Gestión de Errores Estandarizada
```json
{
  "error": {
    "code": "STOCK_INSUFFICIENT",
    "message": "Stock insuficiente para el item solicitado",
    "details": {
      "item_id": 123,
      "requested": 5,
      "available": 2
    },
    "timestamp": "2025-07-31T23:42:27Z"
  }
}
```

**Códigos de Error Principales:**
- `AUTH_INVALID_TOKEN` (401)
- `AUTH_EXPIRED_TOKEN` (401)
- `FORBIDDEN_ACCESS` (403)
- `CUSTOMER_NOT_FOUND` (404)
- `MENU_ITEM_NOT_FOUND` (404)
- `ORDER_NOT_FOUND` (404)
- `STOCK_INSUFFICIENT` (400)
- `VALIDATION_ERROR` (422)
- `RATE_LIMIT_EXCEEDED` (429)
- `INTERNAL_SERVER_ERROR` (500)

---

### 8. Integraciones y Dependencias

#### Principales Repositorios y Librerías Contextuales

| Tecnología      | Context7 ID                   | Rol / Uso Principal                           |
| --------------- | ---------------------------- | --------------------------------------------- |
| Python          | /python/cpython               | Lenguaje principal Backend                    |
| FastAPI         | /tiangolo/fastapi             | API REST y server principal                   |
| Swagger UI      | /swagger-api/swagger-ui       | Documentación automática de endpoints         |
| Alembic         | /sqlalchemy/alembic           | Migraciones de base de datos                  |
| SQLAlchemy      | /sqlalchemy/sqlalchemy        | ORM principal para PostgreSQL                 |
| SQLModel        | /fastapi/sqlmodel             | Modelado de datos para FastAPI/SQLAlchemy     |
| PostgreSQL      | /postgres/postgres            | Base de datos relacional                      |
| Redis           | /redis/docs                   | Caché y sesiones                              |
| Uvicorn         | /encode/uvicorn               | Servidor ASGI/WSGI                            |
| Nginx           | /nginx/nginx.org              | Reverse proxy y balanceador                   |
| Traefik         | /traefik/traefik              | Alternativa de reverse proxy                  |
| Docker Compose  | /docker/compose               | Orquestación y despliegue                     |
| Prometheus      | /prometheus/prometheus        | Monitoreo                                     |
| structlog       | /hynek/structlog              | Logging estructurado                          |
| SlowAPI         | /laurents/slowapi             | Rate limiting                                 |
| Pydantic        | /pydantic/pydantic            | Validación de datos en modelos                |
| JWT/Jose        | /tymondesigns/jwt-auth, /panva/jose | Autenticación y seguridad                  |
| WhatsApp MCP    | /lharries/whatsapp-mcp        | Integración canal WhatsApp                    |
| IA Conversacional| /samchon/nestia              | Referencia para integraciones futuras de IA   |

---

## Anexos

### Ejemplo de Modelo Relacional (SQL)
```sql
CREATE TABLE customers (
    id SERIAL PRIMARY KEY,
    phone_number VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    ...
);
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES customers(id),
    ...
);
-- Ver diagrama ER en el contexto para relaciones completas.
```

### Ejemplo de Endpoint FastAPI
```python
@app.post("/api/orders", response_model=OrderPublic)
async def create_order(order_data: OrderCreate, session: SessionDep):
    # Validación de stock y creación de pedido
    ...
```

### Diagrama de Flujo de Pedido (Secuencia Simplificada)
```
Cliente WhatsApp -> API: verificar cliente
API -> DB: buscar/crear cliente
Cliente WhatsApp -> API: obtener menú
API -> Redis/DB: consultar menú
Cliente WhatsApp -> API: crear pedido
API -> DB: validar stock, registrar pedido
API -> Cliente WhatsApp: confirmación
```

---

### Consideraciones Finales

- **Seguridad**: JWT para autenticación, CORS y validaciones avanzadas con Pydantic.
- **Disponibilidad**: Health checks, backups automáticos y failover configurado.
- **Observabilidad**: Prometheus y logging estructurado para trazabilidad.
- **Extensibilidad**: Arquitectura preparada para IA conversacional y nuevos canales (dashboard, cocina, etc).

---

**¿Deseas ejemplos de endpoints documentados, plantillas de configuración Docker o detalles de integración con WhatsApp/IA? Puedo obtener fragmentos y documentación oficial de cualquier dependencia listada.**

```
¿Necesitas ampliar algún detalle concreto (autenticación, flujo IA, despliegue, métricas)? Indícalo para profundizar con ejemplos MCP o documentación real.
```