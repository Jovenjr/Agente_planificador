```markdown
# Product Requirements Document (PRD)

## 1. Executive Summary

El objetivo de este proyecto es desarrollar un **servidor MCP (Model Context Protocol) para la gestión de pedidos en un restaurante**, que actuará como un puente inteligente entre IAs (Claude, GPT, etc.) y una API REST existente. El servidor MCP expondrá herramientas (tools) y recursos estructurados para que las IAs puedan operar sobre el sistema del restaurante de forma segura, controlada y auditable. El diseño contempla un enfoque robusto, escalable y fácilmente integrable con métricas de observabilidad y seguridad de nivel empresarial.

---

## 2. Problem Statement

Los restaurantes que desean automatizar la toma y gestión de pedidos usando IA enfrentan varios desafíos:
- Las IAs requieren un puente seguro y estructurado hacia APIs privadas.
- Los sistemas actuales carecen de auditoría, control de permisos y resiliencia frente a errores.
- La integración directa con APIs expone riesgos de seguridad y complejidad en la gestión de sesiones, idempotencia y trazabilidad.
- Es necesario un sistema flexible para exponer nuevas funcionalidades sin modificar la IA cliente.

---

## 3. Goals and Success Metrics

### Objetivos Principales
- **Exponer un servidor MCP** que traduzca llamadas de IA a operaciones sobre la API REST del restaurante.
- **Implementar mecanismos de seguridad, autenticación (OAuth 2.1, API Keys), rate limiting y auditoría**.
- **Escalabilidad y alta disponibilidad** (escalado horizontal mediante Docker y balanceo con Nginx).
- **Observabilidad avanzada** (logs estructurados con Structlog, métricas Prometheus, dashboards en Grafana).
- **Soporte para desarrollo local y producción** (transporte Streamable HTTP y stdio).

### KPIs y Métricas de Éxito
- Latencia p95 de tools críticas < 1.5s (`create_order`), throughput sostenido de 50 req/s.
- >99.9% de uptime, error rate < 0.1%.
- Auditoría completa de acciones IA.
- Zero incidentes de seguridad en producción.
- Integración exitosa con mínimo 2 modelos IA y 1 API REST real.

---

## 4. User Personas and Use Cases

### User Personas
- **Mesero Digital IA**: Utiliza el servidor MCP para consultar menús, crear y consultar pedidos.
- **Administrador de Restaurante**: Supervisa pedidos, analiza métricas y logs, y gestiona políticas de acceso.
- **Desarrollador de Integraciones**: Desarrolla o ajusta el servidor MCP, añade nuevas herramientas o recursos.
- **Equipo de Operaciones**: Monitorea disponibilidad, escalabilidad y seguridad del sistema.

### Casos de Uso Clave
- IA consulta menú disponible y toma pedido personalizado.
- IA verifica estado de pedido y notifica al cliente.
- IA gestiona historial de pedidos de clientes frecuentes.
- Administrador revisa logs de auditoría y métricas de operación.
- Desarrollador testea nuevas herramientas en entorno local (stdio).

---

## 5. Feature Requirements

### Funcionalidades Core (MVP)
- **Gestión de Pedidos**: Crear, consultar, actualizar pedidos.
- **Gestión de Menú**: Listar menú, verificar disponibilidad, categorías.
- **Gestión de Clientes**: Verificar/crear cliente, obtener información.
- **Recursos Contextuales**: Información estática (horarios, promociones, políticas).
- **Prompts**: Plantillas de conversación para IA (saludos, confirmaciones, etc.).
- **Autenticación y Seguridad**: Soporte OAuth 2.1, API Keys, rate limiting configurable, logs de seguridad.
- **Manejo de Errores y Fallbacks**: Circuit breaker, recuperación de estado, fallbacks a cache.
- **Monitoreo y Logs**: Estructura JSON, métricas Prometheus, dashboards Grafana.
- **Configuración y Despliegue**: Variables de entorno, Docker Compose, health checks.
- **Soporte para Streamable HTTP (producción) y stdio (desarrollo)**.

### Funcionalidades Avanzadas (Futuro)
- Soporte WebSocket/SSE para comunicación en tiempo real.
- Integración con sistemas externos de fidelización.
- Panel web para gestión de herramientas y métricas.

---

## 6. Technical Specifications

### Arquitectura General
- **Backend Principal**: Python 3.x, [FastMCP](https://github.com/jlowin/fastmcp)
- **API Restaurante**: [FastAPI](https://github.com/tiangolo/fastapi)
- **Base de Datos**: [PostgreSQL](https://github.com/postgres/postgres)
- **Cache y Session Management**: [Redis](https://github.com/redis/docs) (opcional)
- **Autenticación**: OAuth 2.1 ([oauth2-proxy](https://github.com/oauth2-proxy/oauth2-proxy)), API Key, JWT ([jwt-auth](https://github.com/tymondesigns/jwt-auth))
- **Logs**: [Structlog](https://github.com/hynek/structlog)
- **Observabilidad**: [Prometheus](https://github.com/prometheus/prometheus), [Grafana](https://github.com/grafana/grafana)
- **Despliegue y Orquestación**: [Docker](https://github.com/docker/docs), Nginx ([nginx.org](https://github.com/nginx/nginx.org))
- **Transportes**: Streamable HTTP ([axum-streams-rs](https://github.com/abdolence/axum-streams-rs) como referencia), stdio
- **Healthcheck**: Endpoints dedicados para verificación de estado

### Diagrama de Arquitectura

```mermaid
graph TB
    subgraph "IA Cliente"
        AI[IA Cliente<br/>Claude/GPT/etc.]
    end
    subgraph "Servidor MCP"
        MCP[FastMCP Server<br/>StreamableHTTP]
        AUTH[Auth Middleware<br/>OAuth 2.1]
        TOOLS[Tools Manager<br/>@mcp.tool()]
        RES[Resources Manager<br/>@mcp.resource()]
        PROMPTS[Prompts Manager<br/>@mcp.prompt()]
        SESSION[Session Manager<br/>Redis - Opcional]
        AUDIT[Audit Logger<br/>Structlog]
    end
    subgraph "API Restaurante"
        REST[FastAPI Server<br/>:8000]
        DB[(PostgreSQL<br/>:5432)]
        REDIS[(Redis<br/>:6379)]
    end
    AI -->|HTTP POST/GET| MCP
    MCP --> AUTH
    AUTH --> TOOLS
    AUTH --> RES
    AUTH --> PROMPTS
    TOOLS --> REST
    RES --> REST
    AUDIT --> REST
    REST --> DB
    REST --> REDIS
