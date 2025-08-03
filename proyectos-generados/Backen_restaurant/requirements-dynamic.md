# Documento de Requisitos Técnicos – Backend API Restaurante con FastAPI

---

## 1. Resumen Ejecutivo

### Problema Específico
Restaurantes requieren automatizar la gestión de pedidos, inventario, menú y clientes para operar de manera eficiente y escalar servicios digitales (ej. pedidos por WhatsApp, dashboard, cocina). El reto es implementar un backend robusto, bien documentado y seguro, que permita integración futura con sistemas de IA conversacional.

### Solución Técnica
Desarrollar una API RESTful en **Python 3.11+** usando **FastAPI 0.109+** para exponer endpoints documentados (Swagger) sobre una base de datos PostgreSQL, gestionando: clientes, pedidos, menú, inventario y estados. El sistema será escalable, seguro y preparado para integraciones de IA y dashboards de administración.

---

## 2. Stack Tecnológico

| Herramienta         | Versión             | Rol/Justificación                           | Alternativas Consideradas        |
|---------------------|---------------------|----------------------------------------------|----------------------------------|
| Python              | 3.11+               | Lenguaje principal; robusto y moderno        | Node.js, Go                     |
| FastAPI             | 0.109+              | API rápida, validación, Swagger embebido     | Flask, Django REST, Express.js   |
| Uvicorn             | 0.27+               | ASGI server, alto rendimiento                | Gunicorn, Hypercorn             |
| SQLAlchemy          | 2.0+                | ORM flexible y maduro                       | Django ORM, Tortoise ORM         |
| Alembic             | 1.12+               | Migraciones de esquema SQL                   | Django migrations                |
| PostgreSQL          | 15+                  | Base de datos relacional avanzada            | MySQL, MariaDB, SQLite          |
| Redis               | 7+                  | Cache y sesiones                            | Memcached                       |
| Docker/Compose      | 2.22+               | Orquestación y despliegue                    | Podman, Kubernetes (futuro)      |
| Nginx/Traefik       | 1.25+/2.11+         | Balanceo de carga y reverse proxy            | HAProxy                         |
| SlowAPI             | 0.1.8+              | Rate limiting para FastAPI                   | Custom middleware, Redis scripts |
| Pydantic            | 2.5+                | Validación de datos, tipado estricto         | Marshmallow                     |
| structlog           | 24.1.0+             | Logging estructurado                         | standard logging, loguru        |
| Prometheus          | 2.51+                | Métricas y monitoreo                         | Grafana, Datadog                |
| JWT/Jose            | 3.3+ (pyjwt/jose)   | Autenticación basada en tokens               | OAuth2, session cookies         |
| Swagger UI          | 5.11+               | Auto-documentación interactiva               | ReDoc                           |

---

## 3. Requisitos Funcionales

### 3.1. Casos de Uso Clave

#### 1. **Registrar o Verificar Cliente por WhatsApp**
- **Endpoint:** `POST /api/customers/verify-or-create`
- **Flujo:**
    1. Recibe número de teléfono y datos.
    2. Si existe, retorna cliente y flag `is_new: false`.
    3. Si no, crea cliente y retorna datos con `is_new: true`.

##### Ejemplo de Request
```json
{
  "phone_number": "+573001234567",
  "name": "Juan Pérez",
  "email": "juan@email.com"
}
```
##### Ejemplo de Response (nuevo)
```json
{
  "id": 123,
  "phone_number": "+573001234567",
  "name": "Juan Pérez",
  "email": "juan@email.com",
  "created_at": "2025-01-15T10:30:00Z",
  "is_new": true
}
```

#### 2. **Consulta de Menú y Disponibilidad**
- **Endpoint:** `GET /api/menu/available`
- **Flujo:** Devuelve solo items disponibles, cacheados en Redis por 5 min.
- **Request:** Sin parámetros.
- **Response:** Lista de items y disponibilidad.

#### 3. **Creación de Pedido**
- **Endpoint:** `POST /api/orders`
- **Flujo:**
    1. Recibe `customer_id`, tipo, items y notas.
    2. Valida stock y estado de items.
    3. Descuenta inventario, crea pedido y detalles.
    4. Retorna pedido creado y tiempo estimado.

##### Ejemplo de Request
```json
{
  "customer_id": 123,
  "order_type": "whatsapp",
  "items": [
    {"menu_item_id": 15, "quantity": 2, "special_instructions": "Sin cebolla"},
    {"menu_item_id": 8, "quantity": 1}
  ],
  "notes": "Entrega rápida por favor"
}
```
##### Ejemplo de Response (éxito)
```json
{
  "id": 789,
  "customer_id": 123,
  "status": "pendiente",
  "total_amount": 45.50,
  "order_type": "whatsapp",
  "items": [
    {"menu_item_id": 15, "name": "Hamburguesa Clásica", "quantity": 2, "unit_price": 18.00, "subtotal": 36.00},
    {"menu_item_id": 8, "name": "Papas Fritas", "quantity": 1, "unit_price": 9.50, "subtotal": 9.50}
  ],
  "estimated_time": 25,
  "created_at": "2025-01-15T10:35:00Z"
}
```
##### Ejemplo de Error (stock insuficiente)
```json
{
  "error": "insufficient_stock",
  "message": "Stock insuficiente para Hamburguesa Especial. Disponible: 2, Solicitado: 5",
  "available_quantity": 2,
  "suggested_alternatives": [
    {"item_id": 16, "name": "Hamburguesa Clásica", "available": 10}
  ]
}
```

