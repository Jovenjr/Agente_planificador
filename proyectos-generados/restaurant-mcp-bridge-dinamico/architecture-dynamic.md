# 📑 Documento de Arquitectura Técnica — Servidor MCP para Gestión de Pedidos en Restaurante

---

## 1. Visión Arquitectónica General

El servidor MCP (Model Context Protocol) actúa como un **puente inteligente** entre sistemas de IA conversacional (Claude, GPT, etc.) y la API REST de tu restaurante. Su objetivo es exponer, de forma segura y controlada, funcionalidades de gestión de pedidos, menú, clientes y recursos contextuales, usando el protocolo MCP y transportes modernos (Streamable HTTP y stdio).

**Características Principales:**
- Stateless y escalable en producción (Streamable HTTP)
- Desarrollo local y testing simplificado (stdio)
- Seguridad robusta (OAuth 2.1, API Keys)
- Observabilidad y trazabilidad de extremo a extremo (Prometheus, Grafana, Structlog)
- Integración transparente con FastAPI, PostgreSQL y Redis

---

## 2. Diagrama de Componentes (ASCII)

```
+-------------------------+             +---------------------+              +-------------------+
|      IA Cliente         |   HTTP/WS   |   Servidor MCP      |   HTTP API   |   API Restaurante  |
| (Claude, GPT, etc.)     +-----------> | (FastMCP, Python)   +------------> | (FastAPI, Python)  |
|                         |             |  - Auth (OAuth2.1)  |              |  - PostgreSQL DB   |
|                         |             |  - Tools/Resources  |              |  - Redis           |
|                         |             |  - Prompts/Session  |              +-------------------+
+-------------------------+             |  - Logging/Audit    |
                                         |  - Métricas         |
                                         +---------------------+
                                             |
                                             |
                                         +-------+
                                         | Redis |
                                         +-------+
                                             |
                                         +----------+
                                         | Prometheus|
                                         | Grafana   |
                                         +----------+
```

---

## 3. Justificación de Decisiones Técnicas

