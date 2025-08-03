# 📑 Documento Técnico: Servidor MCP como Puente IA-API REST para Restaurante

---

## 1. Resumen Ejecutivo

**Problema:**  
Integrar asistentes de IA (Claude, GPT, etc.) con el sistema de gestión de pedidos de un restaurante, asegurando seguridad, trazabilidad, escalabilidad y bajo acoplamiento entre las IAs y la API REST existente.

**Solución Técnica:**  
Desarrollar un **servidor MCP** (Model Context Protocol) basado en [FastMCP](https://github.com/jlowin/fastmcp), operando como un puente stateless entre las IAs y la API REST del restaurante. Se utilizarán **transportes Streamable HTTP (producción)** y **stdio (desarrollo)**, con autenticación OAuth 2.1, observabilidad avanzada (Prometheus + Grafana), logging estructurado (Structlog), y persistencia temporal con Redis. Todo el despliegue será orquestado vía Docker y balanceo con Nginx.

---

## 2. Stack Tecnológico

| Componente      | Versión          | Justificación / Alternativa         |
|-----------------|------------------|-------------------------------------|
| Python          | 3.10+            | Compatibilidad con FastMCP, async   |
| FastMCP         | 0.3.x            | Desarrollo ágil de servidores MCP   |
| FastAPI         | 0.109+           | API REST moderna y performante      |
| PostgreSQL      | 14+              | DB robusta, ACID, open source       |
| Redis           | 7+               | Cache y sesiones temporales         |
| Docker          | 24+              | Despliegue y portabilidad           |
| Nginx           | 1.25+            | Balanceo de carga HTTP              |
| Prometheus      | 2.45+            | Métricas y monitoreo                |
| Grafana         | 10+              | Visualización de métricas           |
| Structlog       | 23+              | Logging estructurado Python         |
| OAuth2 Proxy    | 7+                | Autenticación OAuth 2.1             |
| JWT             | RFC7519          | Validación de tokens                |

**Alternativas Consideradas:**  
- Gunicorn/Uvicorn vs. StreamableHTTP para producción (se elige StreamableHTTP por integración nativa MCP)
- MySQL o MongoDB (descartados por requerimientos ACID y relaciones)
- WebSocket (para tiempo real, no priorizado en modo puente stateless)

---

## 3. Requisitos Funcionales

### 3.1. Gestión de Pedidos

- **Crear pedido**  
  - Input: `customer_phone`, `items[]`
  - Output: `order_id`, `total`, `estado`, `tiempo_estimado`

- **Consultar estado de pedido**  
  - Input: `order_id`
  - Output: `status`, `progress`, `estimated_ready_time`

- **Actualizar estado de pedido**  
  - Input: `order_id`, `new_status`
  - Output: `success|error`

#### 📦 Ejemplo de Creación de Pedido

**Request IA → MCP:**
```json
{
  "jsonrpc": "2.0",
  "id": "order_001",
  "method": "tools/call",
  "params": {
    "name": "create_order",
    "arguments": {
      "customer_phone": "+1234567890",
      "items": [
        { "menu_item_id": 1, "quantity": 2, "special_instructions": "Sin cebolla" }
      ]
    }
  }
}
```
**Response MCP → IA:**
```json
{
  "jsonrpc": "2.0",
  "id": "order_001",
  "result": {
    "content": [
      { "type": "text", "text": "✅ Pedido #123 creado exitosamente\n💰 Total: $25.50\n⏱️ Tiempo estimado: 20-25 minutos" }
    ],
    "isError": false
  }
}
```

---

### 3.2. Gestión de Menú y Clientes

- Listar menú disponible (`get_available_menu`)
- Verificar disponibilidad de ítem
- Listar categorías de menú
- Verificar o crear cliente
- Obtener información del cliente

#### Ejemplo de Consulta de Menú

**Request:**
```json
{
  "jsonrpc": "2.0",
  "id": "menu_001",
  "method": "tools/call",
  "params": {
    "name": "get_available_menu",
    "arguments": { "category": "platos_principales" }
  }
}
```
**Response:**
```json
{
  "jsonrpc": "2.0",
  "id": "menu_001",
  "result": {
    "content": [
      {
        "type": "text",
        "text": "🍽️ Platos Principales Disponibles:\n1. Pasta Carbonara - $12.50\n2. Pizza Margherita - $14.00"
      }
    ],
    "isError": false
  }
}
```

---

## 4. Requisitos No Funcionales

### 4.1. Rendimiento

- **Latencia máxima (p95 por herramienta):**
  - create_order: 1.5s
  - get_available_menu: 300ms
  - get_order_status: 200ms
- **Throughput sostenido:** 50 req/s, 100 conexiones concurrentes
- **Throughput pico:** 150 req/s, 300 conexiones concurrentes
- **SLA:** 99.9% uptime, error rate <0.1%, tiempo de recuperación <5 min

### 4.2. Seguridad

- **Autenticación:** OAuth 2.1 (Bearer Token) por IA cliente
- **Autorización:** Scopes específicos por herramienta
- **Rate limiting:** 10 req/min para create_order, 30 req/min para get_available_menu
- **Logs de auditoría:** Todas las acciones de la IA auditadas con Structlog

### 4.3. Observabilidad y Monitorización

- **Prometheus:** `mcp_tool_calls_total`, `mcp_tool_duration_seconds`, `mcp_errors_total`, `mcp_active_sessions`
- **Grafana:** Dashboards con latencia, throughput y errores
- **Alertas:** CPU>80%, memoria>85%, error rate >5%, latencia >1.5s (p95)

---

## 5. Arquitectura

### 5.1. Diagrama ASCII de Componentes

```
+-------------+         +---------------------+           +---------------------+
|  IA Cliente | <-----> |   Servidor MCP      | <-------> |   API RESTaurante   |
| (Claude/GPT)| HTTP    |  (FastMCP, Python)  |  HTTP     |   (FastAPI)         |
+-------------+         +---------------------+           +---------------------+
                              |    |     |   |                |          |
                            [Auth][Tools][Logs][Redis]      [DB]      [Redis]
                             OAuth  Structlog                Postgres
```

### 5.2. Flujo de Datos

1. IA Cliente → HTTP JSON-RPC → Servidor MCP → HTTP → API REST
2. Servidor MCP traduce y audita cada request, limita y controla acceso
3. API responde, MCP formatea respuesta para la IA
4. Logs y métricas generados en cada paso

---

## 6. APIs y Endpoints

### 6.1. Endpoints MCP del Servidor

| Método | Endpoint       | Descripción                | Autenticación |
|--------|---------------|----------------------------|---------------|
| POST   | /mcp          | Endpoint MCP principal     | Bearer Token  |
| GET    | /metrics      | Prometheus metrics         | Interno       |
| GET    | /health       | Health check               | Ninguna       |

### 6.2. Endpoints REST de la API Backend (Integración)

#### **Autenticación**
| Método | Endpoint | Descripción | Headers |
|--------|----------|-------------|---------|
| POST | `/api/v1/token` | Obtener JWT token | `Content-Type: application/x-www-form-urlencoded` |
| GET | `/api/v1/users/me` | Usuario actual | `Authorization: Bearer {token}` |

#### **Gestión de Clientes**
| Método | Endpoint | Descripción | Headers | Body Schema |
|--------|----------|-------------|---------|-------------|
| POST | `/api/v1/customers/verify-or-create` | Verificar/crear cliente | `Content-Type: application/json` | `CustomerVerifyOrCreate` |
| GET | `/api/v1/customers` | Listar clientes | `Authorization: Bearer {token}` | - |
| POST | `/api/v1/customers` | Crear cliente | `Authorization: Bearer {token}` | `CustomerCreate` |
| GET | `/api/v1/customers/{customer_id}` | Obtener cliente específico | - | - |
| PUT | `/api/v1/customers/{customer_id}` | Actualizar cliente | `Authorization: Bearer {token}` | `CustomerCreate` |
| DELETE | `/api/v1/customers/{customer_id}` | Eliminar cliente | `Authorization: Bearer {token}` | - |

#### **Gestión de Menú**
| Método | Endpoint | Descripción | Headers | Body Schema |
|--------|----------|-------------|---------|-------------|
| GET | `/api/v1/menu/available` | Menú disponible | - | - |
| GET | `/api/v1/menu/categories` | Listar categorías | - | - |
| POST | `/api/v1/menu/categories` | Crear categoría | `Authorization: Bearer {token}` | `MenuCategoryCreate` |
| GET | `/api/v1/menu/categories/{category_id}` | Obtener categoría | - | - |
| PUT | `/api/v1/menu/categories/{category_id}` | Actualizar categoría | `Authorization: Bearer {token}` | `MenuCategoryCreate` |
| DELETE | `/api/v1/menu/categories/{category_id}` | Eliminar categoría | `Authorization: Bearer {token}` | - |
| GET | `/api/v1/menu/items` | Listar items | Query: `category_id`, `skip`, `limit` | - |
| POST | `/api/v1/menu/items` | Crear item | `Authorization: Bearer {token}` | `MenuItemCreate` |
| GET | `/api/v1/menu/items/{item_id}` | Obtener item específico | - | - |
| PUT | `/api/v1/menu/items/{item_id}` | Actualizar item | `Authorization: Bearer {token}` | `MenuItemCreate` |
| DELETE | `/api/v1/menu/items/{item_id}` | Eliminar item | `Authorization: Bearer {token}` | - |

#### **Gestión de Pedidos**
| Método | Endpoint | Descripción | Headers | Body Schema |
|--------|----------|-------------|---------|-------------|
| POST | `/api/v1/orders` | Crear pedido | `Content-Type: application/json` | `OrderCreate` |
| GET | `/api/v1/orders` | Listar pedidos | `Authorization: Bearer {token}` | Query: `skip`, `limit` |
| GET | `/api/v1/orders/{order_id}` | Obtener pedido específico | - | - |
| PUT | `/api/v1/orders/{order_id}/status` | Actualizar estado de pedido | `Authorization: Bearer {token}` | Query: `status_name` |

#### **Administración y Auditoría**
| Método | Endpoint | Descripción | Headers | Permisos |
|--------|----------|-------------|---------|----------|
| GET | `/api/v1/admin/audit-logs` | Obtener logs de auditoría | `Authorization: Bearer {token}` | Solo admin |
| GET | `/api/v1/admin/audit-logs/{audit_id}` | Detalle de log específico | `Authorization: Bearer {token}` | Solo admin |

#### **Health Checks**
| Método | Endpoint | Descripción | Headers |
|--------|----------|-------------|---------|
| GET | `/health` | Health check básico | - |
| GET | `/health/detailed` | Health check detallado | - |
| GET | `/health/ready` | Readiness check (K8s) | - |
| GET | `/health/live` | Liveness check (K8s) | - |

#### Ejemplo Request/Response:

**POST /mcp**
```json
{
  "jsonrpc": "2.0",
  "id": "order_123",
  "method": "tools/call",
  "params": {
    "name": "create_order",
    "arguments": { "customer_phone": "+1234567890", "items": [...] }
  }
}
```
**Response**
```json
{
  "jsonrpc": "2.0",
  "id": "order_123",
  "result": {
    "content": [
      { "type": "text", "text": "✅ Pedido creado exitosamente..." }
    ]
  }
}
```

---

## 7. Esquema de Base de Datos Completo

### 7.1. Esquemas de la API Backend (basado en OpenAPI)

**Usuarios (users)**
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  hashed_password VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'staff' NOT NULL,
  is_active BOOLEAN DEFAULT true,
  is_superuser BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Clientes (customers)**
```sql
CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  phone_number VARCHAR(32) UNIQUE NOT NULL,
  name VARCHAR(128) NOT NULL,
  email VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Categorías de Menú (menu_categories)**
```sql
CREATE TABLE menu_categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Items de Menú (menu_items)**
```sql
CREATE TABLE menu_items (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL,
  is_available BOOLEAN DEFAULT true,
  category_id INT NOT NULL REFERENCES menu_categories(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Estados de Pedidos (order_statuses)**
```sql
CREATE TABLE order_statuses (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL, -- 'pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'
  description TEXT
);
```

**Pedidos (orders)**
```sql
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  customer_id INT NOT NULL REFERENCES customers(id),
  status_id INT NOT NULL REFERENCES order_statuses(id),
  total_amount NUMERIC(10,2) DEFAULT 0.0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  estimated_prep_time INT, -- minutos
  order_number VARCHAR(32) UNIQUE
);
```

**Items de Pedido (order_items)**
```sql
CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id INT NOT NULL REFERENCES menu_items(id),
  quantity INT NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10,2) NOT NULL,
  special_instructions TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Logs de Auditoría (audit_logs)**