#### 4. **Cambio de Estado de Pedido**
- **Endpoint:** `PUT /api/orders/{order_id}/status`
- **Uso:** Cocina actualiza a "preparando", "listo", "entregado", etc.

#### 5. **Dashboard y Vista de Cocina**
- **Endpoints:** (a definir, ej: `/api/dashboard/orders`, `/api/kitchen/orders`)
- **Funcionalidad:** Listar, filtrar, actualizar pedidos y marcar disponibilidad.

---

### 3.2. Validaciones Clave
- Teléfono único por cliente.
- Stock suficiente antes de descontar inventario.
- Precio y disponibilidad del menú actualizados.
- Estados de pedidos secuenciales y auditables.

---

## 4. Requisitos No Funcionales

### 4.1. Rendimiento y Escalabilidad

| Endpoint                       | 100 usuarios | 500 usuarios | 1000 usuarios |
|--------------------------------|--------------|--------------|---------------|
| `GET /api/menu/available`      | <100ms       | <150ms       | <200ms        |
| `POST /api/orders`             | <300ms       | <500ms       | <800ms        |
| `POST /api/customers/verify...`| <200ms       | <300ms       | <400ms        |

- Throughput objetivo:
  - 100 usuarios concurrentes: **800-1000 req/s**
  - 500 usuarios: **600-800 req/s**
  - 1000 usuarios: **400-600 req/s**
- **Cache Redis** para menú y consultas frecuentes.
- **Despliegue multi-worker** (4 por instancia, escalable horizontalmente).

### 4.2. Seguridad
- Autenticación JWT (expiración: 1h, refresh: 7d).
- Validación estricta de datos con Pydantic.
- Rate limiting: **10 pedidos/min por IP** (SlowAPI).
- CORS restringido a dominios confiables.
- HTTPS obligatorio en producción.

### 4.3. Disponibilidad y Resiliencia
- SLA objetivo: **99.9%** (máx. 8.77h downtime/año).
- PostgreSQL con replicación y failover (docker-compose HA).
- Health checks en `/health` (BD + Redis).
- Backups automáticos diarios, retención 30 días.

### 4.4. Observabilidad
- Métricas Prometheus vía `prometheus_fastapi_instrumentator`.
- Logging estructurado con structlog y trazabilidad por request.

---

## 5. Arquitectura y Flujos de Datos

### 5.1. Diagrama General (ASCII)

```ascii
         ┌───────────────┐
         │  WhatsApp/IA  │
         └──────┬────────┘
                │
         ┌──────▼──────┐
         │  FastAPI    │
         │  (Uvicorn)  │
         └───┬───┬─────┘
        ┌────▼─┐ │
        │Redis │ │
        └──┬───┘ │
   ┌──────▼─────▼───────┐
   │    PostgreSQL      │
   │ (con replicación)  │
   └────────────────────┘
         │
   ┌─────▼─────┐
   │ Dashboard │
   └───────────┘
```

### 5.2. Flujo de Pedido (Secuencia)

```ascii
[Cliente WhatsApp] 
      | POST /customers/verify-or-create
      v
[API FastAPI] -- consulta --> [PostgreSQL]
      | <--- respuesta/creación cliente
      |
      | GET /menu/available
      v
[API FastAPI] -- consulta --> [Redis] -- fallback --> [PostgreSQL]
      | <--- menú cache/disponible
      |
      | POST /orders
      v
[API FastAPI] -- transacción --> [PostgreSQL] (stock, pedido, detalles)
      | <--- confirmación pedido
```

---

## 6. APIs y Endpoints

### 6.1. Documentación Swagger
- Todos los endpoints deben usar anotaciones OpenAPI completas: descripción, parámetros, ejemplos, respuestas y códigos de error.

#### Ejemplo de Esquema OpenAPI FastAPI
```python
@app.post(
    "/api/customers/verify-or-create",
    response_model=CustomerPublic,
    summary="Registrar o verificar cliente por teléfono",
    responses={
        200: {"description": "Cliente encontrado o creado"},
        400: {"description": "Datos inválidos"}
    }
)
async def verify_or_create_customer(...):
    ...
```

---

## 6.2. Esquemas de Datos (Pydantic/SQLModel)

### Modelos Base SQLModel

#### Cliente (Customer)
```python
from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional

class CustomerBase(SQLModel):
    phone_number: str = Field(max_length=20, description="Número de teléfono único")
    name: str = Field(max_length=100, description="Nombre completo del cliente")
    email: Optional[str] = Field(default=None, max_length=100)
    address: Optional[str] = Field(default=None, description="Dirección del cliente")

class Customer(CustomerBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class CustomerCreate(CustomerBase):
    pass

class CustomerUpdate(SQLModel):
    name: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None

class CustomerPublic(CustomerBase):
    id: int
    created_at: datetime
    is_new: bool = Field(description="True si el cliente fue creado en esta request")

class CustomerVerifyOrCreate(SQLModel):
    phone_number: str = Field(description="Número de teléfono para verificar/crear")
    name: str = Field(description="Nombre del cliente si necesita ser creado")
    email: Optional[str] = None
    address: Optional[str] = None
```

#### Categorías de Menú (Categories)
```python
class CategoryBase(SQLModel):
    name: str = Field(max_length=100, description="Nombre de la categoría")
    description: Optional[str] = Field(default=None, description="Descripción de la categoría")
    display_order: int = Field(default=1, ge=1, description="Orden de visualización")
    is_active: bool = Field(default=True, description="Categoría activa/inactiva")

class Category(CategoryBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class CategoryCreate(CategoryBase):
    pass

class CategoryUpdate(SQLModel):
    name: Optional[str] = Field(default=None, max_length=100)
    description: Optional[str] = None
    display_order: Optional[int] = Field(default=None, ge=1)
    is_active: Optional[bool] = None

class CategoryPublic(CategoryBase):
    id: int
    items_count: int = Field(description="Número de items en esta categoría")
    created_at: datetime
    updated_at: datetime

class CategoryWithItems(CategoryPublic):
    items: list['MenuItemPublic'] = Field(description="Items de menú en esta categoría")
```