### a) **FastMCP como framework MCP**
- Repositorio: [jlowin/fastmcp](https://github.com/jlowin/fastmcp)
- **Ventaja**: Implementación Pythonic, robusta, con decorators, integración nativa de transportes, documentación y soporte activo.

### b) **Transportes Streamable HTTP (producción) y stdio (desarrollo)**
- Stateless, fácil de escalar y balancear (HTTP estándar).
- stdio permite pruebas unitarias y debugging sin overhead de red.
- Flexibilidad para soportar WebSocket y SSE si se requiere.

### c) **Seguridad**
- OAuth 2.1 en la capa MCP: garantiza autenticación y scopes granulados para IA.
- API Keys + Idempotency para comunicación MCP → API Restaurante.
- Rate limiting y logs de auditoría con Structlog.

### d) **Persistencia y Cache**
- PostgreSQL para datos estructurados de pedidos/clientes.
- Redis para gestión de sesiones activas, caché y recuperación de estado (fallos o reconexiones).

### e) **Observabilidad**
- Prometheus + Grafana para métricas, alertas y dashboards.
- Estructura de logs JSON para trazabilidad y análisis forense.

### f) **Despliegue y Escalabilidad**
- Contenedores Docker y orquestación vía Docker Compose.
- Balanceo por Nginx (least_conn) para repartir carga entre múltiples instancias MCP.
- Health checks y readiness probes expuestos.

---

## 4. Patrones de Diseño Aplicables

- **Adapter Pattern**: El servidor MCP traduce el protocolo MCP a llamadas HTTP REST internas.
- **Command Pattern**: Cada tool MCP es un comando invocable con su propio input schema.
- **Circuit Breaker / Fallback**: Protección ante fallos de la API downstream (fallback a cache Redis).
- **Middleware**: Para trazabilidad, autenticación, rate limiting y logging.
- **Factory Pattern**: Inicialización de transportes según entorno (producción/desarrollo).
- **Statelessness**: Modo streamable-http garantiza escalabilidad y recuperación simple.

---

## 5. Consideraciones de Escalabilidad

- **Horizontal**: Streamable HTTP permite instanciar múltiples réplicas MCP (stateless). Nginx distribuye carga.
- **Vertical**: Cada instancia puede configurarse con recursos dedicados (CPU, RAM).
- **Autoescalado**: Alertas Prometheus disparan automatización para añadir/reducir instancias.
- **Persistencia independiente**: Redis y PostgreSQL están desacoplados y pueden escalarse según demanda.
- **Rate limiting granular**: Por herramienta y usuario IA, configurable dinámicamente.

---

## 6. Flujos de Datos Principales

### a) **Creación de Pedido**

1. **IA Cliente → MCP**: HTTP POST `/mcp` (tool_call:create_order)
2. **MCP**: Valida token OAuth, registra log de auditoría, verifica rate limits.
3. **MCP → API Restaurante**: POST `/api/v1/orders` con API Key e Idempotency Key.
4. **API → BD/Redis**: Almacena pedido, actualiza inventario.
5. **API → MCP**: Responde con datos del pedido creado.
6. **MCP → IA**: Devuelve JSON-RPC con resumen formateado y datos estructurados.

### b) **Consulta de Menú**

1. **IA → MCP**: tool_call:get_available_menu
2. **MCP → API**: GET `/api/v1/menu/available`
3. **API → MCP**: Menú formateado.
4. **MCP → IA**: Respuesta estructurada.

### c) **Gestión de Sesión y Estado**

- **Opcional**: MCP almacena/reconstruye estado de sesión en Redis ante desconexiones/reconexiones.

### d) **Observabilidad**

- Cada request genera logs estructurados y métricas Prometheus.
- Errores, timeouts y eventos críticos son auditados y disparan alertas.

---

## 7. Integraciones y Dependencias

### a) **Repositorios y herramientas clave (vía Context7/DeepWiki)**

- **FastMCP**: [jlowin/fastmcp](https://github.com/jlowin/fastmcp)
- **FastAPI**: [tiangolo/fastapi](https://github.com/tiangolo/fastapi)
- **PostgreSQL**: [postgres/postgres](https://github.com/postgres/postgres)
- **Redis**: [redis/docs](https://github.com/redis/docs)
- **Prometheus**: [prometheus/prometheus](https://github.com/prometheus/prometheus)
- **Grafana**: [grafana/grafana](https://github.com/grafana/grafana)
- **Structlog**: [hynek/structlog](https://github.com/hynek/structlog)
- **Docker**: [docker/docs](https://github.com/docker/docs)
- **Nginx**: [nginx/nginx.org](https://github.com/nginx/nginx.org)
- **OAuth2.1**: [oauth2-proxy/oauth2-proxy](https://github.com/oauth2-proxy/oauth2-proxy)
- **WebSocket**: [websockets/ws](https://github.com/websockets/ws)
- **HTTP**: [http4k/api](https://github.com/http4k/api)

### b) **Dependencias de infraestructura**
- **Docker Compose**: Orquestación y despliegue multi-servicio.
- **Nginx**: Balanceador de carga.
- **Prometheus/Grafana**: Monitoreo y visualización.
- **Firewall/IPTables**: Seguridad de red.

### c) **Integraciones internas**
- Comunicación entre MCP y el API restaurante a través de HTTP con autenticación segura.
- Persistencia de estado y sesiones en Redis.
- Almacenamiento de pedidos, clientes y menú en PostgreSQL.

---

## 8. Anexos: Ejemplo de Configuración Docker Compose

```yaml
version: '3.8'
services:
  mcp-server:
    build: .
    ports:
      - "3001:3001"
    environment:
      - MCP_TRANSPORT=streamable-http
      - MCP_HOST=0.0.0.0
      - MCP_PORT=3001
      - MCP_PATH=/mcp
      - MCP_MODE=stateless
    volumes:
      - ./logs:/app/logs
  api-restaurante:
    image: restaurante/api
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/restaurante
      - REDIS_URL=redis://redis:6379/0
  db:
    image: postgres:15
    ports:
      - "5432:5432"
    environment:
      - POSTGRES_DB=restaurante
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
  redis:
    image: redis:7
    ports:
      - "6379:6379"
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - mcp-server
```

---

## 9. Conclusión y Recomendaciones

- **Streamable HTTP** debe ser el transporte base en producción por su escalabilidad y facilidad de integración con load balancers y sistemas cloud.
- **stdio** facilita desarrollo y pruebas locales, permitiendo emulación de requests sin overhead de red.
- La arquitectura es **modular** y **observada end-to-end**, preparada para el crecimiento y cambios futuros (nuevos tools, recursos, prompts).
- Prioriza el **desacoplamiento** entre IA, MCP y API restaurante, permitiendo cambios o sustituciones independientes.
- Usa **rate limiting**, circuit breakers y logs estructurados para robustez y auditoría.
- Adopta prácticas DevOps modernas con Docker, métricas Prometheus y dashboards Grafana.

**¿Necesitas ejemplos de código específicos, más detalles de algún componente, o integración con otra tecnología? Las herramientas MCP (Context7/DeepWiki) están listas para consultas de documentación oficial y análisis de repositorios.**