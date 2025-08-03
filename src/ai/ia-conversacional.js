// Sistema de IA Conversacional Real usando OpenAI
// Permite conversar con la IA para configurar y ejecutar el sistema automáticamente
// Integración con MCP real usando SDK de Vercel

const { openai } = require('@ai-sdk/openai');
const { generateText, streamText } = require('ai');
const { MCPManager, MCPHelpers } = require('../config/mcp-config');
require('dotenv').config();

class IAConversacional {
  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
    this.model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    this.maxTokens = parseInt(process.env.OPENAI_MAX_TOKENS) || 4000;
    
    if (!this.apiKey) {
      throw new Error('❌ OPENAI_API_KEY no encontrada en variables de entorno');
    }

    // Inicializar MCP Manager
    this.mcpManager = null;
    this.mcpInitialized = false;

    this.contextoBase = `Eres un asistente especializado en análisis de proyectos de software y automatización con herramientas MCP (Context7, DeepWiki). 

Tu trabajo es:
1. Analizar proyectos de software automáticamente
2. Detectar tecnologías (frontend, backend, database, testing, infrastructure)
3. Generar documentación automática (requisitos, diseño, instrucciones)
4. Buscar repositorios oficiales para Context7 y DeepWiki usando MCP real
5. Crear flujos de trabajo optimizados
6. Proporcionar recomendaciones específicas

HERRAMIENTAS MCP DISPONIBLES:
- Context7: Para resolver library IDs y obtener documentación oficial
- DeepWiki: Para hacer preguntas sobre repositorios de GitHub y obtener información detallada

Siempre responde en español y de manera práctica y específica.`;