#### Menú (MenuItems)
```python
class MenuItemBase(SQLModel):
    name: str = Field(max_length=100, description="Nombre del item")
    description: Optional[str] = Field(default=None, description="Descripción del item")
    price: float = Field(gt=0, description="Precio unitario")
    category_id: int = Field(description="ID de la categoría")
    is_available: bool = Field(default=True, description="Disponibilidad del item")
    preparation_time: Optional[int] = Field(default=None, description="Tiempo de preparación en minutos")

class MenuItem(MenuItemBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)

class MenuItemCreate(MenuItemBase):
    pass

class MenuItemUpdate(SQLModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = Field(default=None, gt=0)
    category_id: Optional[int] = None
    is_available: Optional[bool] = None
    preparation_time: Optional[int] = None

class MenuItemPublic(MenuItemBase):
    id: int
    category_name: str = Field(description="Nombre de la categoría")
    current_stock: Optional[int] = Field(description="Stock disponible si aplica")

class MenuAvailable(SQLModel):
    categories: list[dict] = Field(description="Categorías con items disponibles")
    total_items: int = Field(description="Total de items disponibles")
    last_updated: datetime = Field(description="Última actualización del menú")
```

#### Pedidos (Orders)
```python
class OrderItemBase(SQLModel):
    menu_item_id: int = Field(description="ID del item del menú")
    quantity: int = Field(gt=0, description="Cantidad solicitada")
    unit_price: float = Field(gt=0, description="Precio unitario al momento del pedido")
    subtotal: float = Field(gt=0, description="Subtotal (quantity * unit_price)")

class OrderItem(OrderItemBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    order_id: int = Field(foreign_key="orders.id")

class OrderItemCreate(SQLModel):
    menu_item_id: int = Field(description="ID del item del menú")
    quantity: int = Field(gt=0, description="Cantidad solicitada")

class OrderItemPublic(OrderItemBase):
    id: int
    menu_item_name: str = Field(description="Nombre del item del menú")

class OrderBase(SQLModel):
    customer_id: int = Field(description="ID del cliente")
    notes: Optional[str] = Field(default=None, description="Notas adicionales del pedido")

class Order(OrderBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    status_id: int = Field(foreign_key="order_statuses.id", default=1)
    total_amount: float = Field(gt=0, description="Total del pedido")
    order_type: str = Field(default="whatsapp", description="Tipo de pedido")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class OrderCreate(SQLModel):
    customer_phone: str = Field(description="Teléfono del cliente para verificar/crear")
    customer_name: str = Field(description="Nombre del cliente")
    items: list[OrderItemCreate] = Field(description="Items del pedido")
    notes: Optional[str] = None

class OrderUpdate(SQLModel):
    notes: Optional[str] = None
    status_id: Optional[int] = None

class OrderPublic(OrderBase):
    id: int
    status: str = Field(description="Nombre del estado actual")
    total_amount: float
    order_type: str
    items: list[OrderItemPublic]
    estimated_time: Optional[int] = Field(description="Tiempo estimado en minutos")
    created_at: datetime
    updated_at: datetime

class OrderStatusUpdate(SQLModel):
    status_id: int = Field(description="ID del nuevo estado")
    notes: Optional[str] = Field(description="Notas del cambio de estado")
```

#### Inventario (Inventory)
```python
class InventoryBase(SQLModel):
    item_name: str = Field(max_length=100, description="Nombre del item de inventario")
    current_stock: int = Field(ge=0, description="Stock actual")
    min_stock: int = Field(default=0, ge=0, description="Stock mínimo")
    unit: Optional[str] = Field(default=None, max_length=20, description="Unidad de medida")

class Inventory(InventoryBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    last_updated: datetime = Field(default_factory=datetime.utcnow)

class InventoryCreate(InventoryBase):
    pass

class InventoryUpdate(SQLModel):
    current_stock: Optional[int] = Field(default=None, ge=0)
    min_stock: Optional[int] = Field(default=None, ge=0)
    unit: Optional[str] = None

class InventoryPublic(InventoryBase):
    id: int
    last_updated: datetime
    status: str = Field(description="normal, low, out_of_stock")

class StockAdjustment(SQLModel):
    adjustment: int = Field(description="Cantidad a ajustar (positivo para aumentar, negativo para reducir)")
    reason: str = Field(description="Razón del ajuste")
```

#### Autenticación (Auth)
```python
class UserLogin(SQLModel):
    username: str = Field(description="Nombre de usuario")
    password: str = Field(description="Contraseña")

class UserCreate(SQLModel):
    username: str = Field(max_length=50, description="Nombre de usuario único")
    email: str = Field(max_length=100, description="Email único")
    password: str = Field(min_length=8, description="Contraseña (mínimo 8 caracteres)")
    role: str = Field(default="staff", description="Rol: admin, staff, kitchen")

class TokenResponse(SQLModel):
    access_token: str = Field(description="JWT access token")
    refresh_token: str = Field(description="JWT refresh token")
    token_type: str = Field(default="bearer")
    expires_in: int = Field(description="Tiempo de expiración en segundos")
    user: dict = Field(description="Información básica del usuario")

class TokenRefresh(SQLModel):
    refresh_token: str = Field(description="Refresh token para obtener nuevo access token")

class PasswordResetRequest(SQLModel):
    email: str = Field(description="Email del usuario para reset")

class PasswordReset(SQLModel):
    token: str = Field(description="Token de reset recibido por email")
    new_password: str = Field(min_length=8, description="Nueva contraseña")
```

