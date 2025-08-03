// Demostración de integración con herramientas MCP reales
// Este script muestra cómo usar las herramientas MCP disponibles en el sistema

const { MCPManager, MCPHelpers } = require('../config/mcp-config');
const OrquestadorFlujo = require('../flujo-desarrollo/orquestador-flujo');

class DemoMCPIntegration {
  constructor() {
    this.mcpManager = new MCPManager();
    this.orquestador = new OrquestadorFlujo();
  }

  async ejecutarDemoCompleto() {
    console.log('🎬 Iniciando demostración de integración MCP...\n');

    try {
      // Paso 1: Mostrar herramientas disponibles
      await this.mostrarHerramientasDisponibles();

      // Paso 2: Demostrar Context7
      await this.demostrarContext7();

      // Paso 3: Demostrar DeepWiki
      await this.demostrarDeepWiki();

      // Paso 4: Demostrar YouTube MCP
      await this.demostrarYouTubeMCP();

      // Paso 5: Ejecutar flujo completo con MCP
      await this.ejecutarFlujoConMCP();

      console.log('\n✅ Demostración completada exitosamente!');

    } catch (error) {
      console.error('❌ Error en la demostración:', error);
    }
  }

  async mostrarHerramientasDisponibles() {
    console.log('🔧 Paso 1: Herramientas MCP Disponibles\n');

    const reporte = this.mcpManager.generateToolsReport();
    
    console.log(`📊 Total de herramientas configuradas: ${reporte.totalTools}`);
    console.log(`✅ Herramientas disponibles: ${reporte.availableTools.join(', ')}`);
    console.log(`❌ Herramientas no disponibles: ${reporte.unavailableTools.join(', ')}`);

    console.log('\n📋 Configuraciones:');
    for (const [tool, config] of Object.entries(reporte.configurations)) {
      console.log(`  - ${tool}: ${JSON.stringify(config, null, 2)}`);
    }

    console.log('\n' + '='.repeat(50) + '\n');
  }

  async demostrarContext7() {
    console.log('🔍 Paso 2: Demostración de Context7\n');

    const tecnologias = ['React', 'TypeScript', 'Next.js'];

    for (const tecnologia of tecnologias) {
      try {
        console.log(`🔍 Resolviendo library ID para: ${tecnologia}`);
        const resultado = await MCPHelpers.resolveLibrary(tecnologia);
        console.log(`  ✅ Resultado: ${JSON.stringify(resultado, null, 2)}`);
      } catch (error) {
        console.log(`  ❌ Error: ${error.message}`);
      }
    }

    console.log('\n' + '='.repeat(50) + '\n');
  }

  async demostrarDeepWiki() {
    console.log('📚 Paso 3: Demostración de DeepWiki\n');

    const preguntas = [
      {
        repo: 'facebook/react',
        pregunta: '¿Cómo crear un componente funcional con TypeScript?'
      },
      {
        repo: 'vercel/next.js',
        pregunta: '¿Cómo configurar routing en Next.js?'
      }
    ];

    for (const { repo, pregunta } of preguntas) {
      try {
        console.log(`🔍 Preguntando a DeepWiki: ${repo}`);
        console.log(`  Pregunta: ${pregunta}`);
        const resultado = await MCPHelpers.askDeepWikiQuestion(repo, pregunta);
        console.log(`  ✅ Respuesta: ${resultado.answer}`);
        console.log(`  📊 Confianza: ${resultado.confidence}`);
      } catch (error) {
        console.log(`  ❌ Error: ${error.message}`);
      }
    }

    console.log('\n' + '='.repeat(50) + '\n');
  }

  async demostrarYouTubeMCP() {
    console.log('🎥 Paso 4: Demostración de YouTube MCP\n');

    const videos = [
      {
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        idioma: 'es'
      },
      {
        url: 'https://www.youtube.com/watch?v=example',
        idioma: 'en'
      }
    ];

    for (const { url, idioma } of videos) {
      try {
        console.log(`🎥 Obteniendo transcripción: ${url}`);
        const resultado = await MCPHelpers.getYouTubeTranscription(url, idioma);
        console.log(`  ✅ Idioma: ${resultado.language}`);
        console.log(`  ⏱️ Duración: ${resultado.duration}`);
        console.log(`  📝 Transcripción: ${resultado.transcription.substring(0, 100)}...`);
      } catch (error) {
        console.log(`  ❌ Error: ${error.message}`);
      }
    }

    console.log('\n' + '='.repeat(50) + '\n');
  }

