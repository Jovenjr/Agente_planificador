const fs = require('fs').promises;
const path = require('path');
const IAConversacional = require('./ia-conversacional');

class OrquestadorFrontend {
  constructor() {
    this.ia = new IAConversacional();
    this.datosProyecto = {};
    this.componentesDetallados = {};
    this.patronesUX = {};
    this.estadoActual = 'inicio';
    this.faseActual = 0;
    
    this.estructuraFrontend = {
      fases: [
        {
          nombre: 'vision_producto_frontend',
          objetivo: 'Definir la visión del producto frontend y los objetivos de experiencia de usuario',
          informacion_necesaria: [
            'tipo_aplicacion_frontend',
            'publico_objetivo',
            'objetivos_ux_principales',
            'problemas_ux_a_resolver',
            'metricas_exito_ux'
          ],
          componentes_ux: [
            'navegacion_principal',
            'sistema_diseno',
            'paleta_colores',
            'tipografia'
          ]
        },
        {
          nombre: 'arquitectura_frontend',
          objetivo: 'Definir la arquitectura técnica del frontend y stack tecnológico',
          informacion_necesaria: [
            'framework_principal',
            'librerias_ui',
            'estado_global',
            'routing',
            'build_tools',
            'testing_frontend'
          ],
          componentes_ux: [
            'estructura_componentes',
            'patrones_estado',
            'optimizacion_rendimiento',
            'accesibilidad'
          ]
        },
        {
          nombre: 'componentes_detallados',
          objetivo: 'Diseñar cada componente con lujo de detalle y patrones UX modernos',
          informacion_necesaria: [
            'componentes_principales',
            'interacciones_complejas',
            'estados_componentes',
            'responsive_design',
            'animaciones_transiciones'
          ],
          componentes_ux: [
            'micro_interacciones',
            'feedback_visual',
            'carga_progresiva',
            'gestos_touch'
          ]
        },
        {
          nombre: 'experiencia_usuario_avanzada',
          objetivo: 'Definir patrones UX avanzados y optimizaciones de experiencia',
          informacion_necesaria: [
            'flujos_usuario_criticos',
            'onboarding_experience',
            'error_handling_ux',
            'performance_ux',
            'accesibilidad_avanzada'
          ],
          componentes_ux: [
            'skeleton_screens',
            'lazy_loading',
            'offline_experience',
            'progressive_enhancement'
          ]
        }
      ]
    };
  }

  async iniciar() {
    console.log('\n🎨 ORQUESTADOR FRONTEND - EXPERTO EN UX MODERNA');
    console.log('='.repeat(50));
    console.log('🚀 Especializado en experiencias de usuario modernas y detalladas');
    console.log('📱 Enfoque en componentes con lujo de detalle');
    console.log('✨ Patrones UX avanzados y micro-interacciones');
    console.log('='.repeat(50));
    
    await this.ejecutarFaseActual();
  }

  async ejecutarFaseActual() {
    if (this.faseActual >= this.estructuraFrontend.fases.length) {
      await this.finalizarRecopilacion();
      return;
    }

    const fase = this.estructuraFrontend.fases[this.faseActual];
    console.log(`\n📋 FASE ${this.faseActual + 1}: ${fase.nombre.toUpperCase()}`);
    console.log(`🎯 Objetivo: ${fase.objetivo}`);
    console.log('-'.repeat(50));

    await this.generarPreguntaFrontend(fase);
  }

  async generarPreguntaFrontend(fase) {
    const contextoIA = {
      rol: 'orquestador_frontend_ux',
      fase: fase,
      objetivo: 'generar_pregunta_frontend_detallada'
    };

    const promptPregunta = `
ERES UN EXPERTO EN FRONTEND Y UX MODERNA.

FASE: ${fase.nombre}
OBJETIVO: ${fase.objetivo}

INFORMACIÓN NECESARIA: ${fase.informacion_necesaria.join(', ')}
COMPONENTES UX A DEFINIR: ${fase.componentes_ux.join(', ')}

GENERA UNA PREGUNTA DETALLADA que:
1. Sea específica para frontend y UX moderna
2. Solicite información técnica y de experiencia de usuario
3. Incluya ejemplos de patrones UX modernos
4. Pida detalles sobre componentes específicos
5. Considere accesibilidad y performance

La pregunta debe ser conversacional y guiar al usuario hacia respuestas detalladas sobre:
- Tecnologías frontend modernas
- Patrones de diseño UX
- Componentes específicos con sus interacciones
- Consideraciones de accesibilidad y performance

FORMATO: Una pregunta clara y detallada que invite a respuestas completas.`;

    try {
      const pregunta = await this.ia.conversar(promptPregunta, contextoIA);
      console.log(`\n🤖 ${pregunta}\n`);
      
      await this.procesarEntradaFrontend(fase);
    } catch (error) {
      console.log(`❌ Error generando pregunta: ${error.message}`);
      await this.preguntarUsuario('\nPresiona Enter para continuar...');
      await this.ejecutarFaseActual();
    }
  }