#### Auditoría y Logs (Audit)
```python
class AuditLogBase(SQLModel):
    table_name: str = Field(max_length=50, description="Nombre de la tabla afectada")
    record_id: int = Field(description="ID del registro afectado")
    action: str = Field(max_length=20, description="Acción: CREATE, UPDATE, DELETE")
    old_values: Optional[dict] = Field(default=None, description="Valores anteriores (JSON)")
    new_values: Optional[dict] = Field(default=None, description="Valores nuevos (JSON)")
    user_id: Optional[int] = Field(default=None, description="ID del usuario que realizó la acción")
    user_role: Optional[str] = Field(default=None, description="Rol del usuario")
    ip_address: Optional[str] = Field(default=None, description="Dirección IP del usuario")
    user_agent: Optional[str] = Field(default=None, description="User agent del cliente")

class AuditLog(AuditLogBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class AuditLogPublic(AuditLogBase):
    id: int
    timestamp: datetime
    user_name: Optional[str] = Field(description="Nombre del usuario si está disponible")

class AuditLogFilters(SQLModel):
    table_name: Optional[str] = Field(default=None, description="Filtrar por tabla")
    action: Optional[str] = Field(default=None, description="Filtrar por acción")
    user_id: Optional[int] = Field(default=None, description="Filtrar por usuario")
    record_id: Optional[int] = Field(default=None, description="Filtrar por registro")
    date_from: Optional[datetime] = Field(default=None, description="Fecha desde")
    date_to: Optional[datetime] = Field(default=None, description="Fecha hasta")

class AuditSummary(SQLModel):
    total_actions: int = Field(description="Total de acciones auditadas")
    actions_by_type: dict[str, int] = Field(description="Resumen por tipo de acción")
    actions_by_table: dict[str, int] = Field(description="Resumen por tabla")
    most_active_users: list[dict] = Field(description="Usuarios más activos")
    recent_actions: list[AuditLogPublic] = Field(description="Últimas 10 acciones")

# Modelos para MCP API Keys (mencionados en la BD)
class MCPApiKeyBase(SQLModel):
    service_name: str = Field(max_length=50, description="Nombre del servicio MCP")
    description: Optional[str] = Field(default=None, description="Descripción del servicio")
    is_active: bool = Field(default=True, description="API Key activa")
    rate_limit: Optional[int] = Field(default=None, description="Límite de requests por minuto")

class MCPApiKey(MCPApiKeyBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    api_key: str = Field(description="API Key hasheada")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    last_used: Optional[datetime] = Field(default=None)

class MCPApiKeyCreate(SQLModel):
    service_name: str = Field(max_length=50)
    description: Optional[str] = None
    rate_limit: Optional[int] = Field(default=1000, description="Requests por minuto")

class MCPApiKeyPublic(MCPApiKeyBase):
    id: int
    api_key_preview: str = Field(description="Primeros 8 caracteres de la key")
    created_at: datetime
    last_used: Optional[datetime]
    usage_count: int = Field(description="Número total de usos")
```

#### Respuestas Paginadas
```python
from typing import Generic, TypeVar

T = TypeVar('T')

class PaginatedResponse(SQLModel, Generic[T]):
    items: list[T] = Field(description="Lista de items en la página actual")
    total: int = Field(description="Total de items disponibles")
    page: int = Field(description="Página actual")
    size: int = Field(description="Tamaño de página")
    pages: int = Field(description="Total de páginas disponibles")
    has_next: bool = Field(description="True si hay página siguiente")
    has_prev: bool = Field(description="True si hay página anterior")

class PaginationParams(SQLModel):
    page: int = Field(default=1, ge=1, description="Número de página")
    size: int = Field(default=20, ge=1, le=100, description="Tamaño de página")

class OrderFilters(SQLModel):
    status: Optional[str] = Field(default=None, description="Filtrar por estado")
    customer_id: Optional[int] = Field(default=None, description="Filtrar por cliente")
    order_type: Optional[str] = Field(default=None, description="Filtrar por tipo de pedido")
    date_from: Optional[datetime] = Field(default=None, description="Fecha desde")
    date_to: Optional[datetime] = Field(default=None, description="Fecha hasta")
```

---

### 6.3. Respuestas de Error Estandarizadas

#### Estructura Global de Errores
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Mensaje descriptivo para el usuario",
    "details": {
      // Información específica del error
    },
    "timestamp": "2025-07-31T23:42:27Z",
    "request_id": "req_123456789"
  }
}
```

#### Códigos de Error por Categoría

##### Autenticación y Autorización (401, 403)
```json
// Token inválido o expirado
{
  "error": {
    "code": "AUTH_INVALID_TOKEN",
    "message": "Token de autenticación inválido o expirado",
    "details": {
      "token_status": "expired",
      "expires_at": "2025-07-31T20:00:00Z"
    }
  }
}

// Acceso no autorizado
{
  "error": {
    "code": "FORBIDDEN_ACCESS",
    "message": "No tienes permisos para acceder a este recurso",
    "details": {
      "required_role": "admin",
      "current_role": "staff"
    }
  }
}
```

##### Validación de Datos (422)
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Datos de entrada inválidos",
    "details": {
      "field_errors": [
        {
          "field": "phone_number",
          "message": "El formato del teléfono es inválido",
          "received": "invalid_phone"
        },
        {
          "field": "quantity",
          "message": "La cantidad debe ser mayor a 0",
          "received": -1
        }
      ]
    }
  }
}
```