```sql
CREATE TABLE audit_logs (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id),
  user_role VARCHAR(50) NOT NULL,
  action VARCHAR(50) NOT NULL, -- 'CREATE', 'UPDATE', 'DELETE', 'LOGIN', etc.
  table_name VARCHAR(50) NOT NULL,
  record_id INT,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**API Keys (api_keys)**
```sql
CREATE TABLE api_keys (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  key_hash VARCHAR(255) UNIQUE NOT NULL,
  service_name VARCHAR(100) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  permissions TEXT NOT NULL, -- JSON string con permisos
  created_by INT NOT NULL REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_used TIMESTAMP,
  expires_at TIMESTAMP
);
```

**Inventario (inventory)**
```sql
CREATE TABLE inventory (
  id SERIAL PRIMARY KEY,
  menu_item_id INT UNIQUE NOT NULL REFERENCES menu_items(id),
  quantity INT NOT NULL DEFAULT 0,
  min_stock INT DEFAULT 5,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 7.2. Índices para Optimización
```sql
-- Índices para búsquedas frecuentes
CREATE INDEX idx_customers_phone ON customers(phone_number);
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status_id);
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_menu_item ON order_items(menu_item_id);
CREATE INDEX idx_menu_items_category ON menu_items(category_id);
CREATE INDEX idx_menu_items_available ON menu_items(is_available);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX idx_audit_logs_table_action ON audit_logs(table_name, action);
CREATE INDEX idx_api_keys_hash ON api_keys(key_hash);
CREATE INDEX idx_api_keys_service ON api_keys(service_name);
```

### 7.3. Estados temporales (Redis)
```yaml
# Gestión de sesiones MCP
session:{session_id}:
  user_id: string
  ai_model: string
  created_at: timestamp
  last_activity: timestamp
  context: object

# Cache de menú disponible
menu:available:
  categories: array
  items: array
  last_updated: timestamp
  ttl: 300 # 5 minutos

# Estado de pedidos en tiempo real
order:status:{order_id}:
  status: string
  progress: number # 0-100
  estimated_ready_time: timestamp
  last_updated: timestamp
  ttl: 3600 # 1 hora

# Cache de autenticación
auth:token:{token_hash}:
  user_id: integer
  role: string
  permissions: array
  expires_at: timestamp

# Rate limiting
rate_limit:{ip_or_user}:{endpoint}:
  count: integer
  ttl: 60 # 1 minuto
```

---

## 8. Manejo de Errores y Códigos de Respuesta

### 8.1. Códigos de Error MCP Específicos

```yaml
# Códigos de error del servidor MCP
MCP_ERROR_CODES:
  # Errores de autenticación (1000-1099)
  1001: "INVALID_TOKEN"           # Token JWT inválido o expirado
  1002: "INSUFFICIENT_PERMISSIONS" # Permisos insuficientes para la acción
  1003: "RATE_LIMIT_EXCEEDED"     # Límite de requests excedido
  1004: "API_KEY_INVALID"         # API Key inválida o expirada
  
  # Errores de validación (1100-1199)
  1101: "INVALID_PAYLOAD"         # Payload JSON malformado
  1102: "MISSING_REQUIRED_FIELD"  # Campo requerido faltante
  1103: "INVALID_FIELD_TYPE"      # Tipo de campo incorrecto
  1104: "INVALID_FIELD_VALUE"     # Valor de campo fuera de rango
  
  # Errores de negocio (1200-1299)
  1201: "CUSTOMER_NOT_FOUND"      # Cliente no encontrado
  1202: "MENU_ITEM_NOT_AVAILABLE" # Item de menú no disponible
  1203: "INSUFFICIENT_STOCK"      # Stock insuficiente
  1204: "ORDER_NOT_FOUND"         # Pedido no encontrado
  1205: "INVALID_ORDER_STATUS"    # Estado de pedido inválido
  
  # Errores de sistema (1300-1399)
  1301: "API_DOWNSTREAM_ERROR"    # Error en API backend
  1302: "DATABASE_ERROR"          # Error de base de datos
  1303: "REDIS_ERROR"            # Error de Redis
  1304: "TIMEOUT_ERROR"          # Timeout en operación
  1305: "CIRCUIT_BREAKER_OPEN"   # Circuit breaker activado
  
  # Errores MCP específicos (1400-1499)
  1401: "TOOL_NOT_FOUND"         # Herramienta MCP no encontrada
  1402: "RESOURCE_NOT_FOUND"     # Recurso MCP no encontrado
  1403: "INVALID_JSONRPC"        # Request JSON-RPC malformado
  1404: "MCP_PROTOCOL_ERROR"     # Error del protocolo MCP
```

### 8.2. Formato de Respuestas de Error MCP

**Error estándar JSON-RPC:**
```json
{
  "jsonrpc": "2.0",
  "id": "req_001",
  "error": {
    "code": 1201,
    "message": "Customer not found",
    "data": {
      "error_code": "CUSTOMER_NOT_FOUND",
      "details": "No customer found with phone number +1234567890",
      "request_id": "req_001",
      "timestamp": "2024-01-15T14:30:25.123Z",
      "retry_after": null,
      "help_url": "https://docs.restaurant-mcp.com/errors#1201"
    }
  }
}
```

**Error de herramienta MCP:**
```json
{
  "jsonrpc": "2.0",
  "id": "order_001",
  "result": {
    "content": [
      {
        "type": "text",
        "text": "❌ Error al crear pedido: Stock insuficiente para Pizza Margherita. Disponible: 0, Solicitado: 2"
      }
    ],
    "isError": true,
    "errorCode": "INSUFFICIENT_STOCK",
    "errorDetails": {
      "menu_item_id": 2,
      "menu_item_name": "Pizza Margherita",
      "available_stock": 0,
      "requested_quantity": 2
    }
  }
}
```

### 8.3. Flujos de Fallback y Recuperación

#### **Circuit Breaker Pattern**
```python
# Configuración de circuit breaker
CIRCUIT_BREAKER_CONFIG = {
    "failure_threshold": 5,      # Fallos consecutivos para abrir
    "recovery_timeout": 60,      # Segundos antes de intentar recuperación
    "expected_exception": [
        "ConnectionError",
        "TimeoutError",
        "HTTPStatusError"
    ]
}

# Estados del circuit breaker
CIRCUIT_STATES = {
    "CLOSED": "Normal operation",
    "OPEN": "Blocking requests",
    "HALF_OPEN": "Testing recovery"
}
```

#### **Estrategias de Fallback**
```yaml
get_available_menu:
  primary: "GET /api/v1/menu/available"
  fallback: "Redis cache menu:available"
  timeout: 5s
  retry_count: 3

create_order:
  primary: "POST /api/v1/orders"
  fallback: "Queue in Redis order:pending:{id}"
  timeout: 10s
  retry_count: 1
  
get_order_status:
  primary: "GET /api/v1/orders/{id}"
  fallback: "Redis cache order:status:{id}"
  timeout: 3s
  retry_count: 2
```

### 8.4. Logging de Errores Estructurado

**Ejemplo de log de error crítico:**
```json
{
  "timestamp": "2024-01-15T14:30:25.123Z",
  "level": "error",
  "event": "tool_call_failed",
  "session_id": "sess_abc123",
  "user_id": "ai_claude_001",
  "tool_name": "create_order",
  "request_id": "req_order_002",
  "duration_ms": 5000,
  "status": "error",
  "error_code": "API_TIMEOUT",
  "error_message": "Request timeout after 5 seconds",
  "customer_phone": "+1234567890",
  "api_endpoint": "POST /api/v1/orders",
  "api_response_time_ms": 5000,
  "api_status_code": null,
  "fallback_used": false,
  "retry_attempt": 0,
  "max_retries": 3,
  "circuit_breaker_state": "CLOSED",
  "stack_trace": "Traceback (most recent call last)...",
  "context": {
    "order_items_count": 3,
    "total_amount": 39.50
  }
}
```

**Ejemplo de log de recuperación exitosa:**
```json
{
  "timestamp": "2024-01-15T14:31:15.456Z",
  "level": "info",
  "event": "fallback_success",
  "session_id": "sess_abc123",
  "user_id": "ai_claude_001",
  "tool_name": "get_available_menu",
  "request_id": "req_menu_003",
  "duration_ms": 150,
  "status": "success",
  "primary_endpoint": "GET /api/v1/menu/available",
  "fallback_source": "Redis cache menu:available",
  "fallback_age_seconds": 180,
  "circuit_breaker_state": "OPEN",
  "cache_hit": true
}
```

### 8.5. Alertas y Monitoreo de Errores

**Prometheus Metrics para errores:**
```yaml
# Métricas de error
mcp_errors_total{tool="create_order", error_code="INSUFFICIENT_STOCK"}: 15
mcp_errors_total{tool="get_available_menu", error_code="API_TIMEOUT"}: 3
mcp_circuit_breaker_state{endpoint="/api/v1/orders"}: 1  # 0=CLOSED, 1=OPEN, 2=HALF_OPEN
mcp_fallback_used_total{tool="get_available_menu", source="redis"}: 45
mcp_error_rate{tool="create_order"}: 0.02  # 2%

# Alertas críticas
- alert: HighErrorRate
  expr: rate(mcp_errors_total[5m]) > 0.05
  for: 2m
  
- alert: CircuitBreakerOpen
  expr: mcp_circuit_breaker_state > 0
  for: 1m

- alert: APIDownstreamDown
  expr: increase(mcp_errors_total{error_code="API_DOWNSTREAM_ERROR"}[5m]) > 10
  for: 1m
```

---

## 9. Criterios de Aceptación Detallados

- [ ] **Latencia**: El 95% de las llamadas a `create_order` responden en < 1.5s
- [ ] **Seguridad**: Solo IAs autenticadas pueden crear pedidos; intentos no autorizados logueados
- [ ] **Escalabilidad**: El sistema soporta al menos 100 conexiones concurrentes sin caída de rendimiento (>99.9% uptime)
- [ ] **Auditoría**: Toda acción queda registrada con `session_id`, `user_id`, `tool_name` y `status`
- [ ] **Resiliencia**: Falla de API downstream se resuelve con fallback o error MCP estructurado
- [ ] **Correctitud**: Todos los campos requeridos en requests y responses validados (esquema JSON)

---

## 9. Riesgos Técnicos y Mitigación

| Riesgo                  | Impacto      | Mitigación                           |
|-------------------------|--------------|--------------------------------------|
| Caída de API REST       | Alto         | Circuit Breaker, fallback Redis      |
| Ataques DoS             | Alto         | Rate limiting, firewall, Nginx rules |
| Fugas de memoria        | Medio        | Monitoreo Prometheus, alertas        |
| Token inválido/expirado | Medio        | Validación JWT, logs de intento      |
| Concurrencia extrema    | Alto         | Pool de conexiones, autoescalado     |
| Errores de integración  | Medio        | Pruebas E2E y mocks                  |

---

## 10. Plan de Testing

### Tipos de Pruebas

- **Unitarias:** Para cada herramienta MCP (`create_order`, `get_available_menu`), validando inputs y outputs
- **Integración:** Pruebas E2E desde IA hasta DB, simulando pedidos reales
- **Carga/Performance:** Simulación de 100+ IAs creando pedidos concurrentes; validando tiempos y errores
- **Seguridad:** Pruebas de autenticación (OAuth2), intentos de acceso no autorizado, rate limiting
- **Resiliencia:** Simulación de caídas de API REST, chequeo de circuit breaker y recuperación automática
- **Auditoría/Logs:** Validación de logs completos por cada request, correlación de `session_id`, `user_id`, etc.

### Ejemplo de Test Automatizado

```python
def test_create_order_latency():
    start = time.time()
    resp = client.post("/mcp", json=payload, headers=headers)
    assert resp.status_code == 200
    assert resp.json()["result"]["isError"] is False
    assert (time.time() - start) < 1.5  # segundos
```

---

# 📌 Referencias y Recursos Oficiales

- **FastMCP:** [https://github.com/jlowin/fastmcp](/jlowin/fastmcp)
- **FastAPI:** [https://github.com/tiangolo/fastapi](/tiangolo/fastapi)
- **PostgreSQL:** [https://github.com/postgres/postgres](/postgres/postgres)
- **Redis:** [https://github.com/redis/docs](/redis/docs)
- **Structlog:** [https://github.com/hynek/structlog](/hynek/structlog)
- **Docker:** [https://github.com/docker/docs](/docker/docs)
- **Nginx:** [https://github.com/nginx/nginx.org](/nginx/nginx.org)
- **Prometheus:** [https://github.com/prometheus/prometheus](/prometheus/prometheus)
- **Grafana:** [https://github.com/grafana/grafana](/grafana/grafana)
- **OAuth2 Proxy:** [https://github.com/oauth2-proxy/oauth2-proxy](/oauth2-proxy/oauth2-proxy)

---

¿Necesitas ejemplos de código más detallados, plantillas de Docker Compose o scripts de monitoreo? Solicítalo y te los genero automáticamente.