```

#### Protocolo y Seguridad
- **IA ↔ MCP**: HTTP/1.1 (Streamable HTTP) con Bearer Token.
- **MCP ↔ API**: HTTP con `X-API-Key` + `X-Idempotency-Key`.
- **MCP ↔ Redis**: Redis protocol (opcional, para sesiones y caché).
- **MCP ↔ Prometheus**: `/metrics` endpoint.
- **Nginx**: Proxy y balanceo de carga.

#### Ejemplo de Flujo de Comunicación

```mermaid
sequenceDiagram
    participant IA as IA Cliente
    participant MCP as MCP Server StreamableHTTP
    participant API as API Restaurante

    IA->>MCP: HTTP POST /mcp (JSON-RPC)
    MCP->>MCP: Validación y routing
    MCP->>API: HTTP POST /api/v1/orders
    API->>MCP: HTTP 201 Created
    MCP->>IA: HTTP 200 OK (JSON-RPC response)
```

#### Ejemplo de Configuración Docker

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
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - mcp-server
```

#### Métricas de Rendimiento y SLA

- **create_order**: p95 < 1.5s, timeout 10s, error rate <2%
- **get_available_menu**: p95 < 300ms, error rate <1%
- **Throughput**: 50 req/s sostenido, 150 req/s pico
- **Concurrentes**: 100 conexiones concurrentes, escalable a 300
- **Uptime**: >99.9%
- **Logs estructurados y auditables** vía Structlog

#### Ejemplo de Log Estructurado