  async procesarEntradaFrontend(fase) {
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    rl.question('💬 Tu respuesta: ', async (entrada) => {
      rl.close();
      
      if (entrada.toLowerCase() === 'salir') {
        await this.cerrar();
        return;
      }

      if (this.esPreguntaODuda(entrada)) {
        await this.manejarPregunta(entrada);
        await this.procesarEntradaFrontend(fase);
        return;
      }

      await this.procesarRespuestaFaseFrontend(entrada, fase);
    });
  }

  esPreguntaODuda(entrada) {
    const preguntas = ['?', '¿', 'ayuda', 'help', 'explicar', 'ejemplo', 'qué', 'que', 'como', 'cómo'];
    return preguntas.some(p => entrada.toLowerCase().includes(p));
  }

  async manejarPregunta(pregunta) {
    console.log('\n🤖 Respondiendo tu pregunta...');
    
    const contextoIA = {
      rol: 'experto_frontend_ux',
      objetivo: 'responder_pregunta_frontend'
    };

    const promptRespuesta = `
ERES UN EXPERTO EN FRONTEND Y UX MODERNA.

PREGUNTA DEL USUARIO: "${pregunta}"

Proporciona una respuesta detallada que incluya:
1. Explicación técnica clara
2. Ejemplos de patrones UX modernos
3. Mejores prácticas de frontend
4. Consideraciones de accesibilidad y performance
5. Ejemplos de código cuando sea relevante

Responde de manera educativa y práctica.`;

    try {
      const respuesta = await this.ia.conversar(promptRespuesta, contextoIA);
      console.log(`\n💡 ${respuesta}\n`);
    } catch (error) {
      console.log(`❌ Error respondiendo pregunta: ${error.message}`);
    }
  }

  async procesarRespuestaFaseFrontend(respuesta, fase) {
    console.log('\n🔍 Analizando respuesta...');
    
    const esCompleta = await this.analizarCompletudeRespuestaFrontend(respuesta, fase);
    
    if (esCompleta) {
      this.datosProyecto[fase.nombre] = respuesta;
      await this.extraerComponentesUX(respuesta, fase);
      this.faseActual++;
      console.log(`✅ Fase "${fase.nombre}" completada`);
      await this.ejecutarFaseActual();
    } else {
      await this.pedirInformacionAdicionalFrontend(respuesta, fase);
    }
  }

  async analizarCompletudeRespuestaFrontend(respuesta, fase) {
    const contextoIA = {
      rol: 'analizador_frontend',
      fase: fase,
      objetivo: 'evaluar_completude_respuesta_frontend'
    };

    const promptAnalisis = `
FASE: ${fase.nombre}
OBJETIVO: ${fase.objetivo}
INFORMACIÓN NECESARIA: ${fase.informacion_necesaria.join(', ')}
COMPONENTES UX: ${fase.componentes_ux.join(', ')}

RESPUESTA DEL USUARIO: "${respuesta}"

EVALÚA si la respuesta es COMPLETA para esta fase de frontend:

CRITERIOS:
1. ¿Cubre todos los aspectos de información necesaria?
2. ¿Incluye detalles técnicos de frontend?
3. ¿Menciona patrones UX modernos?
4. ¿Considera componentes específicos?
5. ¿Incluye consideraciones de accesibilidad/performance?

RESPONDE SOLO: "COMPLETA" o "INCOMPLETA"`;

    try {
      const analisis = await this.ia.conversar(promptAnalisis, contextoIA);
      return analisis.trim().toUpperCase() === 'COMPLETA';
    } catch (error) {
      console.log(`⚠️ Error analizando completude: ${error.message}`);
      return true; // Por defecto, continuar
    }
  }