##### Recursos No Encontrados (404)
```json
{
  "error": {
    "code": "CUSTOMER_NOT_FOUND",
    "message": "Cliente no encontrado",
    "details": {
      "customer_id": 123,
      "search_criteria": "phone_number"
    }
  }
}

{
  "error": {
    "code": "ORDER_NOT_FOUND",
    "message": "Pedido no encontrado",
    "details": {
      "order_id": 456
    }
  }
}
```

##### Errores de Negocio (400)
```json
// Stock insuficiente
{
  "error": {
    "code": "STOCK_INSUFFICIENT",
    "message": "Stock insuficiente para procesar el pedido",
    "details": {
      "item_id": 789,
      "item_name": "Pizza Margherita",
      "requested_quantity": 5,
      "available_quantity": 2
    }
  }
}

// Menú no disponible
{
  "error": {
    "code": "MENU_ITEM_UNAVAILABLE",
    "message": "El item del menú no está disponible actualmente",
    "details": {
      "item_id": 101,
      "item_name": "Pasta Carbonara",
      "reason": "out_of_ingredients"
    }
  }
}
```

##### Rate Limiting (429)
```json
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Límite de requests excedido",
    "details": {
      "limit": 100,
      "window": "1 minute",
      "retry_after": 45,
      "service": "whatsapp"
    }
  }
}
```

##### Errores del Servidor (500)
```json
{
  "error": {
    "code": "INTERNAL_SERVER_ERROR",
    "message": "Error interno del servidor",
    "details": {
      "error_id": "err_987654321",
      "support_contact": "support@restaurant.com"
    }
  }
}

{
  "error": {
    "code": "DATABASE_CONNECTION_ERROR",
    "message": "Error de conexión con la base de datos",
    "details": {
      "retry_after": 30,
      "status": "investigating"
    }
  }
}
```

#### Manejo de Errores por Endpoint

##### POST /api/customers/verify-or-create
- `422`: VALIDATION_ERROR (teléfono inválido, datos faltantes)
- `400`: CUSTOMER_ALREADY_EXISTS (si se requiere creación única)
- `429`: RATE_LIMIT_EXCEEDED
- `500`: INTERNAL_SERVER_ERROR, DATABASE_CONNECTION_ERROR

##### POST /api/orders
- `422`: VALIDATION_ERROR (datos inválidos)
- `404`: CUSTOMER_NOT_FOUND, MENU_ITEM_NOT_FOUND
- `400`: STOCK_INSUFFICIENT, MENU_ITEM_UNAVAILABLE, ORDER_TOTAL_INVALID
- `429`: RATE_LIMIT_EXCEEDED
- `500`: INTERNAL_SERVER_ERROR

##### GET /api/menu/available
- `404`: MENU_EMPTY (si no hay items disponibles)
- `429`: RATE_LIMIT_EXCEEDED
- `500`: CACHE_ERROR, INTERNAL_SERVER_ERROR

##### Endpoints Administrativos (requieren JWT)
- `401`: AUTH_INVALID_TOKEN, AUTH_EXPIRED_TOKEN
- `403`: FORBIDDEN_ACCESS
- Más errores específicos según el endpoint

#### Middleware de Manejo de Errores
```python
# Ejemplo de implementación en FastAPI
@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "code": exc.detail.get("code", "HTTP_ERROR"),
                "message": exc.detail.get("message", str(exc.detail)),
                "details": exc.detail.get("details", {}),
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "request_id": str(uuid.uuid4())
            }
        }
    )
```

---

## 7. Esquemas de Base de Datos

### Tablas Principales (PostgreSQL)

