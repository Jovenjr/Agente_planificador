const GeneradorRequisitos = require('./generador-requisitos');
const BuscadorRepositorios = require('./buscador-repositorios');
const GeneradorInstruccionesDeepWiki = require('./generador-instrucciones-deepwiki');
const fs = require('fs').promises;

class OrquestadorFlujo {
  constructor() {
    this.generadorRequisitos = new GeneradorRequisitos();
    this.buscadorRepositorios = new BuscadorRepositorios();
    this.generadorInstrucciones = new GeneradorInstruccionesDeepWiki();
  }

  async ejecutarFlujoCompleto(datosProyecto) {
    console.log('🚀 Iniciando flujo de desarrollo automatizado...\n');

    try {
      // Paso 1: Generar archivos de requisitos y diseño
      console.log('📋 Paso 1: Generando archivos de requisitos y diseño...');
      const archivoRequisitos = await this.generarRequisitosYDiseño(datosProyecto);
      
      // Paso 2: Buscar repositorios oficiales
      console.log('🔍 Paso 2: Buscando repositorios oficiales...');
      const repositorios = await this.buscarRepositorios(datosProyecto.tecnologias);
      
      // Paso 3: Generar reporte de repositorios
      console.log('📊 Paso 3: Generando reporte de repositorios...');
      const reporteRepositorios = await this.buscadorRepositorios.generarReporteRepositorios();
      
      // Paso 4: Generar instrucciones para DeepWiki
      console.log('📝 Paso 4: Generando instrucciones para DeepWiki...');
      const instruccionesDeepWiki = await this.generarInstruccionesDeepWiki(
        datosProyecto.nombre,
        repositorios
      );

      // Paso 5: Crear resumen final
      console.log('📋 Paso 5: Creando resumen final...');
      await this.crearResumenFinal(datosProyecto, {
        archivoRequisitos,
        reporteRepositorios,
        instruccionesDeepWiki
      });

      console.log('\n✅ Flujo completado exitosamente!');
      console.log('\n📁 Archivos generados:');
      console.log(`   - ${archivoRequisitos.archivoRequisitos}`);
      console.log(`   - ${archivoRequisitos.archivoDiseno}`);
      console.log(`   - ${reporteRepositorios}`);
      console.log(`   - ${instruccionesDeepWiki}`);
      console.log('   - resumen-flujo.md');

    } catch (error) {
      console.error('❌ Error en el flujo:', error);
      throw error;
    }
  }

  async generarRequisitosYDiseño(datosProyecto) {
    const tecnologias = {
      frontend: datosProyecto.tecnologias.frontend || 'Por definir',
      backend: datosProyecto.tecnologias.backend || 'Por definir',
      database: datosProyecto.tecnologias.database || 'Por definir',
      infrastructure: datosProyecto.tecnologias.infrastructure || 'Por definir'
    };

    const archivoRequisitos = await this.generadorRequisitos.generarRequisitos(
      datosProyecto.nombre,
      datosProyecto.descripcion,
      datosProyecto.objetivos.join('\n'),
      datosProyecto.funcionalidades.join('\n'),
      tecnologias
    );

    const archivoDiseno = await this.generadorRequisitos.generarDiseno(
      datosProyecto.nombre,
      datosProyecto.arquitectura || 'Arquitectura por definir',
      tecnologias
    );

    return { archivoRequisitos, archivoDiseno };
  }

  async buscarRepositorios(tecnologias) {
    const repositorios = [];
    
    // Buscar por categorías
    for (const [categoria, tecnologiasList] of Object.entries(tecnologias)) {
      if (Array.isArray(tecnologiasList)) {
        for (const tecnologia of tecnologiasList) {
          const resultado = await this.buscadorRepositorios.buscarRepositoriosTecnologia(tecnologia);
          if (resultado) {
            repositorios.push(resultado);
          }
        }
      }
    }

    return repositorios;
  }

  async generarInstruccionesDeepWiki(nombreProyecto, repositorios) {
    const ejemplosPreguntas = this.generadorInstrucciones.generarEjemplosPreguntas();
    
    return await this.generadorInstrucciones.generarInstrucciones(
      nombreProyecto,
      repositorios,
      ejemplosPreguntas
    );
  }

  async crearResumenFinal(datosProyecto, archivosGenerados) {
    const fecha = new Date().toISOString().split('T')[0];
    
    const contenido = `# Resumen del Flujo de Desarrollo - ${datosProyecto.nombre}

**Fecha:** ${fecha}
**Estado:** Completado

## Proyecto
- **Nombre:** ${datosProyecto.nombre}
- **Descripción:** ${datosProyecto.descripcion}

## Archivos Generados

### 1. Requisitos y Diseño
- **Archivo de Requisitos:** ${archivosGenerados.archivoRequisitos.archivoRequisitos}
- **Archivo de Diseño:** ${archivosGenerados.archivoRequisitos.archivoDiseno}

### 2. Repositorios Oficiales
- **Reporte de Repositorios:** ${archivosGenerados.reporteRepositorios}

### 3. Instrucciones para DeepWiki
- **Instrucciones:** ${archivosGenerados.instruccionesDeepWiki}

## Próximos Pasos

1. **Revisar requisitos** y ajustar según necesidades
2. **Consultar repositorios** para implementación específica
3. **Usar DeepWiki** con las instrucciones generadas
4. **Implementar código** siguiendo las mejores prácticas
5. **Testing** y documentación

## Tecnologías Identificadas

${Object.entries(datosProyecto.tecnologias).map(([categoria, tecnologias]) => 
  `### ${categoria}\n${Array.isArray(tecnologias) ? tecnologias.map(t => `- ${t}`).join('\n') : tecnologias}`
).join('\n\n')}

---
**Generado automáticamente por el Orquestador de Flujo de Desarrollo**
`;

    await fs.writeFile('resumen-flujo.md', contenido);
  }
}

module.exports = OrquestadorFlujo; 