    console.log('🤖 IA Conversacional inicializada con OpenAI + MCP');
    console.log(`📝 Modelo: ${this.model}`);
    console.log(`🔑 API Key configurada: ✅`);
    console.log('🔧 MCP se inicializará bajo demanda');
  }

  // Inicializar MCP si no está inicializado
  async initializeMCP() {
    if (!this.mcpInitialized) {
      try {
        console.log('🔧 Inicializando herramientas MCP...');
        this.mcpManager = await MCPHelpers.initialize();
        this.mcpInitialized = true;
        console.log('✅ Herramientas MCP inicializadas correctamente');
      } catch (error) {
        console.error('❌ Error inicializando MCP:', error);
        console.warn('⚠️ Continuando sin herramientas MCP');
      }
    }
    return this.mcpInitialized;
  }

  // Conversación principal con la IA con herramientas MCP
  async conversar(mensaje, contextoProyecto = null) {
    try {
      // Inicializar MCP si es necesario
      await this.initializeMCP();

      const prompt = this.construirPrompt(mensaje, contextoProyecto);
      
      console.log('🤖 Consultando OpenAI con herramientas MCP...');
      
      // Preparar herramientas MCP si están disponibles
      let tools = {};
      if (this.mcpInitialized && this.mcpManager) {
        try {
          tools = this.mcpManager.getAllTools();
          console.log(`🔧 ${Object.keys(tools).length} herramientas MCP disponibles`);
        } catch (error) {
          console.warn('⚠️ Error obteniendo herramientas MCP:', error.message);
        }
      }

      const resultado = await generateText({
        model: openai(this.model),
        prompt: prompt,
        maxTokens: this.maxTokens,
        temperature: 0.7,
        tools: Object.keys(tools).length > 0 ? tools : undefined,
        toolChoice: 'auto',
        maxSteps: 5
      });

      console.log('✅ Respuesta recibida de OpenAI');
      return resultado.text;

    } catch (error) {
      console.error('❌ Error consultando OpenAI:', error.message);
      
      // Fallback a respuesta simulada si hay error
      return this.respuestaFallback(mensaje);
    }
  }

  // Análisis de proyecto con IA real
  async analizarProyectoConIA(rutaProyecto, estructuraProyecto) {
    const prompt = `Analiza este proyecto de software y proporciona un análisis completo:

RUTA DEL PROYECTO: ${rutaProyecto}

ESTRUCTURA DETECTADA:
${JSON.stringify(estructuraProyecto, null, 2)}

Por favor, analiza y proporciona:

1. NOMBRE DEL PROYECTO (si no hay uno obvio, genera uno descriptivo)
2. DESCRIPCIÓN (basada en la estructura y archivos encontrados)
3. TECNOLOGÍAS DETECTADAS:
   - Frontend: [lista de tecnologías frontend detectadas]
   - Backend: [lista de tecnologías backend detectadas]
   - Database: [bases de datos detectadas]
   - Testing: [herramientas de testing detectadas]
   - Infrastructure: [herramientas de infraestructura detectadas]
4. ARQUITECTURA INFERIDA (microservicios, monolito, serverless, jamstack)
5. OBJETIVOS DEL PROYECTO (3-4 objetivos principales)
6. FUNCIONALIDADES (4-5 funcionalidades principales)
7. NIVEL DE CONFIANZA (0-100%) del análisis

Responde en formato JSON para facilitar el procesamiento:

{
  "nombre": "nombre del proyecto",
  "descripcion": "descripción detallada",
  "tecnologias": {
    "frontend": ["tech1", "tech2"],
    "backend": ["tech1", "tech2"],
    "database": ["db1", "db2"],
    "testing": ["tool1", "tool2"],
    "infrastructure": ["infra1", "infra2"]
  },
  "arquitectura": "tipo de arquitectura",
  "objetivos": ["objetivo1", "objetivo2", "objetivo3"],
  "funcionalidades": ["func1", "func2", "func3", "func4"],
  "confianza": 85
}`;

    try {
      const respuesta = await this.conversar(prompt);
      
      // Intentar parsear como JSON
      try {
        const jsonMatch = respuesta.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
      } catch (parseError) {
        console.warn('⚠️ No se pudo parsear JSON, usando respuesta como texto');
      }

      // Si no es JSON válido, extraer información manualmente
      return this.extraerInformacionDeTexto(respuesta);

    } catch (error) {
      console.error('❌ Error en análisis con IA:', error);
      return this.analisisFallback(rutaProyecto);
    }
  }

  // Generar recomendaciones con IA real usando MCP
  async generarRecomendaciones(analisisProyecto, repositoriosEncontrados) {
    try {
      // Inicializar MCP para obtener información adicional
      await this.initializeMCP();

      // Enriquecer datos con información MCP si está disponible
      let informacionMCPAdicional = '';
      
      if (this.mcpInitialized) {
        console.log('🔍 Obteniendo información adicional con MCP...');
        
        // Obtener información de repositorios oficiales con DeepWiki
        if (repositoriosEncontrados && repositoriosEncontrados.length > 0) {
          for (const repo of repositoriosEncontrados.slice(0, 2)) { // Limitar a 2 repos
            try {
              const infoRepo = await MCPHelpers.askDeepWikiQuestion(
                repo.full_name || repo.name, 
                'What are the main features and best practices for this project?'
              );
              informacionMCPAdicional += `\n\nINFORMACIÓN MCP DE ${repo.name}:\n${JSON.stringify(infoRepo, null, 2)}`;
            } catch (error) {
              console.warn(`⚠️ Error obteniendo info MCP de ${repo.name}:`, error.message);
            }
          }
        }

        // Resolver library IDs con Context7 para tecnologías detectadas
        if (analisisProyecto.tecnologias) {
          const tecnologiasPrincipales = [
            ...analisisProyecto.tecnologias.frontend || [],
            ...analisisProyecto.tecnologias.backend || []
          ].slice(0, 3); // Limitar a 3 tecnologías

          for (const tech of tecnologiasPrincipales) {
            try {
              const libraryInfo = await MCPHelpers.resolveLibrary(tech);
              informacionMCPAdicional += `\n\nLIBRARY ID PARA ${tech}:\n${JSON.stringify(libraryInfo, null, 2)}`;
            } catch (error) {
              console.warn(`⚠️ Error resolviendo library ${tech}:`, error.message);
            }
          }
        }
      }

      const prompt = `Basándote en este análisis de proyecto, genera recomendaciones específicas:

PROYECTO ANALIZADO:
${JSON.stringify(analisisProyecto, null, 2)}

REPOSITORIOS ENCONTRADOS:
${JSON.stringify(repositoriosEncontrados, null, 2)}

${informacionMCPAdicional}

Genera recomendaciones específicas para:

1. FLUJO DE DESARROLLO OPTIMIZADO
2. USO DE CONTEXT7 (para documentación oficial) - usa los Library IDs obtenidos
3. USO DE DEEPWIKI (para análisis de código) - usa la información de repositorios obtenida
4. MEJORES PRÁCTICAS ESPECÍFICAS basadas en la información MCP
5. PRÓXIMOS PASOS ACCIONABLES
6. HERRAMIENTAS ADICIONALES RECOMENDADAS

IMPORTANTE: Si hay información MCP disponible, úsala para dar recomendaciones más específicas y precisas.

Proporciona respuestas prácticas y específicas para este proyecto.`;

      return await this.conversar(prompt);
    } catch (error) {
      console.error('❌ Error generando recomendaciones:', error);
      return this.recomendacionesFallback(analisisProyecto);
    }
  }

  // Conversar sobre configuración del proyecto
  async conversarConfiguracion(preguntaUsuario, contextoProyecto) {
    const prompt = `El usuario está configurando un proyecto y tiene esta pregunta:

PREGUNTA: ${preguntaUsuario}

CONTEXTO DEL PROYECTO:
${contextoProyecto ? JSON.stringify(contextoProyecto, null, 2) : 'No disponible'}

Responde de manera práctica y específica, proporcionando:
1. Respuesta directa a la pregunta
2. Pasos específicos si es necesario
3. Recomendaciones adicionales
4. Comandos específicos si aplica

Mantén la respuesta concisa pero completa.`;

    return await this.conversar(prompt);
  }

  // Generar documentación con IA real
  async generarDocumentacionIA(tipoDocumento, datosProyecto) {
    const prompts = {
      requisitos: `Genera un documento de requisitos profesional para este proyecto:

${JSON.stringify(datosProyecto, null, 2)}

Incluye:
- Descripción general completa
- Objetivos específicos y medibles
- Funcionalidades detalladas
- Requisitos técnicos por categoría
- Requisitos no funcionales
- Criterios de aceptación
- Plan de entregables

Formato en Markdown profesional.`,

      diseño: `Genera un documento de diseño técnico para este proyecto:

${JSON.stringify(datosProyecto, null, 2)}

Incluye:
- Arquitectura del sistema detallada
- Diagramas en formato Mermaid
- Estructura de base de datos
- APIs y endpoints
- Flujo de usuario
- Consideraciones de seguridad
- Plan de implementación por fases

Formato en Markdown con diagramas.`,

      instrucciones: `Genera instrucciones específicas para usar Context7 y DeepWiki con este proyecto:

${JSON.stringify(datosProyecto, null, 2)}

Incluye:
- Configuración específica para cada tecnología
- Ejemplos de preguntas para Context7
- Ejemplos de preguntas para DeepWiki  
- Flujo de trabajo recomendado
- Mejores prácticas
- Troubleshooting específico

Formato práctico y actionable.`
    };

    const prompt = prompts[tipoDocumento] || prompts.requisitos;
    
    try {
      return await this.conversar(prompt);
    } catch (error) {
      console.error(`❌ Error generando ${tipoDocumento}:`, error);
      return this.documentacionFallback(tipoDocumento, datosProyecto);
    }
  }

  // Construir prompt con contexto y estado MCP
  construirPrompt(mensaje, contextoProyecto) {
    let prompt = this.contextoBase + '\n\n';
    
    // Agregar información sobre estado MCP
    if (this.mcpInitialized) {
      prompt += `ESTADO MCP: ✅ Herramientas MCP activas y disponibles\n`;
      prompt += `- Context7: Disponible para resolver library IDs\n`;
      prompt += `- DeepWiki: Disponible para consultas sobre repositorios\n\n`;
    } else {
      prompt += `ESTADO MCP: ⚠️ Herramientas MCP no inicializadas (se activarán automáticamente si es necesario)\n\n`;
    }
    
    if (contextoProyecto) {
      prompt += `CONTEXTO DEL PROYECTO ACTUAL:\n${JSON.stringify(contextoProyecto, null, 2)}\n\n`;
    }
    
    prompt += `CONSULTA DEL USUARIO:\n${mensaje}\n\n`;
    prompt += 'Responde de manera práctica y específica. Si necesitas información adicional de repositorios o documentación, las herramientas MCP están disponibles:';
    
    return prompt;
  }

  // Cerrar conexiones MCP al finalizar
  async cerrarConexiones() {
    if (this.mcpInitialized) {
      console.log('🔌 Cerrando conexiones MCP...');
      await MCPHelpers.close();
      this.mcpInitialized = false;
      this.mcpManager = null;
      console.log('✅ Conexiones MCP cerradas');
    }
  }

  // Extraer información de texto cuando no es JSON
  extraerInformacionDeTexto(texto) {
    // Implementación básica para extraer información
    return {
      nombre: this.extraerSeccion(texto, 'nombre', 'Proyecto Analizado por IA'),
      descripcion: this.extraerSeccion(texto, 'descripcion|descripción', 'Proyecto analizado automáticamente'),
      tecnologias: {
        frontend: this.extraerLista(texto, 'frontend'),
        backend: this.extraerLista(texto, 'backend'),
        database: this.extraerLista(texto, 'database|base.*datos'),
        testing: this.extraerLista(texto, 'testing|test'),
        infrastructure: this.extraerLista(texto, 'infrastructure|infraestructura')
      },
      arquitectura: this.extraerSeccion(texto, 'arquitectura', 'Arquitectura moderna'),
      objetivos: this.extraerLista(texto, 'objetivos|objetivos'),
      funcionalidades: this.extraerLista(texto, 'funcionalidades|funciones'),
      confianza: this.extraerNumero(texto, 'confianza', 75)
    };
  }

  extraerSeccion(texto, patron, fallback) {
    const regex = new RegExp(`${patron}[:\\s]*([^\\n]+)`, 'i');
    const match = texto.match(regex);
    return match ? match[1].trim() : fallback;
  }

  extraerLista(texto, patron) {
    const regex = new RegExp(`${patron}[:\\s]*\\[([^\\]]+)\\]`, 'i');
    const match = texto.match(regex);
    if (match) {
      return match[1].split(',').map(item => item.trim().replace(/"/g, ''));
    }
    return ['Por determinar'];
  }

  extraerNumero(texto, patron, fallback) {
    const regex = new RegExp(`${patron}[:\\s]*(\\d+)`, 'i');
    const match = texto.match(regex);
    return match ? parseInt(match[1]) : fallback;
  }

  // Fallbacks en caso de error
  respuestaFallback(mensaje) {
    return `He recibido tu consulta: "${mensaje}". 
    
Actualmente estoy experimentando problemas de conectividad con OpenAI, pero puedo ayudarte de manera básica:

1. Para análisis de proyectos: El sistema puede detectar tecnologías automáticamente
2. Para configuración: Revisa los archivos .env y configuración
3. Para documentación: Se genera automáticamente basada en la estructura

¿Podrías ser más específico sobre qué necesitas?`;
  }

  analisisFallback(rutaProyecto) {
    return {
      nombre: "Proyecto Analizado Automáticamente",
      descripcion: "Proyecto detectado automáticamente por el sistema",
      tecnologias: {
        frontend: ["Por determinar"],
        backend: ["Por determinar"], 
        database: ["Por determinar"],
        testing: ["Por determinar"],
        infrastructure: ["Por determinar"]
      },
      arquitectura: "Arquitectura por determinar",
      objetivos: [
        "Implementar funcionalidades del proyecto",
        "Seguir mejores prácticas de desarrollo",
        "Crear documentación completa"
      ],
      funcionalidades: [
        "Funcionalidades por determinar según análisis",
        "Sistema básico de la aplicación",
        "Interfaz de usuario"
      ],
      confianza: 50
    };
  }

  recomendacionesFallback(analisisProyecto) {
    return `## Recomendaciones Básicas

### Flujo de Desarrollo
1. Revisar la estructura del proyecto
2. Identificar tecnologías principales
3. Configurar herramientas de desarrollo

### Uso de Context7
- Buscar documentación oficial de las tecnologías detectadas
- Usar Library IDs específicos para cada tecnología

### Uso de DeepWiki
- Analizar repositorios oficiales de GitHub
- Estudiar implementaciones reales

### Próximos Pasos
1. Completar la configuración del proyecto
2. Implementar funcionalidades básicas
3. Agregar testing automatizado`;
  }

  documentacionFallback(tipo, datos) {
    return `# ${tipo.charAt(0).toUpperCase() + tipo.slice(1)} - ${datos.nombre || 'Proyecto'}

## Documento Generado Automáticamente

Este documento fue generado automáticamente por el sistema.

### Información del Proyecto
- **Nombre:** ${datos.nombre || 'Por determinar'}
- **Descripción:** ${datos.descripcion || 'Por determinar'}

### Tecnologías
${Object.entries(datos.tecnologias || {}).map(([cat, techs]) => 
  `- **${cat}:** ${Array.isArray(techs) ? techs.join(', ') : techs}`
).join('\n')}

### Notas
Para obtener documentación más detallada, asegúrate de que la conexión con OpenAI esté funcionando correctamente.`;
  }
}

module.exports = IAConversacional;