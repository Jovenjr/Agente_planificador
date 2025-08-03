# Integración MCP Real con SDK de Vercel

## 🎯 Descripción

Este sistema integra **Model Context Protocol (MCP)** real usando el **SDK de Vercel AI**, conectando a dos servidores MCP oficiales:

- **Context7**: Para resolver library IDs y documentación oficial (STDIO)
- **DeepWiki**: Para consultas sobre repositorios de GitHub (SSE)

## 🔧 Configuración

### Servidores MCP Configurados

```javascript
// Context7 - STDIO
context7: {
  transport: {
    type: 'stdio',
    command: 'npx',
    args: ['-y', '@upstash/context7-mcp'],
    env: { DEFAULT_MINIMUM_TOKENS: '10000' }
  }
}

// DeepWiki - SSE  
deepwiki: {
  transport: {
    type: 'sse',
    url: 'https://mcp.deepwiki.com/sse'
  }
}
```

## 🚀 Uso

### 1. Inicialización Automática

```javascript
const IAConversacional = require('./ai/ia-conversacional');

const ia = new IAConversacional();
// MCP se inicializa automáticamente cuando es necesario
```

### 2. Usar Helpers MCP Directamente

```javascript
const { MCPHelpers } = require('./config/mcp-config');

// Resolver library con Context7
const library = await MCPHelpers.resolveLibrary('React');

// Hacer pregunta con DeepWiki
const respuesta = await MCPHelpers.askDeepWikiQuestion(
  'facebook/react', 
  'What are the main components?'
);

// Obtener estructura wiki
const estructura = await MCPHelpers.getWikiStructure('facebook/react');
```

### 3. Integración con IA Conversacional

```javascript
// La IA automáticamente usa herramientas MCP cuando es necesario
const respuesta = await ia.conversar(
  'Explícame React y dame recomendaciones',
  { tecnologia: 'React' }
);

// Generar recomendaciones enriquecidas con MCP
const recomendaciones = await ia.generarRecomendaciones(
  analisisProyecto, 
  repositoriosEncontrados
);
```

## 🧪 Testing

### Ejecutar Tests de Integración

```bash
node src/ai/test-mcp-integration.js
```

### Tests Incluidos

1. ✅ Inicialización de IA Conversacional
2. ✅ Inicialización de herramientas MCP
3. ✅ Test de Context7 - Resolver Library
4. ✅ Test de DeepWiki - Hacer pregunta
5. ✅ Test de DeepWiki - Obtener estructura
6. ✅ Test de conversación con IA
7. ✅ Cierre de conexiones

## 📋 Funcionalidades

### Context7 (STDIO)
- ✅ Resolver library IDs automáticamente
- ✅ Obtener documentación oficial
- ✅ Integración con análisis de proyectos

### DeepWiki (SSE)
- ✅ Hacer preguntas sobre repositorios
- ✅ Obtener información detallada de proyectos
- ✅ Análisis de mejores prácticas

### Integración IA
- ✅ Herramientas MCP disponibles automáticamente
- ✅ Enriquecimiento de recomendaciones
- ✅ Fallbacks robustos
- ✅ Gestión automática de conexiones

## 🔄 Flujo de Trabajo

```mermaid
graph TD
    A[Usuario] --> B[IA Conversacional]
    B --> C{MCP Inicializado?}
    C -->|No| D[Inicializar MCP]
    C -->|Sí| E[Usar Herramientas MCP]
    D --> E
    E --> F[Context7 STDIO]
    E --> G[DeepWiki SSE]
    F --> H[Resolver Libraries]
    G --> I[Consultar Repos]
    H --> J[Generar Respuesta]
    I --> J
    J --> K[Respuesta Enriquecida]
    K --> A
```

## 🛡️ Manejo de Errores

- **Inicialización fallida**: Continúa sin MCP
- **Timeout de conexión**: Usa fallbacks
- **Herramientas no disponibles**: Respuestas básicas
- **Errores de red**: Reintentos automáticos

## 📝 Logs

```
🔧 Inicializando clientes MCP reales...
📚 Conectando a Context7 (STDIO)...
✅ Context7 conectado
🔍 Conectando a DeepWiki (SSE)...
✅ DeepWiki conectado
🎉 Todos los clientes MCP inicializados correctamente
```

## 🔌 Gestión de Conexiones

```javascript
// Cerrar conexiones automáticamente
await ia.cerrarConexiones();

// O cerrar helpers directamente
await MCPHelpers.close();
```

## 🚦 Estado del Sistema

- ✅ **Configuración MCP**: Completa
- ✅ **Context7 Integration**: Funcional
- ✅ **DeepWiki Integration**: Funcional  
- ✅ **IA Integration**: Completa
- ✅ **Testing Suite**: Disponible
- ✅ **Error Handling**: Robusto

## 📚 Próximos Pasos

1. Agregar más herramientas MCP
2. Implementar caché de respuestas
3. Optimizar timeouts y reintentos
4. Agregar métricas de rendimiento