#### Clientes (customers)
```sql
CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  phone_number VARCHAR(20) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100),
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Categorías de Menú (menu_categories)
```sql
CREATE TABLE menu_categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE
);
```

#### Elementos del Menú (menu_items)
```sql
CREATE TABLE menu_items (
  id SERIAL PRIMARY KEY,
  category_id INTEGER REFERENCES menu_categories(id),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  is_available BOOLEAN DEFAULT TRUE,
  preparation_time INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Inventario (inventory)
```sql
CREATE TABLE inventory (
  id SERIAL PRIMARY KEY,
  item_name VARCHAR(100) NOT NULL,
  current_stock INTEGER NOT NULL DEFAULT 0,
  min_stock INTEGER DEFAULT 0,
  unit VARCHAR(20),
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Pedidos (orders) y Detalles (order_items)
```sql
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER REFERENCES customers(id),
  status_id INTEGER REFERENCES order_statuses(id),
  total_amount DECIMAL(10,2) NOT NULL,
  order_type VARCHAR(20) DEFAULT 'whatsapp',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id INTEGER REFERENCES menu_items(id),
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL
);
```

#### Estados de Pedido (order_statuses)
```sql
CREATE TABLE order_statuses (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Estados iniciales del sistema
INSERT INTO order_statuses (name, description, display_order) VALUES
('pending', 'Pedido recibido, esperando confirmación', 1),
('confirmed', 'Pedido confirmado, en preparación', 2),
('preparing', 'En cocina, siendo preparado', 3),
('ready', 'Listo para entrega/recolección', 4),
('delivered', 'Entregado al cliente', 5),
('cancelled', 'Pedido cancelado', 6);
```

#### Usuarios Administrativos (admin_users)
```sql
CREATE TABLE admin_users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'staff', -- 'admin', 'staff', 'kitchen'
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### API Keys para Servicios MCP (mcp_api_keys)
```sql
CREATE TABLE mcp_api_keys (
  id SERIAL PRIMARY KEY,
  service_name VARCHAR(50) NOT NULL, -- 'whatsapp', 'ia-conversational'
  api_key VARCHAR(255) UNIQUE NOT NULL,
  rate_limit_per_minute INTEGER DEFAULT 100,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_used TIMESTAMP,
  total_requests BIGINT DEFAULT 0
);
```

#### Logs de Auditoría (audit_logs)
```sql
CREATE TABLE audit_logs (
  id SERIAL PRIMARY KEY,
  table_name VARCHAR(50) NOT NULL,
  record_id INTEGER NOT NULL,
  action VARCHAR(10) NOT NULL, -- 'INSERT', 'UPDATE', 'DELETE'
  old_values JSONB,
  new_values JSONB,
  user_id INTEGER REFERENCES admin_users(id),
  mcp_service VARCHAR(50), -- Si la acción viene de MCP
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Índices para Optimización
```sql
-- Índices para búsquedas frecuentes
CREATE INDEX idx_customers_phone ON customers(phone_number);
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status_id);
CREATE INDEX idx_orders_created ON orders(created_at);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_menu_items_category ON menu_items(category_id);
CREATE INDEX idx_menu_items_available ON menu_items(is_available);
CREATE INDEX idx_inventory_stock ON inventory(current_stock);
CREATE INDEX idx_audit_logs_table_record ON audit_logs(table_name, record_id);
CREATE INDEX idx_mcp_keys_service ON mcp_api_keys(service_name, is_active);
```

### Triggers para Auditoría y Consistencia
```sql
-- Trigger para actualizar timestamp de orders
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_orders_updated_at 
    BEFORE UPDATE ON orders 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_customers_updated_at 
    BEFORE UPDATE ON customers 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Trigger para validar stock antes de crear order_items
CREATE OR REPLACE FUNCTION check_inventory_before_order()
RETURNS TRIGGER AS $$
DECLARE
    available_stock INTEGER;
BEGIN
    SELECT current_stock INTO available_stock 
    FROM inventory i 
    JOIN menu_items mi ON mi.name = i.item_name 
    WHERE mi.id = NEW.menu_item_id;
    
    IF available_stock IS NULL OR available_stock < NEW.quantity THEN
        RAISE EXCEPTION 'Stock insuficiente para el item %', NEW.menu_item_id;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER check_stock_before_order_item
    BEFORE INSERT ON order_items
    FOR EACH ROW EXECUTE FUNCTION check_inventory_before_order();
```

### Restricciones de Integridad Referencial
```sql
-- Restricciones adicionales para integridad
ALTER TABLE orders ADD CONSTRAINT chk_orders_total_positive 
    CHECK (total_amount >= 0);

ALTER TABLE order_items ADD CONSTRAINT chk_order_items_quantity_positive 
    CHECK (quantity > 0);

ALTER TABLE order_items ADD CONSTRAINT chk_order_items_price_positive 
    CHECK (unit_price >= 0);

ALTER TABLE inventory ADD CONSTRAINT chk_inventory_stock_non_negative 
    CHECK (current_stock >= 0);

ALTER TABLE menu_items ADD CONSTRAINT chk_menu_items_price_positive 
    CHECK (price > 0);

-- Constraint para roles válidos
ALTER TABLE admin_users ADD CONSTRAINT chk_admin_users_role 
    CHECK (role IN ('admin', 'staff', 'kitchen'));

-- Constraint para servicios MCP válidos
ALTER TABLE mcp_api_keys ADD CONSTRAINT chk_mcp_services 
    CHECK (service_name IN ('whatsapp', 'ia-conversational'));
```

---

## 7.1. Migraciones y Versionado de Base de Datos (Alembic)

### Configuración de Alembic

#### alembic.ini
```ini
# Configuración principal de Alembic
[alembic]
script_location = alembic
prepend_sys_path = .
version_path_separator = os
sqlalchemy.url = postgresql://user:pass@localhost:5432/restaurant_db

[loggers]
keys = root,sqlalchemy,alembic

[handlers]
keys = console

[formatters]
keys = generic

[logger_root]
level = WARN
handlers = console
qualname =

[logger_sqlalchemy]
level = WARN
handlers =
qualname = sqlalchemy.engine

[logger_alembic]
level = INFO
handlers =
qualname = alembic

[handler_console]
class = StreamHandler
args = (sys.stderr,)
level = NOTSET
formatter = generic

[formatter_generic]
format = %(levelname)-5.5s [%(name)s] %(message)s
datefmt = %H:%M:%S
```

#### env.py (Configuración del entorno)
```python
from logging.config import fileConfig
from sqlalchemy import engine_from_config, pool
from alembic import context
import os
import sys

# Agregar el directorio raíz al path para importar modelos
sys.path.append(os.path.dirname(os.path.dirname(os.path.realpath(__file__))))

from app.models import *  # Importar todos los modelos SQLModel
from sqlmodel import SQLModel

# Configuración de Alembic
config = context.config

# Configurar logging
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Metadatos para auto-generación
target_metadata = SQLModel.metadata

def get_url():
    """Obtener URL de base de datos desde variables de entorno"""
    return os.getenv("DATABASE_URL", "postgresql://user:pass@localhost:5432/restaurant_db")

def run_migrations_offline() -> None:
    """Ejecutar migraciones en modo offline"""
    url = get_url()
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
        compare_server_default=True,
    )

    with context.begin_transaction():
        context.run_migrations()

