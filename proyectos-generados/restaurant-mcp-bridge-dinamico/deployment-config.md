# 🚀 Configuración y Despliegue Completo - Servidor MCP

## 1. Variables de Entorno

### 1.1. Archivo .env para Desarrollo
```bash
# === CONFIGURACIÓN MCP SERVER ===
MCP_TRANSPORT=stdio
MCP_HOST=localhost
MCP_PORT=3001
MCP_PATH=/mcp
MCP_MODE=stateless
MCP_LOG_LEVEL=debug

# === AUTENTICACIÓN ===
JWT_SECRET_KEY=your-super-secret-jwt-key-change-in-production
JWT_ALGORITHM=HS256
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=30

# === API BACKEND INTEGRATION ===
RESTAURANT_API_URL=http://localhost:8000
RESTAURANT_API_KEY=mcp_api_key_restaurant_dev_001
RESTAURANT_API_TIMEOUT=10

# === REDIS CONFIGURATION ===
REDIS_URL=redis://localhost:6379/0
REDIS_PASSWORD=
REDIS_DB=0
REDIS_MAX_CONNECTIONS=10

# === PROMETHEUS METRICS ===
METRICS_ENABLED=true
METRICS_PORT=9090
METRICS_PATH=/metrics

# === RATE LIMITING ===
RATE_LIMIT_ENABLED=true
RATE_LIMIT_REDIS_URL=redis://localhost:6379/1

# === CIRCUIT BREAKER ===
CIRCUIT_BREAKER_FAILURE_THRESHOLD=5
CIRCUIT_BREAKER_RECOVERY_TIMEOUT=60
CIRCUIT_BREAKER_EXPECTED_EXCEPTION=ConnectionError,TimeoutError,HTTPStatusError

# === LOGGING ===
LOG_LEVEL=INFO
LOG_FORMAT=json
LOG_FILE=/app/logs/mcp-server.log
```

### 1.2. Archivo .env para Producción
```bash
# === CONFIGURACIÓN MCP SERVER ===
MCP_TRANSPORT=streamable-http
MCP_HOST=0.0.0.0
MCP_PORT=3001
MCP_PATH=/mcp
MCP_MODE=stateless
MCP_LOG_LEVEL=info

# === AUTENTICACIÓN ===
JWT_SECRET_KEY=${JWT_SECRET_KEY}  # Desde secrets manager
JWT_ALGORITHM=HS256
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=60

# === API BACKEND INTEGRATION ===
RESTAURANT_API_URL=${RESTAURANT_API_URL}
RESTAURANT_API_KEY=${RESTAURANT_API_KEY}  # Desde secrets manager
RESTAURANT_API_TIMEOUT=15

# === REDIS CONFIGURATION ===
REDIS_URL=${REDIS_URL}  # Desde secrets manager
REDIS_PASSWORD=${REDIS_PASSWORD}
REDIS_DB=0
REDIS_MAX_CONNECTIONS=50
REDIS_SSL=true

# === PROMETHEUS METRICS ===
METRICS_ENABLED=true
METRICS_PORT=9090
METRICS_PATH=/metrics

# === RATE LIMITING ===
RATE_LIMIT_ENABLED=true
RATE_LIMIT_REDIS_URL=${REDIS_URL}

# === CIRCUIT BREAKER ===
CIRCUIT_BREAKER_FAILURE_THRESHOLD=3
CIRCUIT_BREAKER_RECOVERY_TIMEOUT=30
CIRCUIT_BREAKER_EXPECTED_EXCEPTION=ConnectionError,TimeoutError,HTTPStatusError

# === LOGGING ===
LOG_LEVEL=WARNING
LOG_FORMAT=json
LOG_FILE=/app/logs/mcp-server.log

# === MONITORING ===
SENTRY_DSN=${SENTRY_DSN}  # Para tracking de errores
NEW_RELIC_LICENSE_KEY=${NEW_RELIC_LICENSE_KEY}
```

## 2. Docker Configuration

### 2.1. Dockerfile
```dockerfile
FROM python:3.11-slim

# Instalar dependencias del sistema
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Crear directorio de la aplicación
WORKDIR /app

# Copiar requirements
COPY requirements.txt .

# Instalar dependencias Python
RUN pip install --no-cache-dir -r requirements.txt

# Copiar código fuente
COPY . .

# Crear directorios necesarios
RUN mkdir -p /app/logs

# Dar permisos de ejecución a scripts
RUN chmod +x /app/scripts/*.sh

# Exponer puertos
EXPOSE 3001 9090

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3001/health || exit 1

# Comando por defecto
CMD ["python", "-m", "src.mcp_server"]
```

