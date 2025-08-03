const fs = require('fs').promises;
const path = require('path');
const readline = require('readline');
const IAConversacional = require('./ia-conversacional');
require('dotenv').config();

class AgenteEvaluador {
  constructor() {
    this.ia = new IAConversacional();
    this.modelo = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: false
    });
    this.archivosAnalizados = {};
  }

  mostrarBanner() {
    console.log('🔍 AGENTE EVALUADOR DE DOCUMENTACIÓN');
    console.log('=' .repeat(50));
    console.log('🎯 Analiza documentos generados por el orquestador');
    console.log('📋 Detecta deficiencias técnicas específicas');
    console.log('🚀 Proceso completamente independiente');
    console.log(`🤖 Modelo: ${this.modelo}`);
    console.log('=' .repeat(50));
  }

  async ejecutar() {
    this.mostrarBanner();
    
    // Pedir directorio de los archivos
    const directorio = await this.preguntarUsuario('\n📁 Ingresa la ruta del directorio con los documentos generados: ');
    
    if (!directorio.trim()) {
      console.log('❌ Directorio requerido. Saliendo...');
      return;
    }

    // Verificar que existe el directorio
    try {
      await fs.access(directorio);
      console.log(`✅ Directorio encontrado: ${directorio}`);
    } catch (error) {
      console.log(`❌ Directorio no encontrado: ${directorio}`);
      return;
    }

    // Leer y analizar archivos
    await this.analizarDirectorio(directorio);
    
    this.cerrar();
  }

  async analizarDirectorio(directorio) {
    console.log('\n📚 LEYENDO DOCUMENTOS...');
    console.log('-'.repeat(30));

    try {
      // Leer archivos del directorio
      const archivos = await fs.readdir(directorio);
      const archivosRelevantes = archivos.filter(archivo => 
        archivo.endsWith('.md') && 
        (archivo.includes('dynamic') || archivo.includes('requirements') || archivo.includes('architecture') || archivo.includes('PRD') || archivo.includes('tasks') || archivo.includes('resources'))
      );

      if (archivosRelevantes.length === 0) {
        console.log('❌ No se encontraron archivos de documentación relevantes (.md)');
        return;
      }

      console.log(`📄 Archivos encontrados: ${archivosRelevantes.length}`);

      // Leer contenido de cada archivo
      for (const archivo of archivosRelevantes) {
        const rutaCompleta = path.join(directorio, archivo);
        try {
          const contenido = await fs.readFile(rutaCompleta, 'utf8');
          this.archivosAnalizados[archivo] = contenido;
          console.log(`  ✅ ${archivo} (${(contenido.length / 1024).toFixed(1)}KB)`);
        } catch (error) {
          console.log(`  ❌ Error leyendo ${archivo}: ${error.message}`);
        }
      }

      // Realizar análisis de deficiencias
      await this.evaluarDeficiencias(directorio);

    } catch (error) {
      console.log(`❌ Error procesando directorio: ${error.message}`);
    }
  }

  async evaluarDeficiencias(directorio) {
    console.log('\n🔍 ANALIZANDO DEFICIENCIAS TÉCNICAS (MEJORADO)...');
    console.log('-'.repeat(50));

    const prompt = this.construirPromptEvaluacion();
    
    try {
      console.log('🤖 Consultando IA para análisis profundo de deficiencias...');
      // Usar generateText directamente SIN herramientas MCP para análisis local
      const { openai } = require('@ai-sdk/openai');
      const { generateText } = require('ai');
      
      const result = await generateText({
        model: openai(this.modelo),
        messages: [
          {
            role: 'system',
            content: 'Eres un evaluador técnico especializado en detectar deficiencias en documentación de proyectos de software. Analiza únicamente el contenido proporcionado y genera una lista detallada de deficiencias con ejemplos específicos. NO uses herramientas externas.'
          },
          {
            role: 'user',
            content: prompt
          }
        ]
      });
      
      const deficiencias = result.text;

      console.log('\n📋 DEFICIENCIAS DETECTADAS (CON EJEMPLOS):');
      console.log('=' .repeat(60));
      console.log(deficiencias);
      console.log('=' .repeat(60));

      // Contar deficiencias por tipo
      const totalDeficiencias = (deficiencias.match(/- \[/g) || []).length;
      const criticas = (deficiencias.match(/- \[CRÍTICA\]/g) || []).length;
      const secundarias = (deficiencias.match(/- \[SECUNDARIA\]/g) || []).length;
      
      console.log(`\n📊 RESUMEN: ${totalDeficiencias} total (${criticas} críticas, ${secundarias} secundarias)`);

      // Guardar reporte de deficiencias en el mismo directorio
      await this.guardarReporteDeficiencias(deficiencias, directorio);

    } catch (error) {
      console.log('❌ Error en análisis:', error.message);
    }
  }

  construirPromptEvaluacion() {
    const listaArchivos = Object.keys(this.archivosAnalizados).join(', ');
    const contenidoCompleto = Object.entries(this.archivosAnalizados)
      .map(([archivo, contenido]) => `\n## ARCHIVO: ${archivo}\n${contenido}`)
      .join('\n\n');

    return `**ANALIZADOR INTELIGENTE DE DEFICIENCIAS TÉCNICAS**

**Contexto**: Tienes acceso a ${Object.keys(this.archivosAnalizados).length} archivos de documentación técnica de un proyecto de software: ${listaArchivos}. Tu trabajo es identificar qué falta o está incompleto para que un equipo de desarrollo pueda trabajar efectivamente.

**Tu misión**: Analiza profundamente estos documentos y detecta todas las deficiencias técnicas importantes. Usa tu conocimiento de desarrollo de software para identificar huecos que podrían causar problemas reales en la implementación.

**Enfoque inteligente**:
- Piensa como un arquitecto de software senior revisando documentación antes de empezar un proyecto
- Identifica qué información crítica falta para que los desarrolladores puedan trabajar sin obstáculos
- Considera todos los aspectos: arquitectura, APIs, base de datos, seguridad, testing, despliegue, monitoreo
- Para cada deficiencia que encuentres, clasifícala como [CRÍTICA] si bloquea el desarrollo o [SECUNDARIA] si es una mejora
- Proporciona ejemplos específicos basados en el contenido que estás analizando, no ejemplos genéricos

**Aspectos clave a revisar**:
- ¿Están todos los endpoints necesarios documentados con sus operaciones CRUD completas?
- ¿Los esquemas de base de datos incluyen todas las tablas y relaciones necesarias?
- ¿Se especifica cómo manejar errores y casos excepcionales?
- ¿Los flujos de autenticación cubren todos los tipos de usuarios del sistema?
- ¿La integración con servicios externos (IA, pagos, etc.) está bien definida?
- ¿Los diagramas y documentación visual son claros y comprensibles?
- ¿Se especifican herramientas y procesos para testing, monitoreo y mantenimiento?

**Formato de respuesta**:
- [CRÍTICA/SECUNDARIA] Descripción específica de lo que falta: ejemplo concreto basado en el proyecto

**DOCUMENTOS A ANALIZAR:**
${contenidoCompleto}

**Análisis profesional de deficiencias:**`;
  }

  async guardarReporteDeficiencias(deficiencias, directorio) {
    try {
      const timestamp = new Date().toISOString().split('T')[0];
      const hora = new Date().toTimeString().split(' ')[0].replace(/:/g, '-');
      const nombreReporte = `reporte-deficiencias-${timestamp}-${hora}.md`;
      const rutaCompleta = path.join(directorio, nombreReporte);
      
      const contenidoReporte = `# 🔍 Reporte de Deficiencias Técnicas (MEJORADO)

**Fecha**: ${new Date().toLocaleString()}
**Archivos analizados**: ${Object.keys(this.archivosAnalizados).length}
**Directorio**: ${directorio}

## 📋 Deficiencias Detectadas

${deficiencias}

## 📊 Resumen del Análisis

- **Total de deficiencias**: ${(deficiencias.match(/- \[/g) || []).length}
- **Críticas**: ${(deficiencias.match(/- \[CRÍTICA\]/g) || []).length}
- **Secundarias**: ${(deficiencias.match(/- \[SECUNDARIA\]/g) || []).length}

## 📁 Archivos Analizados

${Object.keys(this.archivosAnalizados).map(archivo => `- ${archivo} (${(this.archivosAnalizados[archivo].length / 1024).toFixed(1)}KB)`).join('\n')}

---
*Generado por Agente Evaluador IA Mejorado*
*Basado en análisis técnico profundo con ejemplos específicos*
`;

      await fs.writeFile(rutaCompleta, contenidoReporte);
      console.log(`\n📄 Reporte guardado en: ${rutaCompleta}`);
    } catch (error) {
      console.log('❌ Error guardando reporte:', error.message);
    }
  }

  async preguntarUsuario(pregunta) {
    return new Promise((resolve) => {
      this.rl.question(pregunta, resolve);
    });
  }

  cerrar() {
    this.rl.close();
    if (this.ia && this.ia.cerrarConexiones) {
      this.ia.cerrarConexiones();
    }
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  const evaluador = new AgenteEvaluador();
  
  evaluador.ejecutar().catch(error => {
    console.error('❌ Error fatal:', error);
    process.exit(1);
  });
}

module.exports = AgenteEvaluador;