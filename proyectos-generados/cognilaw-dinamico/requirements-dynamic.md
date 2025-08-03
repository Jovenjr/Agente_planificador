# Documento Técnico de Requisitos – Plataforma CogniLaw

---

## 1. Resumen Ejecutivo

**Problema Específico:**  
Los profesionales del derecho enfrentan ineficiencia y sobrecarga cognitiva por herramientas de gestión pasivas:  
- Búsqueda manual en documentos desestructurados  
- Priorización subjetiva de tareas  
- Gestión reactiva de plazos  
- Pérdida de horas facturables y riesgo de errores por tareas administrativas repetitivas  

**Solución Técnica:**  
CogniLaw es una plataforma SaaS multi-tenant que transforma la gestión legal en un asistente inteligente y proactivo, usando microservicios, IA (NLP), automatización, notificaciones en tiempo real y monitoreo avanzado para reducir la carga manual, minimizar errores y maximizar la productividad.

---

## 2. Stack Tecnológico

| Componente          | Tecnología / Servicio            | Versión        | Justificación                                    | Alternativas Consideradas   |
|---------------------|----------------------------------|---------------|--------------------------------------------------|----------------------------|
| Frontend            | React                            | 18.2.0        | Larga vida, ecosistema maduro, SSR con Next.js   | Angular, Vue               |
| Framework Frontend  | Next.js                          | 14.1.0        | SSR, SSG, API Routes, optimización SEO           | Gatsby                     |
| Backend             | Python                           | 3.11.5        | Alto rendimiento, ecosistema IA, typing moderno  | Node.js, Go                |
| Framework Backend   | FastAPI                          | 0.111.0       | Alto rendimiento, OpenAPI, validación robusta     | Django REST, Express.js    |
| DB Relacional       | PostgreSQL (AWS Aurora)          | 15.3          | ACID, escalabilidad, extensiones IA (pgvector)   | MySQL, SQL Server          |
| DB Vectorial        | pgvector (extensión)             | 0.5.1         | Similaridad semántica para IA                    | Pinecone, Milvus           |
| Caché               | Redis (ElastiCache)              | 7.2           | Latencia ultra-baja, escalabilidad en AWS        | Memcached                  |
| Mensajería          | RabbitMQ (Amazon MQ)             | 3.11          | AMQP estándar, resiliencia, integración IA       | AWS SQS, Kafka             |
| Contenerización     | Docker                           | 24.0.7        | Portabilidad, compatibilidad ECS                 | Podman                     |
| Orquestación        | AWS ECS Fargate                  | N/A           | Serverless, autoescalado, sin mantenimiento nodos| Kubernetes                 |
| Infraestructura     | Terraform                        | 1.6.5         | IaC, reproducibilidad, gestión multi-cloud       | AWS CDK, Pulumi            |
| Autenticación       | PyJWT                            | 2.8.0         | JWT estándar, integración con FastAPI            | Auth0, AWS Cognito         |

**Notas:**  
- Todas las versiones están verificadas y aprobadas para compatibilidad.
- Se eligió FastAPI sobre Django por rendimiento y facilidad de integración con microservicios y OpenAPI.

---

## 3. Requisitos Funcionales

### Caso de Uso Principal: **Asignación y Seguimiento de Tareas**

#### Ciclo de Vida de una Tarea

```
[NUEVA] --> [ASIGNADA] --> [EN_PROGRESO] --> [EN_REVISIÓN] --> [COMPLETADA]
       \                                          /
        --------------> [CANCELADA] <-------------
                   [COMPLETADA] <--> [EN_PROGRESO] (Reabrir)
```

#### Transiciones, Roles y Endpoints

| Acción                | Origen      | Destino      | Rol              | Endpoint                     | Ejemplo Payload              |
|-----------------------|-------------|--------------|------------------|------------------------------|------------------------------|
| Crear Tarea           | N/A         | NUEVA        | Abogado, Paralegal, Admin | POST /v1/tasks                | `{ "title": "Borrador", ... }`|
| Asignar Tarea         | NUEVA       | ASIGNADA     | Abogado, Admin   | PATCH /v1/tasks/{id}/assign  | `{ "assignee_id": "..." }`   |
| Iniciar Progreso      | ASIGNADA    | EN_PROGRESO  | Usuario asignado | PATCH /v1/tasks/{id}/status  | `{ "status": "IN_PROGRESS"}` |
| Enviar a Revisión     | EN_PROGRESO | EN_REVISIÓN  | Usuario asignado | PATCH /v1/tasks/{id}/status  | `{ "status": "IN_REVIEW"}`   |
| Aprobar               | EN_REVISIÓN | COMPLETADA   | Abogado, Admin   | PATCH /v1/tasks/{id}/status  | `{ "status": "COMPLETED"}`   |
| Rechazar/Reabrir      | EN_REVISIÓN/COMPLETADA | EN_PROGRESO | Abogado, Admin | PATCH /v1/tasks/{id}/status  | `{ "status": "IN_PROGRESS", "comment": "..."}` |
| Cancelar              | Cualquiera  | CANCELADA    | Abogado, Admin   | PATCH /v1/tasks/{id}/status  | `{ "status": "CANCELED"}`    |