  async extraerComponentesUX(respuesta, fase) {
    console.log('\n🎨 Extrayendo componentes UX...');
    
    const contextoIA = {
      rol: 'extractor_componentes_ux',
      fase: fase,
      objetivo: 'extraer_componentes_ux_detallados'
    };

    const promptExtraccion = `
FASE: ${fase.nombre}
COMPONENTES UX REQUERIDOS: ${fase.componentes_ux.join(', ')}

RESPUESTA DEL USUARIO: "${respuesta}"

EXTRÁE LOS COMPONENTES UX DETALLADOS mencionados en la respuesta.

Para cada componente, proporciona:
1. Nombre del componente
2. Propósito y funcionalidad
3. Estados posibles (loading, error, success, etc.)
4. Interacciones y micro-animaciones
5. Consideraciones de accesibilidad
6. Responsive behavior
7. Performance considerations

FORMATO JSON:
{
  "componentes": [
    {
      "nombre": "string",
      "proposito": "string",
      "estados": ["array"],
      "interacciones": ["array"],
      "accesibilidad": "string",
      "responsive": "string",
      "performance": "string"
    }
  ]
}

RESPONDE SOLO CON EL JSON:`;

    try {
      const extraccion = await this.ia.conversar(promptExtraccion, contextoIA);
      this.componentesDetallados[fase.nombre] = extraccion;
      console.log(`✅ Componentes UX extraídos para ${fase.nombre}`);
    } catch (error) {
      console.log(`⚠️ Error extrayendo componentes UX: ${error.message}`);
    }
  }

  async pedirInformacionAdicionalFrontend(respuestaAnterior, fase) {
    console.log('\n🤖 Necesito más detalles específicos de frontend...');
    
    const contextoIA = {
      rol: 'orquestador_frontend_profundizacion',
      fase: fase,
      respuesta_anterior: respuestaAnterior,
      objetivo: 'obtener_informacion_frontend_mas_especifica'
    };

    const promptProfundizacion = `
FASE: ${fase.nombre}
OBJETIVO: ${fase.objetivo}
INFORMACIÓN NECESARIA: ${fase.informacion_necesaria.join(', ')}

RESPUESTA ANTERIOR: "${respuestaAnterior}"

La respuesta anterior necesita más detalles específicos de frontend y UX.

GENERA UNA PREGUNTA DE SEGUIMIENTO que solicite:
1. Detalles técnicos específicos de frontend
2. Patrones UX modernos específicos
3. Componentes con sus interacciones detalladas
4. Consideraciones de accesibilidad y performance
5. Ejemplos de implementación

La pregunta debe ser específica y guiar hacia respuestas más detalladas.`;

    try {
      const preguntaSeguimiento = await this.ia.conversar(promptProfundizacion, contextoIA);
      console.log(`\n🤖 ${preguntaSeguimiento}\n`);
      await this.procesarEntradaFrontend(fase);
    } catch (error) {
      console.log(`❌ Error generando pregunta de seguimiento: ${error.message}`);
      await this.procesarEntradaFrontend(fase);
    }
  }

  async finalizarRecopilacion() {
    console.log('\n🎉 ¡Recopilación completada!');
    console.log('📋 Generando documentación frontend detallada...');
    
    await this.mostrarResumenFrontend();
    await this.generarDocumentacionFrontend();
  }

  async mostrarResumenFrontend() {
    console.log('\n📊 RESUMEN DEL PROYECTO FRONTEND');
    console.log('='.repeat(50));
    
    for (const [fase, datos] of Object.entries(this.datosProyecto)) {
      console.log(`\n📋 ${fase.replace(/_/g, ' ').toUpperCase()}`);
      console.log(`📝 ${datos.substring(0, 100)}...`);
      
      if (this.componentesDetallados[fase]) {
        console.log(`🎨 Componentes UX extraídos`);
      }
    }
    
    console.log('\n' + '='.repeat(50));
  }

  async generarDocumentacionFrontend() {
    const nombreProyecto = await this.extraerNombreProyecto();
    const rutaProyecto = path.join('proyectos-generados', this.limpiarNombre(nombreProyecto) + '-frontend');
    
    try {
      await fs.mkdir(rutaProyecto, { recursive: true });
      
      console.log(`\n📁 Generando documentación en: ${rutaProyecto}`);
      
      await this.generarPRDFrontend(rutaProyecto);
      await this.generarArquitecturaFrontend(rutaProyecto);
      await this.generarComponentesUX(rutaProyecto);
      await this.generarPatronesUX(rutaProyecto);
      await this.generarGuiaImplementacion(rutaProyecto);
      
      console.log('\n✅ DOCUMENTACIÓN FRONTEND GENERADA:');
      console.log('  • PRD-frontend.md - Product Requirements Document Frontend');
      console.log('  • architecture-frontend.md - Arquitectura técnica frontend');
      console.log('  • components-ux.md - Componentes UX detallados');
      console.log('  • patterns-ux.md - Patrones UX modernos');
      console.log('  • implementation-guide.md - Guía de implementación');
      
    } catch (error) {
      console.log(`❌ Error generando documentación: ${error.message}`);
    }
  }