def run_migrations_online() -> None:
    """Ejecutar migraciones en modo online"""
    configuration = config.get_section(config.config_ini_section)
    configuration["sqlalchemy.url"] = get_url()
    
    connectable = engine_from_config(
        configuration,
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection, 
            target_metadata=target_metadata,
            compare_type=True,
            compare_server_default=True,
        )

        with context.begin_transaction():
            context.run_migrations()

if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
```

### Ejemplos de Migraciones

#### Migración Inicial (20250801_000001_initial_schema.py)
```python
"""Initial schema creation

Revision ID: 000001
Revises: 
Create Date: 2025-08-01 00:00:01.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers
revision = '000001'
down_revision = None
branch_labels = None
depends_on = None

def upgrade() -> None:
    """Crear esquema inicial"""
    # Tabla customers
    op.create_table('customers',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('phone_number', sa.String(length=20), nullable=False),
        sa.Column('name', sa.String(length=100), nullable=False),
        sa.Column('email', sa.String(length=100), nullable=True),
        sa.Column('address', sa.Text(), nullable=True),
        sa.Column('created_at', sa.TIMESTAMP(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
        sa.Column('updated_at', sa.TIMESTAMP(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('phone_number')
    )
    
    # Índices para customers
    op.create_index('idx_customers_phone', 'customers', ['phone_number'])
    
    # Tabla menu_categories
    op.create_table('menu_categories',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(length=100), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('is_active', sa.Boolean(), server_default=sa.text('TRUE'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    
    # Tabla menu_items
    op.create_table('menu_items',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('category_id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(length=100), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('price', sa.DECIMAL(precision=10, scale=2), nullable=False),
        sa.Column('is_available', sa.Boolean(), server_default=sa.text('TRUE'), nullable=False),
        sa.Column('preparation_time', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.TIMESTAMP(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
        sa.ForeignKeyConstraint(['category_id'], ['menu_categories.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.CheckConstraint('price > 0', name='chk_menu_items_price_positive')
    )
    
    # Continuar con las demás tablas...
    # (Se omite por brevedad, pero incluiría todas las tablas)

def downgrade() -> None:
    """Eliminar esquema inicial"""
    op.drop_table('menu_items')
    op.drop_table('menu_categories')
    op.drop_index('idx_customers_phone')
    op.drop_table('customers')
```

#### Migración de Nuevas Columnas (20250801_000002_add_order_priority.py)
```python
"""Add priority field to orders

Revision ID: 000002
Revises: 000001
Create Date: 2025-08-01 12:00:00.000000

"""
from alembic import op
import sqlalchemy as sa

revision = '000002'
down_revision = '000001'
branch_labels = None
depends_on = None

def upgrade() -> None:
    """Agregar campo de prioridad a pedidos"""
    # Agregar nueva columna
    op.add_column('orders', sa.Column('priority', sa.String(length=20), 
                                    server_default='normal', nullable=False))
    
    # Agregar constraint para valores válidos
    op.create_check_constraint(
        'chk_orders_priority_valid',
        'orders',
        "priority IN ('low', 'normal', 'high', 'urgent')"
    )
    
    # Agregar índice para consultas por prioridad
    op.create_index('idx_orders_priority', 'orders', ['priority'])

def downgrade() -> None:
    """Eliminar campo de prioridad"""
    op.drop_index('idx_orders_priority')
    op.drop_constraint('chk_orders_priority_valid', 'orders', type_='check')
    op.drop_column('orders', 'priority')
```

#### Migración de Datos (20250801_000003_populate_default_states.py)
```python
"""Populate default order states

Revision ID: 000003
Revises: 000002
Create Date: 2025-08-01 15:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.sql import table, column

revision = '000003'
down_revision = '000002'
branch_labels = None
depends_on = None

def upgrade() -> None:
    """Insertar estados de pedido por defecto"""
    # Definir tabla temporal para inserts
    order_statuses = table('order_statuses',
        column('name', sa.String),
        column('description', sa.String),
        column('display_order', sa.Integer),
        column('is_active', sa.Boolean)
    )
    
    # Insertar estados por defecto
    op.bulk_insert(order_statuses, [
        {'name': 'pending', 'description': 'Pedido recibido, esperando confirmación', 'display_order': 1, 'is_active': True},
        {'name': 'confirmed', 'description': 'Pedido confirmado, en preparación', 'display_order': 2, 'is_active': True},
        {'name': 'preparing', 'description': 'En cocina, siendo preparado', 'display_order': 3, 'is_active': True},
        {'name': 'ready', 'description': 'Listo para entrega/recolección', 'display_order': 4, 'is_active': True},
        {'name': 'delivered', 'description': 'Entregado al cliente', 'display_order': 5, 'is_active': True},
        {'name': 'cancelled', 'description': 'Pedido cancelado', 'display_order': 6, 'is_active': True}
    ])

def downgrade() -> None:
    """Eliminar estados por defecto"""
    op.execute("DELETE FROM order_statuses WHERE name IN ('pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled')")
```

### Convenciones de Migraciones

#### Nomenclatura de Archivos
```
YYYYMMDD_HHMMSS_description.py
Ejemplos:
- 20250801_000001_initial_schema.py
- 20250801_120000_add_order_priority.py
- 20250801_150000_populate_default_states.py
- 20250802_093000_add_inventory_tracking.py
```

#### Convenciones de Nombres
```python
# Tablas: snake_case plural
customers, menu_items, order_statuses

# Columnas: snake_case
created_at, phone_number, is_active

# Índices: idx_table_column(s)
idx_customers_phone, idx_orders_status, idx_menu_items_category