#### Ejemplo de Flujo Completo: "Enviar a Revisión"

1. **Frontend:**  
   - El usuario hace clic en "Enviar a Revisión"  
   - Se ejecuta:  
     ```js
     fetch('/v1/tasks/123/status', {
       method: 'PATCH',
       headers: { 'Authorization': 'Bearer <jwt>', 'Content-Type': 'application/json' },
       body: JSON.stringify({ status: 'IN_REVIEW' })
     })
     ```
2. **Backend:**  
   - Valida JWT y permisos  
   - Actualiza estado en DB  
   - Registra en `audit_logs`  
   - Publica evento en RabbitMQ  
3. **Notification Service:**  
   - Escucha evento  
   - Notifica vía WebSocket al abogado responsable  

#### Validaciones de Seguridad y Permisos

- **Autenticación JWT:** Obligatoria en todas las peticiones
- **Tenancy:** Todas las consultas y escrituras incluyen `tenant_id`
- **Permisos Granulares:** El usuario sólo puede modificar tareas que le corresponden

#### Ejemplo de Datos

**Request:**  
```json
POST /v1/tasks
{
  "title": "Redactar demanda",
  "description": "Caso X",
  "due_date": "2025-09-15",
  "priority": "media",
  "case_id": "c7a8b2f0-5e3d-4c1b-9a2f-0d8e4f6a1b3c"
}
```

**Response:**  
```json
{
  "task_id": "b8a3e7e0-4a2e-4b76-8c43-1e5e6f4a2b1a",
  "status": "NUEVA"
}
```

---

## 4. Requisitos No Funcionales

| Métrica                                | Objetivo                   | Cómo se mide                |
|----------------------------------------|----------------------------|-----------------------------|
| Reducción tiempo gestión tareas        | ≥ 30% menos                | Análisis de uso, encuestas  |
| Satisfacción usuario (CSAT)            | ≥ 95%                      | Encuestas periódicas        |
| Uso/aceptación IA                      | ≥ 70% sesiones usan IA     | Telemetría de uso           |
| Precisión IA (clasificación/sugerencias)| ≥ 95%                      | Feedback, A/B testing       |
| Latencia p95 GET /v1/tasks             | ≤ 120 ms                   | Monitoreo Prometheus        |
| Disponibilidad mensual                 | ≥ 99.8% (máx 1.5h caído)   | CloudWatch                  |
| Usuarios concurrentes soportados       | 10,000                     | Pruebas de carga            |
| Escalabilidad tasks service            | ≥ 800 RPS                  | Pruebas de estrés           |
| Seguridad (pentesting)                 | 0 vulnerabilidades críticas| Auditorías trimestrales     |

---

## 5. Arquitectura (ASCII + Descripción)

```
[Usuario]
   |
   v
[Web (React/Next.js)]
   |
   |  HTTPS / WebSocket
   v
[AWS API Gateway] --(WebSocket)--> [Notification Service]
   |
   v
[Microservicios en ECS Fargate]
   |         |         |         |
   v         v         v         v
Tasks   Ingestion   Auth    Procesos IA (OCR/NLP/Vector)
Svc     Svc         Svc     Svc
   |         |         |
   v         v         v
[Redis] [RabbitMQ] [PostgreSQL (Aurora)]
 
[OpenAI API] <----- [NLP Service]
```
**Notas:**
- Todos los microservicios en contenedores Docker/ECS, multi-AZ
- Mensajería asíncrona por RabbitMQ
- Procesos de IA desacoplados, escalables por cola

---

## 6. APIs y Endpoints

### Ejemplo: Obtener Tareas del Día

**Request:**  
```http
GET /v1/tasks?due_date=today&priority=Alta
Authorization: Bearer <jwt_token>
```

**Response:**  
```json
{
  "metadata": { "count": 1, "cache_hit": false },
  "tasks": [
    {
      "task_id": "b8a3e7e0-4a2e-4b76-8c43-1e5e6f4a2b1a",
      "description": "Redactar y presentar contestación a la demanda",
      "status": "PENDING",
      "priority": "Alta",
      "due_date": "2025-08-20",
      "is_overdue": true
    }
  ]
}
```

### Ejemplo: Asignar Tarea

**Request:**  
```http
PATCH /v1/tasks/{task_id}/assign
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "assignee_id": "usuario-uuid"
}
```

**Response:**  
```json
{
  "task_id": "b8a3e7e0-4a2e-4b76-8c43-1e5e6f4a2b1a",
  "assignee_id": "usuario-uuid",
  "status": "ASIGNADA"
}
```

---