  async extraerNombreProyecto() {
    const contextoIA = {
      rol: 'extractor_nombre',
      objetivo: 'extraer_nombre_proyecto_frontend'
    };

    const promptNombre = `
DATOS DEL PROYECTO: ${JSON.stringify(this.datosProyecto)}

EXTRÁE EL NOMBRE DEL PROYECTO FRONTEND de los datos recopilados.

Si no hay un nombre claro, sugiere uno basado en el tipo de aplicación frontend.

RESPONDE SOLO CON EL NOMBRE:`;

    try {
      const nombre = await this.ia.conversar(promptNombre, contextoIA);
      return nombre.trim();
    } catch (error) {
      return 'proyecto-frontend';
    }
  }

  async generarPRDFrontend(ruta) {
    const contextoIA = {
      rol: 'generador_prd_frontend',
      datos: this.datosProyecto,
      objetivo: 'generar_prd_frontend_completo'
    };

    const promptPRD = `
DATOS DEL PROYECTO FRONTEND: ${JSON.stringify(this.datosProyecto)}

GENERA UN PRD (Product Requirements Document) COMPLETO para el frontend que incluya:

1. **Visión del Producto Frontend**
   - Objetivos de UX
   - Público objetivo
   - Problemas a resolver

2. **Requisitos Funcionales Frontend**
   - Componentes principales
   - Interacciones de usuario
   - Flujos de navegación

3. **Requisitos No Funcionales Frontend**
   - Performance (Core Web Vitals)
   - Accesibilidad (WCAG 2.1)
   - Responsive design
   - Cross-browser compatibility

4. **Métricas de Éxito UX**
   - KPIs de experiencia de usuario
   - Métricas de engagement
   - Indicadores de performance

5. **Consideraciones Técnicas Frontend**
   - Stack tecnológico
   - Patrones de arquitectura
   - Optimizaciones

FORMATO: Markdown completo y estructurado.`;

    try {
      const prd = await this.ia.conversar(promptPRD, contextoIA);
      await fs.writeFile(path.join(ruta, 'PRD-frontend.md'), prd);
      console.log('  ✅ PRD-frontend.md');
    } catch (error) {
      console.log(`❌ Error generando PRD frontend: ${error.message}`);
    }
  }

  async generarArquitecturaFrontend(ruta) {
    const contextoIA = {
      rol: 'generador_arquitectura_frontend',
      datos: this.datosProyecto,
      objetivo: 'generar_arquitectura_frontend_detallada'
    };

    const promptArquitectura = `
DATOS DEL PROYECTO FRONTEND: ${JSON.stringify(this.datosProyecto)}

GENERA UNA ARQUITECTURA FRONTEND DETALLADA que incluya:

1. **Stack Tecnológico**
   - Framework principal
   - Librerías de UI/UX
   - Gestión de estado
   - Routing
   - Build tools

2. **Arquitectura de Componentes**
   - Estructura de carpetas
   - Patrones de componentes
   - Reutilización de código
   - Testing strategy

3. **Optimizaciones de Performance**
   - Code splitting
   - Lazy loading
   - Caching strategies
   - Bundle optimization

4. **Consideraciones de UX**
   - Loading states
   - Error boundaries
   - Progressive enhancement
   - Offline experience

5. **Accesibilidad y SEO**
   - WCAG compliance
   - Semantic HTML
   - SEO optimization
   - Screen reader support

FORMATO: Markdown con diagramas y ejemplos de código.`;

    try {
      const arquitectura = await this.ia.conversar(promptArquitectura, contextoIA);
      await fs.writeFile(path.join(ruta, 'architecture-frontend.md'), arquitectura);
      console.log('  ✅ architecture-frontend.md');
    } catch (error) {
      console.log(`❌ Error generando arquitectura frontend: ${error.message}`);
    }
  }