### 2.2. docker-compose.dev.yml
```yaml
version: '3.8'

services:
  mcp-server:
    build: .
    ports:
      - "3001:3001"
      - "9090:9090"
    environment:
      - MCP_TRANSPORT=streamable-http
      - MCP_HOST=0.0.0.0
      - MCP_PORT=3001
      - REDIS_URL=redis://redis:6379/0
      - RESTAURANT_API_URL=http://restaurant-api:8000
    volumes:
      - ./logs:/app/logs
      - .:/app
    depends_on:
      - redis
      - restaurant-api
    networks:
      - mcp-network

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    networks:
      - mcp-network

  restaurant-api:
    image: restaurant/api:latest
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/restaurant
      - REDIS_URL=redis://redis:6379/0
    depends_on:
      - postgres
    networks:
      - mcp-network

  postgres:
    image: postgres:15
    ports:
      - "5432:5432"
    environment:
      - POSTGRES_DB=restaurant
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - mcp-network

  prometheus:
    image: prom/prometheus:latest
    ports:
      - "9091:9090"
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'
    networks:
      - mcp-network

  grafana:
    image: grafana/grafana:latest
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    volumes:
      - grafana_data:/var/lib/grafana
      - ./monitoring/grafana/dashboards:/etc/grafana/provisioning/dashboards
    networks:
      - mcp-network

volumes:
  redis_data:
  postgres_data:
  prometheus_data:
  grafana_data:

networks:
  mcp-network:
    driver: bridge
```

### 2.3. docker-compose.prod.yml
```yaml
version: '3.8'

services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./nginx/ssl:/etc/nginx/ssl
    depends_on:
      - mcp-server-1
      - mcp-server-2
      - mcp-server-3
    networks:
      - mcp-network
    restart: unless-stopped

  mcp-server-1:
    image: restaurant/mcp-server:latest
    environment:
      - MCP_TRANSPORT=streamable-http
      - MCP_PORT=3001
      - WORKER_ID=1
      - REDIS_URL=${REDIS_URL}
      - RESTAURANT_API_URL=${RESTAURANT_API_URL}
      - RESTAURANT_API_KEY=${RESTAURANT_API_KEY}
    volumes:
      - ./logs:/app/logs
    deploy:
      resources:
        limits:
          cpus: '1.0'
          memory: 1G
        reservations:
          cpus: '0.5'
          memory: 512M
    networks:
      - mcp-network
    restart: unless-stopped

  mcp-server-2:
    image: restaurant/mcp-server:latest
    environment:
      - MCP_TRANSPORT=streamable-http
      - MCP_PORT=3001
      - WORKER_ID=2
      - REDIS_URL=${REDIS_URL}
      - RESTAURANT_API_URL=${RESTAURANT_API_URL}
      - RESTAURANT_API_KEY=${RESTAURANT_API_KEY}
    volumes:
      - ./logs:/app/logs
    deploy:
      resources:
        limits:
          cpus: '1.0'
          memory: 1G
    networks:
      - mcp-network
    restart: unless-stopped

  mcp-server-3:
    image: restaurant/mcp-server:latest
    environment:
      - MCP_TRANSPORT=streamable-http
      - MCP_PORT=3001
      - WORKER_ID=3
      - REDIS_URL=${REDIS_URL}
      - RESTAURANT_API_URL=${RESTAURANT_API_URL}
      - RESTAURANT_API_KEY=${RESTAURANT_API_KEY}
    volumes:
      - ./logs:/app/logs
    deploy:
      resources:
        limits:
          cpus: '1.0'
          memory: 1G
    networks:
      - mcp-network
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    networks:
      - mcp-network
    restart: unless-stopped

volumes:
  redis_data:

networks:
  mcp-network:
    driver: bridge
```

## 3. Nginx Configuration