## 7. Esquemas de Base de Datos

### Tabla: `tasks`

```sql
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    case_id UUID REFERENCES cases(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'NUEVA' CHECK (status IN ('NUEVA', 'ASIGNADA', 'EN_PROGRESO', 'EN_REVISIÓN', 'COMPLETADA', 'CANCELADA')),
    priority VARCHAR(10) NOT NULL DEFAULT 'media' CHECK (priority IN ('alta', 'media', 'baja')),
    due_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    creator_id UUID NOT NULL REFERENCES users(id),
    assignee_id UUID REFERENCES users(id)
);
```

### Tabla: `audit_logs`

```sql
CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    user_id UUID NOT NULL REFERENCES users(id),
    action_type VARCHAR(50) NOT NULL,
    target_entity VARCHAR(50) NOT NULL,
    target_id UUID NOT NULL,
    details JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

## 8. Criterios de Aceptación

| Funcionalidad             | Criterio Medible                                       |
|-------------------------- |-------------------------------------------------------|
| Creación de tarea         | Nueva tarea disponible en < 200 ms, estado = NUEVA    |
| Asignación manual         | Solo Abogado/Admin pueden asignar; error 403 si no    |
| Progreso y revisión       | Solo asignado puede avanzar estado; error 403 si no   |
| Notificaciones            | < 1s desde evento a WebSocket del destinatario        |
| Autoasignación IA         | ≥ 95% precisión (validado en pruebas A/B)             |
| Seguridad                 | 0 vulnerabilidades críticas en pentest trimestral     |

---

## 9. Riesgos Técnicos y Mitigaciones

| Riesgo                                 | Mitigación                                                  |
|----------------------------------------|-------------------------------------------------------------|
| Escalabilidad de IA (picos de trabajo) | Autoescalado por profundidad cola RabbitMQ; alertas en cola |
| Latencia en endpoints críticos         | Optimización consultas, uso intensivo de Redis cache        |
| Fuga de datos multi-tenant             | Validación estricta de tenant_id en cada consulta           |
| Pérdida de mensajes asíncronos         | Persistencia en RabbitMQ, DLQ (Dead Letter Queue)           |
| Downtime de OpenAI API                 | Tolerancia a fallos, reintentos, fallback manual            |
| Actualizaciones de dependencias        | Automatización de pruebas y CI/CD, versiones bloqueadas     |

---

## 10. Plan de Testing

### Tipos de Pruebas

- **Unitarias:**  
  - Cobertura ≥ 90% en lógica de estados, validación de permisos, parsing de JWT  
  - Ejemplo:  
    ```python
    def test_only_assignee_can_progress():
        # Simula usuario no asignado, espera 403
    ```

- **Integración:**  
  - Pruebas end-to-end desde frontend (Next.js) hasta DB, incluyendo colas y notificaciones  
  - Uso de Docker Compose para ambiente local

- **Carga y Estrés:**  
  - Simulación con 10,000 usuarios concurrentes  
  - Validación de latencia p95 < 120 ms y throughput > 800 RPS

- **Seguridad:**  
  - OWASP ZAP automatizado en CI/CD  
  - Pentest trimestral manual

- **Aceptación de Usuario:**  
  - Pruebas A/B de sugerencias IA, telemetría de uso

- **Monitoreo y Observabilidad:**  
  - Validación de alertas y dashboards en Prometheus/Grafana

---

## Ejemplo de Consulta PromQL para Métrica Clave

**Latencia p95 en GET /v1/tasks:**  
```promql
histogram_quantile(0.95, sum(rate(http_server_requests_seconds_bucket{job="tasks-service", method="GET", uri="/v1/tasks"}[5m])) by (le)) > 0.120
```
**Regla de alerta:**  
Se dispara si la latencia supera 120ms por más de 5 minutos.

---

## Plan de Monitoreo y Alertas

- **Recolección:** Prometheus + Exporters (FastAPI, RabbitMQ, Redis), CloudWatch
- **Visualización:** Grafana
- **Alertas:** Alertmanager → Slack, PagerDuty
- **Retención:**  
  - Logs: 90 días (S3 Glacier 7 años)  
  - Métricas: 30 días  
  - Auditoría: 10 años (S3 Object Lock)

---

## Flujos de Trabajo Automáticos

- **Cambio de prioridad por vencimiento:**  
  - Lambda diaria actualiza tareas próximas a vencer  
- **Asignación automática por IA:**  
  - Servicio de IA consume eventos RabbitMQ, busca perfil por similitud (pgvector), asigna tarea

---

**Este documento es la guía única y definitiva para el desarrollo, despliegue y validación de la plataforma CogniLaw.  
Todas las decisiones técnicas y de negocio deben alinearse con estos requisitos y métricas.**

---

¿Necesitas documentación oficial, ejemplos avanzados de integración, o referencias de librerías? Solicítalo y lo obtengo automáticamente con Context7/DeepWiki.