  async generarComponentesUX(ruta) {
    const contextoIA = {
      rol: 'generador_componentes_ux',
      datos: this.datosProyecto,
      componentes: this.componentesDetallados,
      objetivo: 'generar_componentes_ux_detallados'
    };

    const promptComponentes = `
DATOS DEL PROYECTO: ${JSON.stringify(this.datosProyecto)}
COMPONENTES UX EXTRAÍDOS: ${JSON.stringify(this.componentesDetallados)}

GENERA UNA DOCUMENTACIÓN DETALLADA DE COMPONENTES UX que incluya:

1. **Componentes Principales**
   - Descripción detallada de cada componente
   - Props y estados
   - Interacciones y animaciones
   - Consideraciones de accesibilidad

2. **Patrones de Interacción**
   - Micro-interacciones
   - Feedback visual
   - Estados de carga
   - Manejo de errores

3. **Responsive Design**
   - Breakpoints
   - Adaptaciones móviles
   - Touch interactions
   - Gestos

4. **Performance y Optimización**
   - Lazy loading
   - Virtual scrolling
   - Image optimization
   - Animation performance

5. **Testing de Componentes**
   - Unit tests
   - Integration tests
   - Visual regression tests
   - Accessibility tests

FORMATO: Markdown con ejemplos de código y especificaciones detalladas.`;

    try {
      const componentes = await this.ia.conversar(promptComponentes, contextoIA);
      await fs.writeFile(path.join(ruta, 'components-ux.md'), componentes);
      console.log('  ✅ components-ux.md');
    } catch (error) {
      console.log(`❌ Error generando componentes UX: ${error.message}`);
    }
  }

  async generarPatronesUX(ruta) {
    const contextoIA = {
      rol: 'generador_patrones_ux',
      datos: this.datosProyecto,
      objetivo: 'generar_patrones_ux_modernos'
    };

    const promptPatrones = `
DATOS DEL PROYECTO FRONTEND: ${JSON.stringify(this.datosProyecto)}

GENERA UNA GUÍA DE PATRONES UX MODERNOS que incluya:

1. **Patrones de Navegación**
   - Navigation patterns
   - Breadcrumbs
   - Search patterns
   - Filtering patterns

2. **Patrones de Formularios**
   - Form validation
   - Progressive disclosure
   - Auto-save
   - Smart defaults

3. **Patrones de Feedback**
   - Loading states
   - Success/error messages
   - Progress indicators
   - Notifications

4. **Patrones de Contenido**
   - Content hierarchy
   - Card patterns
   - List patterns
   - Grid layouts

5. **Patrones de Interacción**
   - Hover effects
   - Click patterns
   - Drag and drop
   - Keyboard navigation

6. **Patrones de Accesibilidad**
   - Focus management
   - Screen reader support
   - Color contrast
   - Keyboard shortcuts

FORMATO: Markdown con ejemplos visuales y casos de uso.`;

    try {
      const patrones = await this.ia.conversar(promptPatrones, contextoIA);
      await fs.writeFile(path.join(ruta, 'patterns-ux.md'), patrones);
      console.log('  ✅ patterns-ux.md');
    } catch (error) {
      console.log(`❌ Error generando patrones UX: ${error.message}`);
    }
  }

  async generarGuiaImplementacion(ruta) {
    const contextoIA = {
      rol: 'generador_guia_implementacion',
      datos: this.datosProyecto,
      objetivo: 'generar_guia_implementacion_frontend'
    };

    const promptGuia = `
DATOS DEL PROYECTO FRONTEND: ${JSON.stringify(this.datosProyecto)}

GENERA UNA GUÍA DE IMPLEMENTACIÓN FRONTEND que incluya:

1. **Setup del Proyecto**
   - Instalación de dependencias
   - Configuración del entorno
   - Estructura inicial
   - Scripts de desarrollo

2. **Flujo de Desarrollo**
   - Git workflow
   - Code review process
   - Testing strategy
   - Deployment pipeline

3. **Mejores Prácticas**
   - Code organization
   - Naming conventions
   - Performance best practices
   - Security considerations

4. **Herramientas y Recursos**
   - Development tools
   - Design systems
   - Icon libraries
   - Animation libraries

5. **Métricas y Monitoreo**
   - Performance monitoring
   - Error tracking
   - User analytics
   - A/B testing

FORMATO: Markdown con comandos y ejemplos prácticos.`;

    try {
      const guia = await this.ia.conversar(promptGuia, contextoIA);
      await fs.writeFile(path.join(ruta, 'implementation-guide.md'), guia);
      console.log('  ✅ implementation-guide.md');
    } catch (error) {
      console.log(`❌ Error generando guía de implementación: ${error.message}`);
    }
  }

  limpiarNombre(nombre) {
    return nombre
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }

  async preguntarUsuario(pregunta) {
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    return new Promise((resolve) => {
      rl.question(pregunta, (respuesta) => {
        rl.close();
        resolve(respuesta);
      });
    });
  }

  cerrar() {
    console.log('\n👋 ¡Hasta luego!');
    process.exit(0);
  }
}

async function main() {
  const orquestador = new OrquestadorFrontend();
  
  try {
    await orquestador.iniciar();
  } catch (error) {
    console.log(`❌ Error en el orquestador: ${error.message}`);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = OrquestadorFrontend; 