```json
{
  "timestamp": "2024-01-15T14:30:25.123Z",
  "level": "info",
  "event": "tool_call_success",
  "session_id": "sess_abc123",
  "user_id": "ai_claude_001",
  "tool_name": "create_order",
  "request_id": "req_xyz789",
  "duration_ms": 245,
  "status": "success",
  "customer_phone": "+1234567890",
  "order_id": 123,
  "api_endpoint": "POST /api/v1/orders",
  "response_size": 156
}
```

---

## 7. Implementation Timeline

| Fase                          | Duración Estimada | Entregables principales                                         |
|-------------------------------|-------------------|-----------------------------------------------------------------|
| Diseño detallado y setup repo | 1 semana          | Esquema de arquitectura, PRD validado, repositorio inicial      |
| MVP básico (herramientas MCP) | 2 semanas         | MCP server funcional, tools clave, integración API, logs básicos|
| Seguridad y auditoría         | 1 semana          | OAuth 2.1, rate limiting, logs estructurados, pruebas de ataque |
| Observabilidad y monitoreo    | 1 semana          | Métricas Prometheus, dashboards Grafana, healthchecks           |
| Escalabilidad y dockerización | 1 semana          | Docker Compose, Nginx, pruebas de carga y failover              |
| QA y pruebas de integración   | 1 semana          | Test cases, validación con IA real, simulaciones de error       |
| Documentación y handoff       | 1 semana          | Manual técnico, guía de despliegue, capacitación                |

**Total estimado:** 7-8 semanas

---

## 8. Risk Assessment

| Riesgo                                 | Impacto | Probabilidad | Mitigación                                         |
|----------------------------------------|---------|--------------|----------------------------------------------------|
| Cambios en la API REST                 | Alto    | Medio        | Adaptadores desacoplados, versión mínima soportada  |
| Fallos de autenticación o seguridad    | Alto    | Bajo         | Pruebas de penetración, validación estricta tokens  |
| Escalabilidad insuficiente a picos     | Alto    | Medio        | Autoescalado Docker/Nginx, alertas Prometheus      |
| Errores en tools críticos              | Alto    | Medio        | Circuit breaker, fallback cache, logs detallados    |
| Latencia inesperada en downstream      | Medio   | Medio        | Timeouts configurables, alertas de rendimiento      |
| Desconocimiento del protocolo MCP      | Medio   | Bajo         | Capacitación interna, documentación actualizada     |
| Fugas de información o auditoría       | Alto    | Bajo         | Logs estructurados, revisión periódica de auditoría |

---

## 9. Success Criteria

- **MVP desplegado y operativo** en producción y entorno de desarrollo.
- **Todas las herramientas core** (create_order, get_available_menu, get_order_status, etc.) funcionan con <2% error rate, p95 <1.5s.
- **Logs estructurados, métricas Prometheus y dashboards Grafana** activos y accesibles.
- **100% de cobertura de auditoría en acciones IA**.
- **Validación exitosa de seguridad** (penetration tests sin incidentes críticos).
- **Documentación técnica y manual de uso** entregados y verificados.
- **Handoff a operaciones/desarrolladores completado** con capacitación.

---

## Apéndice: Repositorios Oficiales Relevantes

- [FastMCP (Servidor MCP)](https://github.com/jlowin/fastmcp)
- [FastAPI (API REST)](https://github.com/tiangolo/fastapi)
- [PostgreSQL (DB)](https://github.com/postgres/postgres)
- [Redis (Cache/Sesiones)](https://github.com/redis/docs)
- [Structlog (Logs estructurados)](https://github.com/hynek/structlog)
- [Prometheus (Métricas)](https://github.com/prometheus/prometheus)
- [Grafana (Dashboards)](https://github.com/grafana/grafana)
- [OAuth2 Proxy (Autenticación)](https://github.com/oauth2-proxy/oauth2-proxy)
- [Docker (Contenedores)](https://github.com/docker/docs)
- [Nginx (Proxy/Balanceador)](https://github.com/nginx/nginx.org)

---

**Este documento PRD proporciona una guía profesional, práctica y basada en estándares para desarrollar e implementar un servidor MCP robusto, seguro y escalable para gestión de pedidos con IA en restaurantes.**
```
¿Necesitas una sección ampliada de algún punto, ejemplos de código, o referencias directas a la documentación oficial de alguna tecnología incluida?
