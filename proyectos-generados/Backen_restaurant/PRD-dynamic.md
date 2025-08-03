```markdown
# Product Requirements Document (PRD)
**Producto:** Backend API para Sistema de Restaurante con FastAPI  
**Versión:** 1.0  
**Fecha:** 2024-06-30  
**Responsable:** Product Manager Senior

---

## 1. Executive Summary

El objetivo de este proyecto es desarrollar un servidor API robusto en Python utilizando FastAPI, con documentación automática vía Swagger, gestionando toda la operación de un restaurante (clientes, menú, inventario, pedidos, estados). El sistema será la base para una futura integración con una IA conversacional que atenderá pedidos vía WhatsApp de manera autónoma, permitiendo también administración manual y vistas especializadas (cocina, dashboard).

---

## 2. Problem Statement

Actualmente, los restaurantes que desean automatizar y digitalizar su operación enfrentan dificultades con sistemas fragmentados, sin integración nativa con canales modernos (WhatsApp), ni soporte para IA conversacional. Además, suelen carecer de APIs bien documentadas y escalables que permitan evolucionar hacia modelos inteligentes y analíticos, y que garanticen integridad de datos (ej. evitar duplicados de clientes).

---

## 3. Goals and Success Metrics

### Objetivos Principales
- API RESTful en Python/FastAPI, documentada con Swagger.
- Modelo de datos relacional robusto (clientes, menú, inventario, pedidos, estados).
- Integración futura con IA conversacional para WhatsApp (registro, validación y pedidos).
- Panel administrativo y vistas para cocina.
- Prevención de duplicidad de clientes por número de teléfono.
- Escalabilidad, alta disponibilidad y seguridad.

### Métricas de Éxito Específicas

#### Rendimiento y Disponibilidad
- **Tiempo de respuesta de endpoints críticos:** < 300ms (p95) para 1000 usuarios concurrentes
  - `POST /api/customers/verify-or-create`: < 200ms
  - `GET /api/menu/available`: < 100ms (desde cache)
  - `POST /api/orders`: < 500ms (incluye validaciones y stock)
- **SLA de disponibilidad:** 99.9% uptime mensual (máximo 43 minutos downtime/mes)
- **Tasa de éxito de operaciones:**
  - Creación de pedidos válidos: > 98%
  - Verificación/creación de clientes: > 99.5%
  - Consultas de menú: > 99.9%

#### Integridad de Datos
- **0% duplicados** en clientes por número de teléfono
- **0% overselling** de inventario (no ventas de stock inexistente)
- **100% consistencia** de estados de pedido (sin estados inválidos)
- **< 1 segundo** de latencia en actualizaciones de stock tras pedido exitoso

#### Calidad de API y Documentación
- **100% cobertura** de endpoints en documentación Swagger
- **100% de endpoints** con ejemplos de request/response
- **100% de códigos de error** documentados con ejemplos específicos
- **Zero breaking changes** sin versionado adecuado

#### Experiencia de Usuario (IA/MCP)
- **< 5 segundos** tiempo total para flujo completo de pedido vía IA
- **< 2 segundos** respuesta a consultas de estado de pedido
- **100% de errores** retornados con códigos específicos y mensajes actionables
- **> 95%** de requests de servicios MCP procesados sin rate limiting

#### Operaciones y Monitoreo
- **< 1 minuto** tiempo de detección de fallos críticos
- **< 5 minutos** tiempo de alerta automática ante problemas
- **100% de transacciones** registradas en audit logs
- **Zero data loss** en caso de fallos de sistema

---

## 4. User Personas and Use Cases

### Personas
- **Cliente Final:** Realiza pedidos vía WhatsApp.
- **Empleado Restaurante:** Administra menú, inventario, pedidos desde dashboard.
- **Cocinero:** Visualiza y gestiona órdenes en preparación.
- **Administrador/Supervisor:** Consulta métricas, estados, y realiza pedidos manuales.
- **IA Conversacional:** Interactúa vía API para gestionar clientes y pedidos automáticamente.

### Casos de Uso Detallados

#### UC001: Cliente Nuevo Realiza Pedido vía WhatsApp/IA
**Actor Principal:** IA Conversacional (vía MCP)  
**Flujo Principal:**
1. Cliente envía mensaje "Quiero una pizza margherita" a WhatsApp
2. IA Conversacional procesa el mensaje y extrae intent de pedido
3. IA consulta `POST /api/customers/verify-or-create` con número de teléfono
4. Sistema valida que no existe cliente, crea nuevo registro
5. IA consulta `GET /api/menu/available` para mostrar opciones
6. Cliente selecciona items específicos y cantidades
7. IA valida disponibilidad y stock con `GET /api/inventory`
8. IA crea pedido con `POST /api/orders` incluyendo items y total
9. Sistema valida stock, descuenta inventario, confirma pedido
10. IA notifica a cliente tiempo estimado y número de pedido

**Flujos Alternativos:**
- 4a. Cliente ya existe → Sistema retorna datos existentes (is_new: false)
- 8a. Stock insuficiente → Sistema retorna error específico con items disponibles
- 8b. Item no disponible → IA sugiere alternativas del menú

**Criterios de Aceptación:**
- Cliente creado sin duplicados por teléfono
- Inventario actualizado automáticamente
- Tiempo de respuesta total < 5 segundos
- Manejo de errores claro y específico

#### UC002: Cliente Existente Consulta Estado de Pedido
**Actor Principal:** IA Conversacional (vía MCP)  
**Flujo Principal:**
1. Cliente pregunta "¿Cómo va mi pedido?" a WhatsApp
2. IA identifica al cliente por número de teléfono
3. IA consulta `GET /api/orders/customer/{customer_id}` para obtener pedidos activos
4. Sistema retorna pedidos ordenados por fecha (más recientes primero)
5. IA consulta `GET /api/orders/{order_id}/status` para estado específico
6. IA traduce estado técnico a mensaje amigable para cliente
7. IA proporciona tiempo estimado restante si aplica

**Criterios de Aceptación:**
- Identificación correcta de cliente por teléfono
- Estados en tiempo real y precisos
- Mensajes comprensibles para el cliente
- Soporte para múltiples pedidos activos

#### UC003: Administrador Gestiona Menú desde Dashboard
**Actor Principal:** Empleado Restaurante  
**Flujo Principal:**
1. Admin se autentica con `POST /api/auth/login`
2. Dashboard carga con `GET /api/menu/items` (requiere JWT)
3. Admin selecciona "Agregar nuevo item"
4. Admin completa formulario: nombre, descripción, precio, categoría
5. Sistema valida datos y crea item con `POST /api/menu/items`
6. Sistema actualiza caché de menú disponible
7. Dashboard muestra confirmación y actualiza lista

**Flujos Alternativos:**
- 5a. Datos inválidos → Sistema muestra errores específicos por campo
- 2a. Token expirado → Redirige a login automáticamente

**Criterios de Aceptación:**
- Validación de campos obligatorios
- Actualización inmediata de menú disponible
- Cache invalidation automática
- Audit log de cambios

#### UC004: Cocinero Actualiza Estado de Pedido
**Actor Principal:** Cocinero  
**Flujo Principal:**
1. Cocinero accede a vista de cocina (autenticada)
2. Sistema muestra `GET /api/orders/status/confirmed` (pedidos en preparación)
3. Cocinero selecciona pedido específico
4. Sistema muestra detalles con `GET /api/orders/{order_id}`
5. Cocinero marca "Comenzar preparación"
6. Sistema actualiza con `PUT /api/orders/{order_id}/status` → "preparing"
7. Al terminar, cocinero marca "Listo para entrega"
8. Sistema actualiza estado → "ready"
9. IA/WhatsApp notifica automáticamente al cliente

**Criterios de Aceptación:**
- Vista en tiempo real de pedidos pendientes
- Estados actualizados instantáneamente
- Notificación automática al cliente
- Tiempo de preparación registrado

#### UC005: Sistema Maneja Concurrencia en Inventario
**Actor Principal:** Sistema (múltiples IA/usuarios simultáneos)  
**Flujo Principal:**
1. Dos clientes solicitan el mismo item simultáneamente (ej. último stock)
2. IA 1 consulta inventario disponible → 1 unidad
3. IA 2 consulta inventario disponible → 1 unidad  
4. IA 1 intenta crear pedido con `POST /api/orders`
5. Sistema procesa transacción, descuenta stock exitosamente
6. IA 2 intenta crear pedido con el mismo item
7. Trigger de base de datos detecta stock insuficiente
8. Sistema retorna error específico a IA 2
9. IA 2 informa al cliente y sugiere alternativas

**Criterios de Aceptación:**
- No overselling de inventario
- Manejo atómico de transacciones
- Errores específicos y actionables
- Sugerencias automáticas de alternativas

#### UC006: Administrador Analiza Métricas de Operación
**Actor Principal:** Administrador/Supervisor  
**Flujo Principal:**
1. Admin accede a dashboard analytics (requiere JWT admin)
2. Sistema muestra `GET /api/admin/reports/sales` con métricas del día
3. Admin selecciona filtros: fecha, tipo de pedido, estado
4. Sistema consulta `GET /api/admin/reports/inventory` para stock crítico
5. Dashboard muestra gráficos de ventas, items populares, tiempos promedio
6. Admin identifica items con stock bajo
7. Admin actualiza inventario directamente desde el dashboard

**Criterios de Aceptación:**
- Métricas en tiempo real
- Filtros funcionales y rápidos
- Alertas de stock crítico
- Capacidad de acción directa desde analytics

---

## 5. Feature Requirements

### Funcionalidades Principales
1. **Gestión de Clientes**
   - Alta automática por número de teléfono (único, sin duplicados).
   - Consulta por número.
2. **Gestión de Menú**
   - CRUD de categorías y productos.
   - Consulta de disponibilidad y detalle.
3. **Gestión de Inventario**
   - Control de stock, unidades, mínimos.
   - Validación de stock en pedidos.
4. **Gestión de Pedidos**
   - Alta de pedidos (vía WhatsApp/IA o manual).
   - Asociar pedido a cliente y productos.
   - Estados del pedido: pendiente, preparando, listo, entregado, cancelado.
   - Detalle de items y validación de stock/precio.
5. **Panel Administrativo**
   - Dashboard para gestión/consulta de menú, inventario y pedidos.
   - Vistas especializadas para cocina.
6. **Documentación API**
   - Swagger UI con ejemplos y esquemas de petición/respuesta.
7. **Seguridad**
   - Autenticación JWT para endpoints administrativos.
   - Rate limiting (SlowAPI) y validación avanzada de inputs (Pydantic).
8. **Escalabilidad y Disponibilidad**
   - Despliegue con Docker Compose, Nginx/Traefik, PostgreSQL HA y Redis.
   - Health checks y Prometheus para monitoreo.
9. **Integrabilidad**
   - API lista para integración con motores de IA conversacional.

---

## 6. Technical Specifications

### Tecnologías Clave Detectadas
- **Backend:** Python (/python/cpython), FastAPI (/tiangolo/fastapi), Uvicorn (/encode/uvicorn)
- **ORM y Base de Datos:** SQLAlchemy (/sqlalchemy/sqlalchemy), SQLModel (/fastapi/sqlmodel), Alembic (/sqlalchemy/alembic), PostgreSQL (/postgres/postgres)
- **Documentación:** Swagger UI (/swagger-api/swagger-ui)
- **Cache:** Redis (/redis/docs)
- **Infraestructura:** Docker (/docker/docs), Docker Compose (/docker/compose), Nginx (/nginx/nginx.org), Traefik (/traefik/traefik)
- **Seguridad:** JWT (/tymondesigns/jwt-auth), José (/panva/jose)
- **Rate Limiting:** SlowAPI (/laurents/slowapi)
- **Validación:** Pydantic (/pydantic/pydantic)
- **Logging y Monitoreo:** structlog (/hynek/structlog), Prometheus (/prometheus/prometheus)
- **WhatsApp/IA:** WhatsApp MCP (/lharries/whatsapp-mcp), IA Conversacional (/samchon/nestia)

### Arquitectura de Base de Datos (resumen)
- **Tablas:** customers, menu_categories, menu_items, inventory, order_statuses, orders, order_items
- **Relaciones:** 1:N entre clientes-pedidos, menú-categorías, pedidos-items, etc.
- **Migraciones:** Alembic

### API Endpoints Clave (ejemplo)
- `POST /api/customers/verify-or-create`
- `GET /api/customers/by-phone/{phone_number}`
- `GET /api/menu/available`
- `POST /api/orders`
- `PUT /api/orders/{order_id}/status`

### Seguridad y Escalabilidad
- Autenticación JWT, CORS, trusted hosts
- Redis para caché y sesiones
- PostgreSQL replicado y modo HA
- Uvicorn multi-worker, balanceador Nginx/Traefik
- Rate limiting por usuario/IP

### Monitoreo y Observabilidad
- Health checks API y BD/Redis
- Prometheus + logging estructurado

---

## 7. Implementation Timeline

| Semana | Entregables principales                |
|--------|----------------------------------------|
| 1      | Setup repositorio, estructura base API, modelo de datos y migraciones Alembic |
| 2      | Implementación endpoints clientes, menú, inventario, pedidos (CRUD básico)    |
| 3      | Integración validaciones clave, stock, unicidad, precios actualizados         |
| 4      | Documentación Swagger y ejemplos; pruebas unitarias de endpoints              |
| 5      | Seguridad: JWT, CORS, rate limiting, validación de datos                     |
| 6      | Infraestructura: Docker, Compose, PostgreSQL HA, Redis, Nginx/Traefik        |
| 7      | Panel administrativo inicial y vistas cocina                                 |
| 8      | Monitoreo (Prometheus, health checks), logging estructurado                  |
| 9      | Pruebas de carga, performance, ajuste de configuración                       |
| 10     | Revisión final, documentación operativa y despliegue                         |

---

## 8. Risk Assessment

| Riesgo                                  | Impacto | Probabilidad | Mitigación                               |
|------------------------------------------|---------|--------------|------------------------------------------|
| Complejidad de integración WhatsApp/IA   | Alto    | Media        | Abstraer API y documentar bien contratos |
| Duplicidad de clientes por validaciones  | Medio   | Baja         | Índices únicos y pruebas automáticas     |
| Escalabilidad insuficiente bajo carga    | Alto    | Media        | Benchmarking y tuning en etapas tempranas|
| Fallos de infraestructura (BD, cache)    | Alto    | Baja         | HA, health checks, backups automáticos   |
| Gaps en seguridad o validación de datos  | Medio   | Media        | Uso estricto de Pydantic, JWT, rate limit|
| Falta de documentación clara             | Alto    | Baja         | Uso de Swagger y revisión por pares      |

---

## 9. Success Criteria

- El 100% de los endpoints está documentado y probado (Swagger).
- Los pedidos a través de WhatsApp se procesan correctamente (flujo completo, sin duplicados).
- El sistema soporta al menos 1000 usuarios concurrentes con <800ms de respuesta en picos.
- Panel administrativo y vistas de cocina operativas y usables.
- Sistema monitoreado, seguro y con alta disponibilidad comprobada (>99.9% uptime).
- Preparado para integración con motor IA conversacional sin refactorización mayor.

---

> **Notas Técnicas y Referencias:**  
> - Todos los repositorios oficiales de tecnologías usadas están identificados con su Context7 ID correspondiente para facilitar consulta y ampliación de documentación o ejemplos reales de código.
> - [Enlace a FastAPI](https://github.com/tiangolo/fastapi), [Swagger UI](https://github.com/swagger-api/swagger-ui), [Alembic](https://github.com/sqlalchemy/alembic), [SQLAlchemy](https://github.com/sqlalchemy/sqlalchemy), [PostgreSQL](https://github.com/postgres/postgres), [SQLModel](https://github.com/fastapi/sqlmodel), [Redis](https://github.com/redis/docs), [Uvicorn](https://github.com/encode/uvicorn), [Nginx](https://github.com/nginx/nginx.org), [Traefik](https://github.com/traefik/traefik), [Docker](https://github.com/docker/docs), [Prometheus](https://github.com/prometheus/prometheus), [structlog](https://github.com/hynek/structlog), [SlowAPI](https://github.com/laurents/slowapi), [Pydantic](https://github.com/pydantic/pydantic), [WhatsApp MCP](https://github.com/lharries/whatsapp-mcp), [IA Conversacional](https://github.com/samchon/nestia).

¿Deseas ampliar la documentación técnica de algún módulo específico (ej. autenticación JWT, migraciones Alembic, endpoints FastAPI) o necesitas ejemplos de código real para los flujos principales?
```
