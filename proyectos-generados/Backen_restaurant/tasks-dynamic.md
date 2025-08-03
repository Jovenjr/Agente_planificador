# 🗂️ Plan de Tareas Actionable — Backend API Restaurante con FastAPI

## FASES Y TIMELINE GENERAL

| Fase | Duración Estimada | Fechas (ejemplo) |
|------|-------------------|------------------|
| 1. Análisis & Diseño     | 3 días           | Día 1-3          |
| 2. Base del Proyecto     | 2 días           | Día 4-5          |
| 3. Modelado de Datos     | 2 días           | Día 6-7          |
| 4. Endpoints CRUD        | 5 días           | Día 8-12         |
| 5. Integraciones         | 4 días           | Día 13-16        |
| 6. Seguridad & Testing   | 3 días           | Día 17-19        |
| 7. Documentación & Deploy| 2 días           | Día 20-21        |

---

## 1. ANÁLISIS & DISEÑO

- [ ] **Revisar requisitos del negocio y casos de uso principales**
- [ ] **Validar modelo de datos relacional (clientes, menú, inventario, pedidos, estados)**
- [ ] **Definir el diagrama ER y relaciones en base a los requisitos**
- [ ] **Revisar dependencias técnicas (FastAPI, SQLModel, Alembic, PostgreSQL, Redis, Swagger, Docker, etc.)**
**Criterios de Aceptación Específicos:**
- [ ] Diagrama ER completo con todas las entidades y relaciones documentadas
- [ ] Validación de que el modelo soporta todos los casos de uso del PRD
- [ ] Identificación y documentación de 3+ riesgos técnicos con planes de mitigación
- [ ] Especificación de índices de base de datos para consultas frecuentes
- [ ] Arquitectura validada para soportar 1000+ usuarios concurrentes
- [ ] Plan de escalabilidad horizontal documentado
**Esfuerzo:** 3 días

---

## 2. BASE DEL PROYECTO

- [ ] **Inicializar repositorio y estructura de carpetas**
- [ ] **Configurar entorno virtual y dependencias (`pip`, `requirements.txt`/`pyproject.toml`)**
- [ ] **Crear configuración base de FastAPI y Uvicorn**
- [ ] **Configurar Docker y Docker Compose para PostgreSQL y Redis**
- [ ] **Habilitar Swagger UI y rutas de documentación automática**
**Criterios de Aceptación Específicos:**
- [ ] Servidor FastAPI ejecutándose en http://localhost:8000 con hot reload
- [ ] Swagger UI accesible en /docs con documentación automática funcional
- [ ] PostgreSQL y Redis ejecutándose en contenedores Docker
- [ ] Configuración de variables de entorno (.env) completamente funcional
- [ ] Health check endpoint retornando status 200 con información del sistema
- [ ] Logs estructurados configurados y funcionando correctamente
- [ ] Setup reproducible documentado en README con comandos específicos
**Esfuerzo:** 2 días

---

## 3. MODELOS Y MIGRACIONES

- [ ] **Implementar modelos SQLModel para cada entidad (Cliente, Menú, Inventario, Pedido, etc.)**
- [ ] **Configurar conexión a PostgreSQL y sesiones**
- [ ] **Preparar scripts y configuración de Alembic para migraciones**
- [ ] **Primeras migraciones: creación de tablas y relaciones**
- [ ] **Pruebas iniciales de integridad de esquema**
**Criterios de Aceptación Específicos:**
- [ ] Todas las 7+ tablas (customers, menu_items, orders, etc.) creadas sin errores
- [ ] Relaciones de claves foráneas funcionando (customers → orders → order_items)
- [ ] Restricciones de unicidad aplicadas (phone_number único en customers)
- [ ] Triggers implementados para validación de stock y auditoría
- [ ] Índices creados para consultas frecuentes (phone_number, order status, etc.)
- [ ] Migraciones Alembic ejecutándose sin errores en environments múltiples
- [ ] Seed data de prueba insertado correctamente (categorías, estados, etc.)
- [ ] Validación de integridad referencial funcionando (no se pueden eliminar customers con orders activos)
**Esfuerzo:** 2 días  
**Dependencias:** Base de proyecto lista

---

## 4. ENDPOINTS CRUD Y LÓGICA DE NEGOCIO

