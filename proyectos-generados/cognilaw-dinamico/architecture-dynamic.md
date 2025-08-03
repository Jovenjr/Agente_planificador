# Documento de Arquitectura Técnica - CogniLaw

---

## 1. Visión Arquitectónica General

CogniLaw es una plataforma SaaS multi-tenant para la gestión inteligente de tareas legales, diseñada para transformar la productividad del equipo jurídico mediante automatización, IA y orquestación de flujos de trabajo. Su arquitectura se basa en microservicios sobre AWS, con enfoque en escalabilidad, resiliencia, seguridad y monitoreo estricto.

**Objetivos Claves:**
- Reducir tareas manuales y errores humanos.
- Proveer un asistente proactivo, no solo un registro.
- Cumplir métricas estrictas de latencia (<120 ms p95), disponibilidad (≥99.9%), seguridad (OWASP Top 10), y precisión de IA (≥95%).

---

## 2. Diagrama de Componentes (ASCII)

```
+---------------------------- Usuario Final ---------------------------+
|                                                                    |
|    [Cliente Web - React/Next.js]                                   |
|                |                                                   |
+----------------+----------------------------------------------------+
                 |
                 v
+---------------------------- AWS Cloud ------------------------------+
|                                                                    |
|  +-------------------+    +---------------------+                  |
|  | Route53 (DNS)     |--> | ALB (Load Balancer) |                  |
|  +-------------------+    +---------------------+                  |
|                                     |                              |
|            +------------------------+--------------------------+   |
|            |                                                   |   |
|  +---------------------+   +-------------------------------+   |   |
|  | AWS API Gateway     |   | S3 + CloudFront (Frontend)    |   |   |
|  +---------------------+   +-------------------------------+   |   |
|            |                                                   |   |
|   +--------+----------------------------+                      |   |
|   |        |                            |                      |   |
|   v        v                            v                      |   |
| [Tasks  Service]   [Ingestion Service]  [Notification Service] |   |
|   |        |             |              |                      |   |
|   |        +-------------+--------------+                      |   |
|   |                      |                                     |   |
|   v                      v                                     |   |
| [Auth Service] <------ gRPC ------> [RabbitMQ (Amazon MQ)]     |   |
|   |                      |                                     |   |
|   v                      v                                     |   |
| [PostgreSQL RDS Aurora]  |                                     |   |
| [Redis ElastiCache]      |                                     |   |
|                          v                                     |   |
|         +----------------+----------------+                    |   |
|         |   Procesamiento Asíncrono de IA |                    |   |
|         | [OCR Service / NLP Service /    |                    |   |
|         |  Vectorization Service]         |                    |   |
|         |        |        |               |                    |   |
|         |        |        +----> [OpenAI API (externa)]        |   |
|         +--------------------------------+---------------------+   |
+--------------------------------------------------------------------+
```

---

## 3. Justificación de Decisiones Técnicas

- **Microservicios:** Permiten escalabilidad independiente, despliegue rápido y aislamiento de fallos.
- **AWS ECS Fargate:** Orquestación sin gestionar servidores, con alta disponibilidad multi-AZ.
- **FastAPI (Python):** Framework ligero y de alto rendimiento para APIs REST y gRPC, con tipado fuerte y validación automática.
- **Redis:** Caché de alta velocidad para respuestas rápidas (<120 ms p95).
- **RabbitMQ (Amazon MQ):** Desacopla el procesamiento síncrono del asíncrono (OCR/NLP/Vectorización), permitiendo resiliencia y escalado horizontal eficiente.
- **PostgreSQL RDS Aurora:** Base de datos relacional robusta, soporte multi-tenant y extensión nativa pgvector para IA.
- **S3 + CloudFront:** Hosting seguro, rápido y global del frontend.
- **Terraform:** Infraestructura como código para reproducibilidad y control de cambios.

---

## 4. Patrones de Diseño Aplicables

- **API Gateway:** Centraliza autenticación, routing y throttling.
- **CQRS (Command Query Responsibility Segregation):** Separación de comandos (mutaciones) y consultas para endpoints críticos como `/v1/tasks`.
- **SAGA Pattern:** Para orquestar transiciones de estado complejas en las tareas (aprobación, rechazo, cancelación).
- **Event-driven Architecture:** Uso de RabbitMQ para eventos de negocio, notificaciones y procesamiento asíncrono.
- **Circuit Breaker:** Para llamadas a servicios externos como OpenAI API.
- **Cache-Aside:** Redis como caché de lectura con invalidación tras operaciones de escritura.

---

## 5. Consideraciones de Escalabilidad

**Horizontales:**
- Todos los microservicios escalan en AWS ECS Fargate según uso de CPU/memoria.
- Consumidores de colas (OCR/NLP/Vector) escalan según profundidad de cola (>1000 mensajes).

**Verticales:**
- RDS PostgreSQL escala instancias y réplicas de lectura para soportar 10,000 usuarios concurrentes.
- Redis ElastiCache en clúster multi-AZ.