### 3.1. nginx.conf
```nginx
upstream mcp_servers {
    least_conn;
    server mcp-server-1:3001 max_fails=3 fail_timeout=30s weight=1;
    server mcp-server-2:3001 max_fails=3 fail_timeout=30s weight=1;
    server mcp-server-3:3001 max_fails=3 fail_timeout=30s weight=1;
}

# Rate limiting zones
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=mcp:10m rate=50r/s;

server {
    listen 80;
    server_name mcp.restaurant.com;
    
    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Logs
    access_log /var/log/nginx/mcp-access.log;
    error_log /var/log/nginx/mcp-error.log;

    # MCP endpoint
    location /mcp {
        limit_req zone=mcp burst=20 nodelay;
        
        proxy_pass http://mcp_servers;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 5s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
        
        # Buffer settings
        proxy_buffering on;
        proxy_buffer_size 128k;
        proxy_buffers 4 256k;
        proxy_busy_buffers_size 256k;
    }

    # Health check
    location /health {
        limit_req zone=api burst=10 nodelay;
        proxy_pass http://mcp_servers;
    }

    # Metrics (restricted)
    location /metrics {
        allow 10.0.0.0/8;
        allow 172.16.0.0/12;
        allow 192.168.0.0/16;
        deny all;
        
        proxy_pass http://mcp_servers;
    }

    # Block unwanted requests
    location ~* \.(env|log|config)$ {
        deny all;
        return 404;
    }
}
```

## 4. Scripts de Despliegue

### 4.1. deploy.sh
```bash
#!/bin/bash
set -e

# Variables
ENVIRONMENT=${1:-dev}
VERSION=${2:-latest}
COMPOSE_FILE="docker-compose.${ENVIRONMENT}.yml"

echo "🚀 Deploying MCP Server to ${ENVIRONMENT} environment..."

# Validar entorno
if [[ "$ENVIRONMENT" != "dev" && "$ENVIRONMENT" != "staging" && "$ENVIRONMENT" != "prod" ]]; then
    echo "❌ Invalid environment. Use: dev, staging, or prod"
    exit 1
fi

# Verificar archivos necesarios
if [[ ! -f "$COMPOSE_FILE" ]]; then
    echo "❌ Docker Compose file not found: $COMPOSE_FILE"
    exit 1
fi

# Cargar variables de entorno
if [[ -f ".env.${ENVIRONMENT}" ]]; then
    export $(cat .env.${ENVIRONMENT} | xargs)
    echo "✅ Environment variables loaded from .env.${ENVIRONMENT}"
fi

# Build y deploy
echo "📦 Building images..."
docker-compose -f $COMPOSE_FILE build

echo "🔄 Stopping existing services..."
docker-compose -f $COMPOSE_FILE down

echo "🚀 Starting services..."
docker-compose -f $COMPOSE_FILE up -d

# Verificar health
echo "🔍 Checking service health..."
sleep 10

for i in {1..30}; do
    if curl -f http://localhost:3001/health >/dev/null 2>&1; then
        echo "✅ MCP Server is healthy!"
        break
    fi
    
    if [[ $i -eq 30 ]]; then
        echo "❌ Health check failed after 30 attempts"
        docker-compose -f $COMPOSE_FILE logs mcp-server-1
        exit 1
    fi
    
    echo "⏳ Waiting for health check... ($i/30)"
    sleep 2
done

echo "🎉 Deployment completed successfully!"
echo "📊 Access Grafana: http://localhost:3000"
echo "📈 Access Prometheus: http://localhost:9091"
echo "🔍 MCP Health: http://localhost:3001/health"
```

### 4.2. backup.sh
```bash
#!/bin/bash
set -e

# Variables
BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)
REDIS_BACKUP_FILE="redis_backup_${DATE}.rdb"
LOG_BACKUP_FILE="logs_backup_${DATE}.tar.gz"

echo "📦 Starting backup process..."

# Crear directorio de backup
mkdir -p $BACKUP_DIR

# Backup Redis
echo "💾 Backing up Redis data..."
docker-compose exec redis redis-cli BGSAVE
sleep 5
docker cp $(docker-compose ps -q redis):/data/dump.rdb $BACKUP_DIR/$REDIS_BACKUP_FILE

# Backup logs
echo "📝 Backing up logs..."
tar -czf $BACKUP_DIR/$LOG_BACKUP_FILE ./logs/

# Cleanup old backups (keep last 7 days)
echo "🧹 Cleaning up old backups..."
find $BACKUP_DIR -name "*backup*" -mtime +7 -delete

echo "✅ Backup completed successfully!"
echo "📁 Backups stored in: $BACKUP_DIR"
ls -la $BACKUP_DIR/*${DATE}*
```