- [ ] **Clientes**
    - [ ] `POST /api/customers/verify-or-create` (registro/validación por teléfono)
    - [ ] `GET /api/customers/by-phone/{phone_number}`
- [ ] **Menú y Categorías**
    - [ ] `GET /api/menu/available`
    - [ ] `GET /api/menu/items/{item_id}`
    - [ ] Endpoints para administrar menú y categorías (CRUD)
- [ ] **Pedidos**
    - [ ] `POST /api/orders`
    - [ ] `PUT /api/orders/{order_id}/status`
    - [ ] CRUD de pedidos y detalles
- [ ] **Inventario**
    - [ ] CRUD de items de inventario y validaciones de stock
- [ ] **Estados de pedido**
    - [ ] CRUD de estados, validaciones de transición
**Criterios de Aceptación Específicos:**
- [ ] 25+ endpoints CRUD implementados y funcionando (customers, menu, inventory, orders, etc.)
- [ ] Validación Pydantic funcionando en todos los endpoints con mensajes de error específicos
- [ ] Endpoint `POST /api/customers/verify-or-create` creando clientes sin duplicados por teléfono
- [ ] Endpoint `POST /api/orders` validando stock y actualizando inventario automáticamente
- [ ] Endpoint `GET /api/menu/available` retornando solo items disponibles y con stock
- [ ] Manejo de errores estandarizado con códigos específicos (STOCK_INSUFFICIENT, etc.)
- [ ] Rate limiting implementado en endpoints críticos (100 req/min para servicios MCP)
- [ ] Todos los endpoints documentados en Swagger con ejemplos de request/response
- [ ] Tests de endpoints críticos pasando (al menos verificación, pedidos, menú)
- [ ] Autenticación JWT implementada para endpoints administrativos
**Esfuerzo:** 5 días  
**Dependencias:** Modelos y migraciones listos

---

## 5. INTEGRACIONES Y OPTIMIZACIONES

- [ ] **Integrar Redis para cache de menú y sesiones**
- [ ] **Agregar lógica para manejo de concurrencia y transacciones en pedidos**
- [ ] **Preparar hooks para integración con WhatsApp/IA (mock inicial)**
- [ ] **Configurar logging estructurado (structlog)**
- [ ] **Pruebas de stress y rendimiento en endpoints críticos**
**Criterios de Aceptación Específicos:**
- [ ] Redis cache funcionando para `GET /api/menu/available` con 95%+ hit rate
- [ ] Concurrencia de inventario manejada correctamente (no overselling con 10+ requests simultáneos)
- [ ] Endpoints MCP mock implementados retornando respuestas válidas
- [ ] Logs estructurados generándose en formato JSON con request IDs
- [ ] API soportando 1000+ requests concurrentes con < 300ms latencia promedio
- [ ] Health checks configurados para PostgreSQL, Redis y aplicación
- [ ] Métricas de Prometheus expuestas en /metrics endpoint
- [ ] Transacciones de base de datos ACID funcionando correctamente
**Esfuerzo:** 4 días  
**Dependencias:** CRUD básico implementado

---

## 6. SEGURIDAD, TESTING Y HARDENING

- [ ] **Implementar autenticación JWT (usuarios staff/admin)**
- [ ] **Configurar rate limiting con SlowAPI**
- [ ] **Validaciones estrictas con Pydantic (inputs, esquemas)**
- [ ] **Pruebas unitarias y de integración (pytest, coverage >80%)**
- [ ] **End-to-end tests de los flujos principales**
- [ ] **Configurar CORS y Trusted Hosts**
**Criterios de Aceptación Específicos:**
- [ ] JWT autenticación funcionando con tokens de 24h y refresh tokens
- [ ] Rate limiting aplicado: 100 req/min servicios MCP, 500 req/min admin endpoints
- [ ] Validación Pydantic bloqueando todos los inputs maliciosos (SQL injection, XSS)
- [ ] 80%+ cobertura de tests con pytest incluyendo casos edge
- [ ] Tests E2E funcionando: flujo completo de cliente → pedido → estado
- [ ] CORS configurado para dominios específicos (no wildcard en producción)
- [ ] Secrets management configurado (API keys, JWT secrets en variables de entorno)
- [ ] Audit logging capturando todas las operaciones críticas
- [ ] Error handling no exponiendo información sensible del sistema
**Esfuerzo:** 3 días  
**Dependencias:** Integraciones y lógica de negocio listas