**Desacoplamiento:**
- Procesamiento intensivo de IA (OCR/NLP/Vector) separado por colas de RabbitMQ para evitar cuellos de botella.
- Notificaciones y eventos de auditoría no bloquean el flujo de usuario.

---

## 6. Flujos de Datos Principales

### a) Consulta de Tareas (GET /v1/tasks)

1. **Cliente** (React) envía solicitud con JWT.
2. **API Gateway** reenvía al **Tasks Service**.
3. **Tasks Service** realiza:
   - Validación de JWT vía gRPC (Auth Service).
   - Búsqueda en **Redis** (cache hit: responde directo).
   - Cache miss: consulta optimizada en **PostgreSQL** (filtrado por tenant) → calcula campos derivados (is_overdue).
   - Respuesta cacheada en Redis (TTL 5 min).
4. **Respuesta** en JSON al usuario.

### b) Flujo de Ingestión y Procesamiento IA

1. **Ingestion Service** recibe documento/caso.
2. Publica mensaje en **RabbitMQ**.
3. **OCR/NLP/Vector Service(s)** consumen mensajes para procesamiento paralelo.
4. NLP llama a **OpenAI API** si requiere procesamiento avanzado.
5. Resultados almacenados en **PostgreSQL** y/o **pgvector**.
6. Eventos publicados a **Notification Service** → notifica vía WebSocket a los usuarios.

### c) Asignación Automática de Tareas

1. Al crear una tarea sin asignado, evento `task.created` en RabbitMQ.
2. **AI Assignment Service** asigna automáticamente usando embeddings y búsqueda en **pgvector**.
3. Realiza llamada PATCH al endpoint de asignación.

---

## 7. Integraciones y Dependencias

| Componente                | Integración/Dependencia              | Protocolo/Versión      |
|---------------------------|--------------------------------------|------------------------|
| **Frontend**              | React 18.2.0, Next.js 14.1.0         | HTTP/HTTPS, WebSocket  |
| **API Gateway**           | AWS API Gateway                      | HTTP/HTTPS, WebSocket  |
| **Microservicios**        | Python 3.11.5, FastAPI 0.111.0       | REST, gRPC             |
| **Autenticación**         | PyJWT 2.8.0                          | JWT, gRPC              |
| **Base de datos**         | PostgreSQL 15.3 (RDS Aurora)         | SQL, pgvector 0.5.1    |
| **Caché**                 | Redis 7.2 (ElastiCache)              | RESP                   |
| **Mensajería**            | RabbitMQ 3.11 (Amazon MQ)            | AMQP                   |
| **Contenedores**          | Docker 24.0.7                        | OCI                    |
| **Orquestación**          | AWS ECS Fargate                      | AWS API                |
| **Infraestructura**       | Terraform 1.6.5                       | HCL, AWS APIs          |
| **Procesamiento IA**      | OpenAI API (externa)                  | HTTPS                  |
| **Observabilidad**        | Prometheus, Grafana, CloudWatch       | PromQL, AWS Metrics    |
| **Notificaciones**        | WebSocket, Slack, PagerDuty, Email    | WebSocket, HTTP, SMTP  |
| **Auditoría**             | AWS CloudTrail, audit_logs en DB      | JSON, SQL, S3          |

---

## 8. Monitoreo y Seguridad

- **Métricas clave:** Latencia, throughput, errores, disponibilidad, profundidad de colas, uso de CPU/memoria, cache hit ratio, alertas de seguridad.
- **Alertas:** Prometheus + Alertmanager, notificaciones a Slack y PagerDuty, escalamiento automático.
- **Logs:** Centralizados en CloudWatch, retención y archivado según compliance legal.
- **Auditoría:** Registros inmutables en audit_logs y CloudTrail.
- **Pentesting:** Integración OWASP ZAP en CI/CD, resultados almacenados de forma segura.

---

## 9. Consideraciones Finales y Recomendaciones

- **Separar tenants** a nivel de datos y lógica para cumplir con regulaciones legales.
- **Automatizar flujos de escalado** y monitoreo de métricas críticas, especialmente latencia y errores.
- **Validación estricta de roles y transiciones** en endpoints sensibles por seguridad y compliance.
- **Adoptar pruebas automáticas** unitarias, integración y de carga, especialmente para `/v1/tasks`.
- **Mantener dependencias actualizadas** (React, TypeScript, Express, etc.) para evitar vulnerabilidades.
- **Documentar endpoints y flujos con OpenAPI/Swagger**.
- **Revisión periódica de seguridad** y cumplimiento de retención de logs.

---

**Este documento puede expandirse con ejemplos de código, diagramas de secuencia y consultas específicas según avance el desarrollo.**

---

¿Necesitas referencias oficiales o ejemplos avanzados sobre algún componente (p.ej. FastAPI, Redis, RabbitMQ, pgvector, Terraform)? Puedo obtener documentación y repositorios usando Context7 y DeepWiki bajo demanda.