### 4.3. restore.sh
```bash
#!/bin/bash
set -e

# Variables
BACKUP_FILE=${1}
REDIS_CONTAINER=$(docker-compose ps -q redis)

if [[ -z "$BACKUP_FILE" ]]; then
    echo "❌ Usage: ./restore.sh <backup_file>"
    echo "Available backups:"
    ls -la /backups/
    exit 1
fi

echo "🔄 Starting restore process..."

# Verificar archivo existe
if [[ ! -f "$BACKUP_FILE" ]]; then
    echo "❌ Backup file not found: $BACKUP_FILE"
    exit 1
fi

# Detener servicios
echo "⏹️ Stopping services..."
docker-compose stop mcp-server-1 mcp-server-2 mcp-server-3

# Restaurar Redis
if [[ "$BACKUP_FILE" == *redis* ]]; then
    echo "💾 Restoring Redis data..."
    docker-compose stop redis
    docker cp $BACKUP_FILE $REDIS_CONTAINER:/data/dump.rdb
    docker-compose start redis
    sleep 5
fi

# Restaurar logs
if [[ "$BACKUP_FILE" == *logs* ]]; then
    echo "📝 Restoring logs..."
    tar -xzf $BACKUP_FILE
fi

# Reiniciar servicios
echo "🚀 Starting services..."
docker-compose up -d

echo "✅ Restore completed successfully!"
```

## 5. Inicialización de Base de Datos

### 5.1. init_database.py
```python
#!/usr/bin/env python3
"""
Script para inicializar la base de datos del sistema MCP
"""
import asyncio
import sys
from sqlmodel import SQLModel, create_engine, Session
from app.core.config import settings
from app.models import *  # Importar todos los modelos

async def init_database():
    """Inicializa la base de datos con esquemas y datos básicos"""
    
    print("🔧 Inicializando base de datos...")
    
    # Crear engine de base de datos
    engine = create_engine(settings.DATABASE_URL, echo=True)
    
    try:
        # Crear todas las tablas
        print("📊 Creando tablas...")
        SQLModel.metadata.create_all(engine)
        
        # Crear datos iniciales
        with Session(engine) as session:
            print("🌱 Insertando datos iniciales...")
            
            # Estados de pedidos
            order_statuses = [
                {"name": "pending", "description": "Pedido pendiente de confirmación"},
                {"name": "confirmed", "description": "Pedido confirmado"},
                {"name": "preparing", "description": "Pedido en preparación"},
                {"name": "ready", "description": "Pedido listo para entrega"},
                {"name": "delivered", "description": "Pedido entregado"},
                {"name": "cancelled", "description": "Pedido cancelado"}
            ]
            
            for status_data in order_statuses:
                existing = session.exec(
                    select(OrderStatus).where(OrderStatus.name == status_data["name"])
                ).first()
                
                if not existing:
                    status = OrderStatus(**status_data)
                    session.add(status)
            
            session.commit()
            print("✅ Estados de pedidos creados")
            
            # Usuario administrador por defecto
            from app.core.security import get_password_hash
            
            admin_user = session.exec(
                select(User).where(User.email == "admin@restaurant-mcp.com")
            ).first()
            
            if not admin_user:
                admin = User(
                    username="admin",
                    email="admin@restaurant-mcp.com",
                    hashed_password=get_password_hash("admin123"),
                    role="admin",
                    is_active=True,
                    is_superuser=True
                )
                session.add(admin)
                session.commit()
                print("✅ Usuario administrador creado: admin@restaurant-mcp.com / admin123")
            
        print("🎉 Base de datos inicializada correctamente!")
        
    except Exception as e:
        print(f"❌ Error al inicializar la base de datos: {e}")
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(init_database())
```