---

## 7. DOCUMENTACIÓN, DEPLOY & SOPORTE

- [ ] **Revisar y mejorar documentación Swagger de todos los endpoints**
- [ ] **Agregar README técnico y manuales de despliegue**
- [ ] **Configurar salud y monitoreo (Prometheus, health checks)**
- [ ] **Preparar scripts de backup y restauración**
- [ ] **Deploy en entorno staging (docker-compose)**
- [ ] **Checklist de control de calidad final**
**Criterios de Aceptación Específicos:**
- [ ] Swagger UI con 100% de endpoints documentados, incluyendo ejemplos y códigos de error
- [ ] README técnico completo con setup instructions paso a paso
- [ ] Docker Compose configurado para staging/producción con variables de entorno
- [ ] Scripts de backup/restore automatizados y probados en staging
- [ ] Monitoreo Prometheus configurado con alertas básicas (latencia, errores, disponibilidad)
- [ ] Load balancer/reverse proxy configurado (Nginx/Traefik)
- [ ] Checklist QA completo ejecutado y documentado (100% passing)
- [ ] Deployment en staging funcionando sin errores por 24+ horas
- [ ] Documentation de troubleshooting y procedimientos operativos
**Esfuerzo:** 2 días  
**Dependencias:** Seguridad y testing listos

---

## DEPENDENCIAS ENTRE TAREAS

- El modelado de datos y migraciones depende del análisis y diseño.
- Los endpoints CRUD no pueden iniciar sin los modelos y migraciones.
- Las integraciones (Redis, WhatsApp, cache) requieren los endpoints básicos listos.
- Seguridad y testing sólo tras endpoints y lógica principal.
- Documentación y despliegue al final, tras las fases de calidad.

---

## CRITERIOS DE ACEPTACIÓN GENERALES

- Todos los endpoints deben estar cubiertos en Swagger con ejemplos válidos.
- Pruebas automatizadas (unitarias/integración) >80% de cobertura.
- Validación de unicidad de clientes por teléfono funcional.
- Cacheo de menú y comprobación de stock en tiempo real.
- Seguridad JWT + rate limiting habilitados.
- Deploy reproducible vía Docker Compose.
- Documentación técnica y de usuario final completa.

---

## ESTIMACIÓN DE ESFUERZO TOTAL

**21 días hábiles (4 semanas)**  
*Puede variar según la experiencia del equipo y recursos disponibles.*

---

## RIESGOS TÉCNICOS IDENTIFICADOS

- 🟠 **Integración WhatsApp/IA:** Dependencia de APIs externas y posibles cambios en WhatsApp Business API.
- 🟠 **Manejo de concurrencia en pedidos:** Riesgo de race conditions en inventario.
- 🟠 **Escalabilidad de base de datos:** Crecimiento de pedidos y clientes puede requerir optimización y particionamiento.
- 🟠 **Testing de integración real con WhatsApp:** Mock inicial, integración real puede requerir ajustes.
- 🟠 **Complejidad en validaciones de stock y disponibilidad en tiempo real.**
- 🟠 **Gestión de backups y recuperación ante fallos requiere pruebas adicionales.**

---

## HITOS IMPORTANTES

- [ ] **Hito 1:** Base de proyecto y migraciones listas (Día 7)
- [ ] **Hito 2:** Endpoints principales CRUD funcionando (Día 12)
- [ ] **Hito 3:** Integración de cache y lógica de pedidos (Día 16)
- [ ] **Hito 4:** Seguridad, testing y validaciones completas (Día 19)
- [ ] **Hito 5:** Documentación, monitoreo y despliegue en staging (Día 21)

---

## NOTAS FINALES Y RECOMENDACIONES

- Utiliza los repositorios oficiales listados (ver sección contextual) para referencias y ejemplos de código.
- Revisa la documentación de FastAPI, SQLModel, Alembic y Swagger para asegurar buenas prácticas.
- Prioriza automatización de pruebas y despliegue desde el inicio.
- Realiza revisiones semanales de avances y ajustes de estimaciones.

¿Quieres que detalle el checklist para cada endpoint o alguna integración en concreto? ¿Te gustaría ejemplos de código directamente de la documentación oficial de FastAPI o Alembic?