# Foreign Keys: fk_table_referenced_table
fk_orders_customers, fk_order_items_orders

# Check Constraints: chk_table_description
chk_orders_total_positive, chk_menu_items_price_positive

# Unique Constraints: uk_table_column(s)
uk_customers_phone, uk_admin_users_email
```

#### Comandos Útiles de Alembic
```bash
# Generar nueva migración automáticamente
alembic revision --autogenerate -m "Add user preferences table"

# Crear migración vacía (para datos)
alembic revision -m "Populate default menu categories"

# Aplicar migraciones
alembic upgrade head

# Aplicar migración específica
alembic upgrade 000002

# Revertir última migración
alembic downgrade -1

# Revertir a migración específica
alembic downgrade 000001

# Ver historial de migraciones
alembic history --verbose

# Ver migración actual
alembic current

# Generar SQL sin ejecutar
alembic upgrade head --sql
```

#### Mejores Prácticas para Migraciones
1. **Siempre crear downgrade()**: Toda migración debe poder revertirse
2. **Probar en ambiente de desarrollo**: Nunca aplicar directo a producción
3. **Backup antes de migrar**: Especialmente en producción
4. **Migraciones pequeñas**: Una funcionalidad por migración
5. **Validar datos**: Verificar integridad después de migrar
6. **Usar transacciones**: Para operaciones que pueden fallar
7. **Documentar cambios complejos**: Comentarios en el código

---

## 8. Criterios de Aceptación Medibles

- **Registro/Verificación Cliente:** 99.5% de requests con respuesta <200ms; no duplicados por teléfono.
- **Creación de Pedido:** 99% éxito en pedidos válidos; stock actualizado; error claro si insuficiente.
- **Consulta de Menú:** 95% de respuestas servidas desde cache Redis.
- **Autenticación:** 100% endpoints críticos protegidos con JWT.
- **Disponibilidad:** 99.9% uptime mensual; health check monitoreado.
- **Swagger:** 100% endpoints documentados y probados vía Swagger UI.

---

## 9. Riesgos Técnicos y Mitigaciones

| Riesgo                                 | Probabilidad | Impacto | Mitigación                                        |
|----------------------------------------|--------------|---------|---------------------------------------------------|
| Duplicidad de clientes por teléfono    | Media        | Alta    | Restricción UNIQUE + validación Pydantic          |
| Pérdida de pedidos por caída de BD     | Baja         | Alta    | Replicación, health checks, backups automáticos   |
| Lentitud en consulta de menú           | Media        | Media   | Uso de Redis cache TTL 5 min                      |
| Sobrecarga por spam en pedidos         | Media        | Alta    | Rate limiting (SlowAPI), logging y alertas        |
| Desincronización stock-inventario      | Baja         | Alta    | Transacciones atómicas en pedidos                 |
| Fugas de datos sensibles (GDPR)        | Baja         | Alta    | Encriptación, logging seguro, revisión periódica  |

---

## 10. Plan de Testing

### 10.1. Tipos de Pruebas

- **Unitarias:** Pruebas de validación de modelos, lógica de negocio, utilidades.
    - Ejemplo: Verificar validación de teléfono, cálculo de subtotal.
- **Integración:** Endpoints principales (`POST /orders`, `GET /menu/available`), flujo completo de pedido.
- **Carga/Performance:** Simulación con locust/ab, stress a 1000 req/s.
    - Medir latencia, throughput, error rate.
- **E2E/Automatizadas:** Cypress o Playwright sobre Swagger UI y Dashboard.
- **Seguridad:** Pruebas de inyección SQL, CSRF, rate limiting, JWT expirado.
- **Resiliencia:** Simulación de fallo de BD, caída de Redis, failover, recuperación.
- **Backup/Restore:** Validar procedimientos automáticos y manuales.

### 10.2. Indicadores de Éxito

- 90%+ cobertura de tests unitarios.
- <1% error rate bajo carga máxima documentada.
- Recuperación automática ante caída de 1 nodo de PostgreSQL.

---

## Anexos

### Repositorios Oficiales Context7-DeepWiki

- [FastAPI](https://github.com/tiangolo/fastapi) `/tiangolo/fastapi`
- [SQLAlchemy](https://github.com/sqlalchemy/sqlalchemy) `/sqlalchemy/sqlalchemy`
- [Alembic](https://github.com/sqlalchemy/alembic) `/sqlalchemy/alembic`
- [PostgreSQL](https://github.com/postgres/postgres) `/postgres/postgres`
- [Swagger UI](https://github.com/swagger-api/swagger-ui) `/swagger-api/swagger-ui`
- [SQLModel](https://github.com/fastapi/sqlmodel) `/fastapi/sqlmodel`
- [Redis Docs](https://github.com/redis/docs) `/redis/docs`
- [Uvicorn](https://github.com/encode/uvicorn) `/encode/uvicorn`
- [Nginx](https://github.com/nginx/nginx.org) `/nginx/nginx.org`
- [Traefik](https://github.com/traefik/traefik) `/traefik/traefik`
- [Docker Compose](https://github.com/docker/compose) `/docker/compose`
- [Prometheus](https://github.com/prometheus/prometheus) `/prometheus/prometheus`
- [structlog](https://github.com/hynek/structlog) `/hynek/structlog`
- [SlowAPI](https://github.com/laurents/slowapi) `/laurents/slowapi`
- [Pydantic](https://github.com/pydantic/pydantic) `/pydantic/pydantic`

---

¿Necesitas ejemplos de código más detallados para cada endpoint, plantillas de migraciones Alembic, o una guía de despliegue Docker completa? Indícalo y lo genero automáticamente.