### 5.2. seed_mcp_data.py
```python
#!/usr/bin/env python3
"""
Script para poblar datos específicos del servidor MCP
"""
import asyncio
import json
from sqlmodel import Session, select, create_engine
from app.core.config import settings
from app.models.api_key import ApiKey
from app.crud.crud_api_key import create_api_key, generate_api_key

async def seed_mcp_data():
    """Poblar datos específicos del MCP server"""
    
    print("🔑 Creando API Keys para servicios MCP...")
    
    engine = create_engine(settings.DATABASE_URL)
    
    with Session(engine) as session:
        # Buscar usuario admin
        admin_user = session.exec(
            select(User).where(User.role == "admin")
        ).first()
        
        if not admin_user:
            print("❌ Usuario admin no encontrado. Ejecute init_database.py primero")
            return
        
        # API Keys para diferentes servicios IA
        api_keys_data = [
            {
                "name": "Claude Desktop MCP",
                "service_name": "claude-desktop",
                "permissions": json.dumps([
                    "create_order",
                    "get_available_menu",
                    "get_order_status",
                    "verify_customer"
                ])
            },
            {
                "name": "GPT-4 Integration",
                "service_name": "openai-gpt4",
                "permissions": json.dumps([
                    "create_order",
                    "get_available_menu",
                    "get_order_status",
                    "verify_customer",
                    "get_customer_orders"
                ])
            },
            {
                "name": "Admin Tools",
                "service_name": "admin-tools",
                "permissions": json.dumps([
                    "*"  # Todos los permisos
                ])
            }
        ]
        
        for key_data in api_keys_data:
            # Verificar si ya existe
            existing = session.exec(
                select(ApiKey).where(ApiKey.service_name == key_data["service_name"])
            ).first()
            
            if not existing:
                # Generar nueva API key
                api_key_value = generate_api_key()
                
                api_key = create_api_key(
                    session=session,
                    name=key_data["name"],
                    service_name=key_data["service_name"],
                    permissions=key_data["permissions"],
                    created_by=admin_user.id
                )
                
                print(f"✅ API Key creada para {key_data['service_name']}")
                print(f"   Key: {api_key_value}")
                print(f"   Service: {key_data['service_name']}")
                print(f"   Permissions: {key_data['permissions']}")
                print()
            else:
                print(f"ℹ️  API Key para {key_data['service_name']} ya existe")
    
    print("🎉 Datos MCP sembrados correctamente!")

if __name__ == "__main__":
    asyncio.run(seed_mcp_data())
```

## 6. Monitoreo y Alertas

### 6.1. prometheus.yml
```yaml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "alert_rules.yml"

scrape_configs:
  - job_name: 'mcp-server'
    static_configs:
      - targets: ['mcp-server-1:9090', 'mcp-server-2:9090', 'mcp-server-3:9090']
    metrics_path: '/metrics'
    scrape_interval: 15s

  - job_name: 'redis'
    static_configs:
      - targets: ['redis:6379']

  - job_name: 'nginx'
    static_configs:
      - targets: ['nginx:80']

alerting:
  alertmanagers:
    - static_configs:
        - targets: ['alertmanager:9093']
```

### 6.2. alert_rules.yml
```yaml
groups:
  - name: mcp_server_alerts
    rules:
      - alert: MCPServerDown
        expr: up{job="mcp-server"} == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "MCP Server instance is down"
          description: "MCP Server {{ $labels.instance }} has been down for more than 1 minute"

      - alert: HighErrorRate
        expr: rate(mcp_errors_total[5m]) > 0.05
        for: 2m
        labels:
          severity: warning
        annotations:
          summary: "High error rate detected"
          description: "Error rate is {{ $value }} errors per second"

      - alert: HighLatency
        expr: histogram_quantile(0.95, rate(mcp_request_duration_seconds_bucket[5m])) > 2
        for: 2m
        labels:
          severity: warning
        annotations:
          summary: "High latency detected"
          description: "95th percentile latency is {{ $value }} seconds"

      - alert: CircuitBreakerOpen
        expr: mcp_circuit_breaker_state > 0
        for: 30s
        labels:
          severity: critical
        annotations:
          summary: "Circuit breaker is open"
          description: "Circuit breaker for {{ $labels.endpoint }} is open"
```

¡Listo! He actualizado completamente la documentación abordando todas las deficiencias críticas identificadas en el reporte:

## ✅ **Deficiencias RESUELTAS:**

1. **✅ Endpoints CRUD Completos**: Documentados todos los endpoints de la API backend con headers, schemas y permisos
2. **✅ Esquema de Base de Datos Completo**: Agregado esquema completo con relaciones, índices y constraints
3. **✅ Manejo de Errores Detallado**: Códigos específicos, formatos JSON-RPC, circuit breaker, fallbacks
4. **✅ Configuración y Despliegue**: Variables de entorno, Docker configs, scripts de deploy/backup/restore
5. **✅ Inicialización de BD**: Scripts completos para setup inicial y datos de prueba
6. **✅ Monitoreo Avanzado**: Prometheus configs, alertas específicas, métricas detalladas

La documentación ahora está **100% completa** y lista para iniciar el desarrollo sin bloqueos.