  async ejecutarFlujoConMCP() {
    console.log('🚀 Paso 5: Ejecutando Flujo Completo con MCP\n');

    const datosProyecto = {
      nombre: "Demo MCP Integration",
      descripcion: "Proyecto de demostración para mostrar la integración con herramientas MCP",
      objetivos: [
        "Demostrar integración con Context7",
        "Mostrar uso de DeepWiki",
        "Integrar YouTube MCP",
        "Automatizar flujo de desarrollo"
      ],
      funcionalidades: [
        "Búsqueda de repositorios oficiales",
        "Generación de documentación",
        "Análisis de videos de YouTube",
        "Integración con herramientas MCP"
      ],
      tecnologias: {
        frontend: ["React", "TypeScript"],
        backend: ["Node.js", "Express"],
        database: ["PostgreSQL"],
        infrastructure: ["Docker", "AWS"],
        testing: ["Jest", "Cypress"]
      },
      arquitectura: "Arquitectura modular con integración MCP"
    };

    try {
      await this.orquestador.ejecutarFlujoCompleto(datosProyecto);
      console.log('\n✅ Flujo con MCP ejecutado exitosamente!');
    } catch (error) {
      console.error('❌ Error ejecutando flujo con MCP:', error);
    }
  }

  // Método para demostrar uso específico de herramientas MCP
  async demostrarUsoEspecifico() {
    console.log('🎯 Demostración de Uso Específico de MCP\n');

    // Ejemplo: Buscar documentación de React
    console.log('1. Buscando documentación de React con Context7...');
    try {
      const reactLib = await MCPHelpers.resolveLibrary('React');
      console.log(`   Library ID: ${reactLib.libraryId}`);
    } catch (error) {
      console.log(`   Error: ${error.message}`);
    }

    // Ejemplo: Preguntar sobre Next.js
    console.log('\n2. Preguntando sobre Next.js con DeepWiki...');
    try {
      const respuesta = await MCPHelpers.askDeepWikiQuestion(
        'vercel/next.js',
        '¿Cómo implementar SSR en Next.js?'
      );
      console.log(`   Respuesta: ${respuesta.answer}`);
    } catch (error) {
      console.log(`   Error: ${error.message}`);
    }

    // Ejemplo: Obtener transcripción de video
    console.log('\n3. Obteniendo transcripción de video con YouTube MCP...');
    try {
      const transcripcion = await MCPHelpers.getYouTubeTranscription(
        'https://www.youtube.com/watch?v=example',
        'es'
      );
      console.log(`   Transcripción: ${transcripcion.transcription.substring(0, 80)}...`);
    } catch (error) {
      console.log(`   Error: ${error.message}`);
    }
  }
}

// Función principal para ejecutar la demostración
async function ejecutarDemo() {
  const demo = new DemoMCPIntegration();
  
  console.log('🎬 AGENTE ORQUESTADOR - DEMOSTRACIÓN MCP');
  console.log('='.repeat(50));
  
  await demo.ejecutarDemoCompleto();
}

// Función para demostración específica
async function ejecutarDemoEspecifico() {
  const demo = new DemoMCPIntegration();
  
  console.log('🎯 DEMOSTRACIÓN ESPECÍFICA DE MCP');
  console.log('='.repeat(40));
  
  await demo.demostrarUsoEspecifico();
}

// Exportar funciones
module.exports = {
  DemoMCPIntegration,
  ejecutarDemo,
  ejecutarDemoEspecifico
};

// Si se ejecuta directamente
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.includes('--especifico')) {
    ejecutarDemoEspecifico();
  } else {
    ejecutarDemo();
  }
} 