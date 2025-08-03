const readline = require('readline');
const fs = require('fs').promises;
const path = require('path');
const IAConversacional = require('./ia-conversacional');
const { MCPHelpers } = require('../config/mcp-config');
const { PackageVersionsServer } = require('../mcp/package-versions-server');

class OrquestadorDinamicoReal {
  constructor() {
    this.ia = new IAConversacional();
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: false
    });
    
    // Inicializar servidor de versiones
    this.packageVersions = new PackageVersionsServer();
    
    // ESTRUCTURA DINÁMICA MEJORADA - 4 FASES COMPLETAS
    this.estructuraObjetivo = {
      fases: [
        {
          nombre: 'definicion_proyecto',
          objetivo: 'Definir claramente qué es el proyecto y qué problema resuelve',
          informacion_necesaria: ['nombre', 'problema_especifico', 'solucion_propuesta', 'valor_agregado', 'kpis_medibles'],
          decisiones_tecnicas: ['stack_tecnologico_principal', 'lenguaje_programacion', 'framework_backend']
        },
        {
          nombre: 'arquitectura_tecnica',
          objetivo: 'Determinar la arquitectura y stack tecnológico óptimo con versiones verificadas',
          informacion_necesaria: ['tipo_aplicacion', 'stack_tecnologico', 'arquitectura', 'justificaciones_tecnicas', 'dependencias_principales'],
          decisiones_tecnicas: ['base_datos_final', 'servicios_especificos', 'protocolos_comunicacion', 'versiones_dependencias']
        },
        {
          nombre: 'funcionalidades_usuarios',
          objetivo: 'Definir funcionalidades específicas y usuarios objetivo con flujos detallados',
          informacion_necesaria: ['funcionalidades_detalladas', 'casos_uso', 'perfiles_usuario', 'flujos_principales', 'restricciones_acceso'],
          decisiones_tecnicas: ['esquema_datos', 'estrategia_multi_tenancy', 'flujos_autenticacion']
        },
        {
          nombre: 'requisitos_tecnicos',
          objetivo: 'Establecer requisitos no funcionales con métricas específicas y estrategias de implementación',
          informacion_necesaria: ['rendimiento', 'escalabilidad', 'seguridad', 'disponibilidad', 'compliance_regulatorio'],
          decisiones_tecnicas: ['metricas_rendimiento_finales', 'estrategia_escalabilidad', 'medidas_seguridad_especificas', 'plan_monitoreo']
        }
      ]
    };
    
    this.datosProyecto = {};
    this.decisionesTecnicas = {};
    this.faseActual = 0;
    this.conversacionActiva = true;
    this.contextoPrevio = '';
  }

  async iniciar() {
    console.log('🚀 ORQUESTADOR DINÁMICO CON IA');
    console.log('='.repeat(50));
    console.log('🤖 La IA generará preguntas inteligentes basadas en tu contexto');
    console.log('💬 Conversación completamente dinámica y adaptativa');
    console.log('📁 Documentación técnica profesional al final');
    console.log(`🎯 Modelo: ${this.ia.model}`);
    console.log('='.repeat(50));

    await this.inicializarMCP();
    await this.ejecutarFaseActual();
    
    while (this.conversacionActiva) {
      const entrada = await this.preguntarUsuario('\n👤 ');
      await this.procesarEntrada(entrada);
    }
  }

  async inicializarMCP() {
    try {
      console.log('\n🔧 Inicializando Context7...');
      await MCPHelpers.initialize();
      console.log('✅ Context7 listo');
    } catch (error) {
      console.log('⚠️ Context7 no disponible');
    }
  }

  async ejecutarFaseActual() {
    if (this.faseActual >= this.estructuraObjetivo.fases.length) {
      await this.finalizarRecopilacion();
      return;
    }

    const fase = this.estructuraObjetivo.fases[this.faseActual];
    console.log(`\n📋 FASE ${this.faseActual + 1}/${this.estructuraObjetivo.fases.length}: ${fase.nombre.toUpperCase()}`);
    console.log('='.repeat(50));
    console.log(`🎯 Objetivo: ${fase.objetivo}`);
    
    // LA IA GENERA LA PREGUNTA DINÁMICAMENTE
    await this.generarPreguntaDinamica(fase);
  }

  async generarPreguntaDinamica(fase) {
    console.log('\n🤖 Generando pregunta inteligente...');
    
    // Contexto para la IA
    const contextoIA = {
      rol: 'orquestador_dinamico_experto',
      tarea: 'generar_pregunta_tecnica_especifica',
      fase_actual: fase,
      datos_previos: this.datosProyecto,
      contexto_previo: this.contextoPrevio,
      objetivo: 'obtener_informacion_tecnica_especifica_y_actionable'
    };

    const promptGeneracionPregunta = `
CONTEXTO: Soy un arquitecto de software senior que necesita información TÉCNICA ESPECÍFICA y ACTIONABLE para generar documentación que un equipo de desarrollo pueda usar inmediatamente.

FASE ACTUAL: ${fase.nombre}
OBJETIVO: ${fase.objetivo}
INFORMACIÓN NECESARIA: ${fase.informacion_necesaria.join(', ')}

DATOS RECOPILADOS HASTA AHORA:
${JSON.stringify(this.datosProyecto, null, 2)}

CONTEXTO PREVIO:
${this.contextoPrevio}

INSTRUCCIONES CRÍTICAS:
1. Genera UNA pregunta que obtenga información TÉCNICA ESPECÍFICA y ACTIONABLE
2. La pregunta debe pedir DETALLES CONCRETOS que un equipo pueda implementar
3. Incluye EJEMPLOS ESPECÍFICOS de lo que necesitas (esquemas, flujos, métricas, APIs)
4. Pide NÚMEROS, MÉTRICAS, DIAGRAMAS, CASOS DE USO DETALLADOS
5. No hagas preguntas genéricas como "cuéntame sobre X"
6. Construye sobre el contexto previo para profundizar

EJEMPLOS DE BUENAS PREGUNTAS:
- "Define el flujo técnico paso a paso: Usuario selecciona preferencias → ¿qué API endpoints se llaman? → ¿cómo se procesa en el backend? → ¿qué respuesta JSON se devuelve? Incluye esquemas de datos específicos."
- "Especifica requisitos no funcionales con métricas: ¿Cuántos usuarios concurrentes? ¿Tiempo de respuesta en segundos? ¿Disponibilidad %? ¿Qué medidas de seguridad específicas?"

FORMATO: Solo la pregunta técnica específica, nada más.

PREGUNTA TÉCNICA:`;

    try {
      const preguntaGenerada = await this.ia.conversar(promptGeneracionPregunta, contextoIA);
      console.log(`\n🤖 ${preguntaGenerada}`);
      
      // Esperar respuesta del usuario
      this.esperandoRespuesta = true;
      
    } catch (error) {
      console.log('❌ Error generando pregunta, usando fallback...');
      console.log(`🤖 Cuéntame sobre ${fase.objetivo.toLowerCase()}`);
      this.esperandoRespuesta = true;
    }
  }

  async procesarEntrada(entrada) {
    const entradaLimpia = entrada.trim();
    
    // Detectar preguntas o dudas
    if (this.esPreguntaODuda(entradaLimpia)) {
      await this.manejarPregunta(entradaLimpia);
      return;
    }

    // Si estamos esperando respuesta de la fase
    if (this.esperandoRespuesta) {
      await this.procesarRespuestaFase(entradaLimpia);
      return;
    }

    // Comandos de control
    await this.manejarComando(entradaLimpia);
  }

  esPreguntaODuda(entrada) {
    // Solo detectar preguntas EXPLÍCITAS, no respuestas técnicas que contengan ejemplos
    const preguntasExplicitas = [
      '¿qué es', '¿cómo', '¿por qué', '¿cuál', 'no entiendo', 
      'tengo una duda', 'ayuda con', 'explícame', 'aclaración sobre'
    ];
    
    // Si la entrada es muy larga (>200 chars), probablemente es una respuesta técnica
    if (entrada.length > 200) {
      return false;
    }
    
    // Solo si empieza con pregunta explícita
    return preguntasExplicitas.some(pregunta => 
      entrada.toLowerCase().startsWith(pregunta) || 
      entrada.toLowerCase().includes(pregunta)
    );
  }

  async manejarPregunta(pregunta) {
    console.log('\n🤔 Resolviendo tu duda...');
    
    const contextoIA = {
      rol: 'asistente_tecnico_especializado',
      fase_actual: this.estructuraObjetivo.fases[this.faseActual],
      datos_proyecto: this.datosProyecto,
      objetivo: 'resolver_duda_mantener_contexto_tecnico'
    };

    const promptResolucionDuda = `
CONTEXTO: El usuario está en la fase "${this.estructuraObjetivo.fases[this.faseActual]?.nombre}" de definición de un proyecto técnico.

DATOS DEL PROYECTO HASTA AHORA:
${JSON.stringify(this.datosProyecto, null, 2)}

DUDA DEL USUARIO: "${pregunta}"

INSTRUCCIONES:
1. Responde la duda de manera técnica y específica
2. Mantén el contexto del proyecto actual
3. Proporciona ejemplos concretos si es necesario
4. Sé conciso pero completo
5. Relaciona la respuesta con el proyecto si es relevante

RESPUESTA:`;

    try {
      const respuesta = await this.ia.conversar(promptResolucionDuda, contextoIA);
      console.log(`\n🤖 ${respuesta}`);
      
      const faseActual = this.estructuraObjetivo.fases[this.faseActual];
      console.log(`\n📋 Continuemos con: ${faseActual.objetivo}`);
      
    } catch (error) {
      console.log('❌ Error resolviendo duda. Continuemos con la fase actual.');
    }
  }

  async procesarRespuestaFase(respuesta) {
    const fase = this.estructuraObjetivo.fases[this.faseActual];
    
    console.log(`\n📝 Procesando respuesta para fase: ${fase.nombre}`);
    console.log(`📏 Longitud de respuesta: ${respuesta.length} caracteres`);
    
    // Actualizar contexto previo
    this.contextoPrevio += `\nFase ${fase.nombre}: ${respuesta.substring(0, 500)}...`;
    
    // Analizar la respuesta con IA para determinar si es suficiente
    console.log('🔍 Analizando completude de la respuesta...');
    const esCompleta = await this.analizarCompletudeRespuesta(respuesta, fase);
    
    if (esCompleta) {
      // Guardar datos de la fase
      this.datosProyecto[fase.nombre] = respuesta;
      
      console.log(`✅ Fase ${fase.nombre} COMPLETADA`);
      console.log(`📊 Progreso: ${this.faseActual + 1}/${this.estructuraObjetivo.fases.length}`);
      
      // Si es la fase de arquitectura técnica, verificar versiones de dependencias
      if (fase.nombre === 'arquitectura_tecnica') {
        await this.procesarVerificacionVersiones(respuesta);
      }
      
      // Extraer decisiones técnicas de la respuesta
      await this.extraerDecisionesTecnicas(respuesta, fase);
      
      // Avanzar a la siguiente fase
      this.faseActual++;
      this.esperandoRespuesta = false;
      
      console.log('⏭️ Avanzando a la siguiente fase...');
      
      setTimeout(async () => {
        await this.ejecutarFaseActual();
      }, 1500);
      
    } else {
      console.log('❌ Respuesta INCOMPLETA, pidiendo más información...');
      // Pedir más información específica
      await this.pedirInformacionAdicional(respuesta, fase);
    }
  }

  async analizarCompletudeRespuesta(respuesta, fase) {
    const contextoIA = {
      rol: 'analizador_completude_tecnica',
      fase: fase,
      objetivo: 'determinar_si_respuesta_es_tecnica_y_completa'
    };

    const promptAnalisis = `
FASE: ${fase.nombre}
OBJETIVO: ${fase.objetivo}
INFORMACIÓN NECESARIA: ${fase.informacion_necesaria.join(', ')}

RESPUESTA DEL USUARIO: "${respuesta}"

CRITERIOS ESTRICTOS PARA DOCUMENTACIÓN TÉCNICA PROFESIONAL:
1. ¿Incluye NÚMEROS, MÉTRICAS, ESQUEMAS concretos?
2. ¿Tiene FLUJOS TÉCNICOS paso a paso?
3. ¿Especifica TECNOLOGÍAS con versiones y justificaciones?
4. ¿Incluye CASOS DE USO detallados con ejemplos?
5. ¿Proporciona información ACTIONABLE que un desarrollador pueda implementar?
6. ¿Tiene DIAGRAMAS, ESTRUCTURAS DE DATOS o ARQUITECTURA específica?

ESTÁNDAR: La respuesta debe ser lo suficientemente detallada para que un equipo técnico pueda empezar a trabajar inmediatamente.

RESPONDE SOLO: "COMPLETA" (si cumple 5+ criterios) o "INCOMPLETA" (si cumple <5 criterios)

ANÁLISIS ESTRICTO:`;

    try {
      const analisis = await this.ia.conversar(promptAnalisis, contextoIA);
      const esCompleta = analisis.toLowerCase().includes('completa');
      
      console.log(`🔍 Análisis de completude: ${esCompleta ? 'COMPLETA' : 'INCOMPLETA'}`);
      
      return esCompleta;
    } catch (error) {
      console.log('⚠️ Error en análisis, usando heurística: respuesta larga = completa');
      // Si la respuesta es larga y técnica, probablemente está completa
      return respuesta.length > 100;
    }
  }

  async procesarVerificacionVersiones(respuesta) {
    console.log('\n📦 Verificando versiones de dependencias...');
    
    try {
      // Extraer dependencias mencionadas en la respuesta
      const dependencias = this.extraerDependencias(respuesta);
      
      if (Object.keys(dependencias).length === 0) {
        console.log('⚠️ No se encontraron dependencias específicas para verificar');
        return;
      }
      
      console.log(`🔍 Dependencias encontradas: ${Object.keys(dependencias).join(', ')}`);
      
      // Verificar versiones usando el servidor de versiones
      const resultadoVersiones = await this.packageVersions.execute({
        dependencies: dependencias,
        registry: 'npm'
      });
      
      // Mostrar resultados
      await this.mostrarResumenVersiones(resultadoVersiones);
      
      // Guardar resultados para la documentación final
      this.datosProyecto.versiones_verificadas = resultadoVersiones;
      
    } catch (error) {
      console.log(`❌ Error verificando versiones: ${error.message}`);
    }
  }

  extraerDependencias(respuesta) {
    const dependencias = {};
    
    // Patrones comunes de dependencias
    const patrones = [
      /(?:npm|yarn|package\.json).*?["']([^"']+)["']\s*:\s*["']([^"']+)["']/gi,
      /(?:express|react|vue|angular|node|typescript|jest|cypress|webpack|babel|eslint|prettier|axios|lodash|moment|dayjs|uuid|bcrypt|jsonwebtoken|mongoose|sequelize|prisma|knex|dotenv|helmet|cors|compression|morgan|winston|nodemon|nodemon|concurrently|cross-env|rimraf|del|gulp|grunt|rollup|vite|parcel|browserify|webpack|esbuild|swc|terser|uglify|cssnano|postcss|sass|less|stylus|tailwind|bootstrap|material-ui|antd|chakra-ui|semantic-ui|bulma|foundation|bootstrap|jquery|d3|chart\.js|three\.js|socket\.io|ws|http|https|fs|path|url|querystring|crypto|zlib|stream|events|util|assert|buffer|child_process|cluster|dgram|dns|domain|http2|https|net|os|perf_hooks|process|punycode|querystring|readline|repl|stream|string_decoder|timers|tls|tty|url|util|v8|vm|worker_threads|zlib)\s*[:=]\s*["']([^"']+)["']/gi,
      /(?:versión|version|v)\s*[:=]\s*["']([^"']+)["']/gi
    ];
    
    for (const patron of patrones) {
      let match;
      while ((match = patron.exec(respuesta)) !== null) {
        if (match[1] && match[2]) {
          dependencias[match[1]] = match[2];
        }
      }
    }
    
    // Dependencias comunes si no se encontraron específicas
    if (Object.keys(dependencias).length === 0) {
      dependencias.express = '4.18.2';
      dependencias.react = '18.2.0';
      dependencias.typescript = '5.0.0';
    }
    
    return dependencias;
  }

  async mostrarResumenVersiones(resultadoVersiones) {
    console.log('\n📊 RESUMEN DE VERSIONES VERIFICADAS');
    console.log('='.repeat(50));
    
    const resultados = JSON.parse(resultadoVersiones.content[0].text);
    
    let actualizacionesCriticas = 0;
    let actualizacionesMayores = 0;
    let actualizacionesMenores = 0;
    
    for (const pkg of resultados) {
      if (pkg.skipped) {
        console.log(`⚠️ ${pkg.name}: ${pkg.skipReason}`);
        continue;
      }
      
      if (pkg.latestVersion === 'unknown') {
        console.log(`❓ ${pkg.name}: ${pkg.currentVersion} → Versión desconocida`);
        continue;
      }
      
      const comparacion = this.compararVersiones(pkg.currentVersion, pkg.latestVersion);
      
      if (comparacion === 'major') {
        console.log(`🔴 ${pkg.name}: ${pkg.currentVersion} → ${pkg.latestVersion} (MAJOR)`);
        actualizacionesMayores++;
      } else if (comparacion === 'minor') {
        console.log(`🟡 ${pkg.name}: ${pkg.currentVersion} → ${pkg.latestVersion} (MINOR)`);
        actualizacionesMenores++;
      } else if (comparacion === 'patch') {
        console.log(`🟢 ${pkg.name}: ${pkg.currentVersion} → ${pkg.latestVersion} (PATCH)`);
      } else {
        console.log(`✅ ${pkg.name}: ${pkg.currentVersion} (Actualizada)`);
      }
    }
    
    console.log('\n📈 ESTADÍSTICAS:');
    console.log(`🔴 Actualizaciones mayores: ${actualizacionesMayores}`);
    console.log(`🟡 Actualizaciones menores: ${actualizacionesMenores}`);
    console.log(`🟢 Actualizaciones de parche: ${actualizacionesMenores}`);
  }

  parseVersion(version) {
    const match = version.match(/^(\d+)\.(\d+)\.(\d+)/);
    if (match) {
      return [
        parseInt(match[1], 10),
        parseInt(match[2], 10),
        parseInt(match[3], 10)
      ];
    }
    return [0, 0, 0];
  }

  compararVersiones(v1, v2) {
    const [major1, minor1, patch1] = this.parseVersion(v1);
    const [major2, minor2, patch2] = this.parseVersion(v2);
    
    if (major2 > major1) return 'major';
    if (minor2 > minor1) return 'minor';
    if (patch2 > patch1) return 'patch';
    return 'same';
  }

  async extraerDecisionesTecnicas(respuesta, fase) {
    console.log('\n🔧 Extrayendo decisiones técnicas...');
    
    const contextoIA = {
      rol: 'extractor_decisiones_tecnicas',
      fase: fase,
      objetivo: 'extraer_decisiones_tecnicas_especificas'
    };

    const promptExtraccion = `
FASE: ${fase.nombre}
DECISIONES TÉCNICAS REQUERIDAS: ${fase.decisiones_tecnicas.join(', ')}

RESPUESTA DEL USUARIO: "${respuesta}"

EXTRÁE LAS DECISIONES TÉCNICAS ESPECÍFICAS de la respuesta. Para cada decisión, proporciona:
1. La decisión tomada (concreta y específica)
2. La justificación técnica
3. Las alternativas consideradas (si se mencionan)

FORMATO DE RESPUESTA:
DECISIÓN: [nombre de la decisión]
VALOR: [decisión específica]
JUSTIFICACIÓN: [razón técnica]
ALTERNATIVAS: [opciones consideradas]

RESPONDE SOLO CON LAS DECISIONES ENCONTRADAS:`;

    try {
      const extraccion = await this.ia.conversar(promptExtraccion, contextoIA);
      this.decisionesTecnicas[fase.nombre] = extraccion;
      console.log(`✅ Decisiones técnicas extraídas para ${fase.nombre}`);
    } catch (error) {
      console.log(`⚠️ Error extrayendo decisiones técnicas: ${error.message}`);
    }
  }

  async pedirInformacionAdicional(respuestaAnterior, fase) {
    console.log('\n🤖 Necesito más información técnica específica...');
    
    const contextoIA = {
      rol: 'orquestador_profundizacion',
      fase: fase,
      respuesta_anterior: respuestaAnterior,
      objetivo: 'obtener_informacion_tecnica_mas_especifica'
    };

    const promptProfundizacion = `
FASE: ${fase.nombre}
OBJETIVO: ${fase.objetivo}
INFORMACIÓN NECESARIA: ${fase.informacion_necesaria.join(', ')}

RESPUESTA ANTERIOR DEL USUARIO: "${respuestaAnterior}"

La respuesta anterior no es lo suficientemente específica técnicamente.

INSTRUCCIONES:
1. Genera una pregunta de seguimiento MUY específica
2. Pide detalles técnicos concretos que faltan
3. Incluye ejemplos de lo que necesitas
4. Sé directo sobre qué información técnica falta

FORMATO: Solo la pregunta de seguimiento, nada más.

PREGUNTA DE SEGUIMIENTO:`;

    try {
      const preguntaSeguimiento = await this.ia.conversar(promptProfundizacion, contextoIA);
      console.log(`\n🤖 ${preguntaSeguimiento}`);
    } catch (error) {
      console.log(`\n🤖 Por favor, proporciona más detalles técnicos específicos sobre ${fase.objetivo.toLowerCase()}`);
    }
  }

  async finalizarRecopilacion() {
    console.log('\n🎉 ¡RECOPILACIÓN DINÁMICA COMPLETADA!');
    console.log('='.repeat(50));
    
    await this.mostrarResumenInteligente();
    await this.consultarRepositoriosContextuales();
    await this.generarDocumentacionInteligente();
    
    this.conversacionActiva = false;
  }

  async mostrarResumenInteligente() {
    console.log('\n📋 RESUMEN INTELIGENTE DEL PROYECTO:');
    console.log('='.repeat(40));
    
    const contextoIA = {
      rol: 'sintetizador_proyecto_tecnico',
      datos_completos: this.datosProyecto,
      objetivo: 'generar_resumen_ejecutivo_tecnico'
    };

    const promptResumen = `
DATOS COMPLETOS DEL PROYECTO:
${JSON.stringify(this.datosProyecto, null, 2)}

INSTRUCCIONES:
Genera un resumen ejecutivo técnico conciso que capture:
1. Nombre y propósito del proyecto
2. Stack tecnológico principal
3. Arquitectura seleccionada
4. Funcionalidades clave
5. Usuarios objetivo

FORMATO: Resumen estructurado y profesional

RESUMEN EJECUTIVO:`;

    try {
      const resumen = await this.ia.conversar(promptResumen, contextoIA);
      console.log(`\n${resumen}`);
    } catch (error) {
      console.log('Proyecto definido con información técnica completa');
    }
  }

  async consultarRepositoriosContextuales() {
    console.log('\n🔍 CONSULTANDO REPOSITORIOS CONTEXTUALES...');
    console.log('='.repeat(45));
    
    // Extraer tecnologías del contexto del proyecto
    const tecnologias = await this.extraerTecnologiasContextuales();
    this.datosProyecto.repositorios_contextuales = {};
    
    for (const tech of tecnologias) {
      try {
        console.log(`📚 Consultando: ${tech}`);
        const resultado = await MCPHelpers.resolveLibrary(tech);
        
        if (resultado.status === 'resolved-success') {
          this.datosProyecto.repositorios_contextuales[tech] = {
            info_completa: resultado.libraryId, // Contiene Context7 ID + enlace directo
            relevancia: await this.determinarRelevanciaContextual(tech)
          };
          console.log(`  ✅ ${tech}: ${resultado.libraryId.substring(0, 100)}...`);
        }
      } catch (error) {
        console.log(`  ❌ ${tech}: Error`);
      }
    }
  }

  async extraerTecnologiasContextuales() {
    const contextoIA = {
      rol: 'extractor_tecnologias',
      datos_proyecto: this.datosProyecto,
      objetivo: 'identificar_tecnologias_principales'
    };

    const promptExtraccion = `
DATOS DEL PROYECTO:
${JSON.stringify(this.datosProyecto, null, 2)}

INSTRUCCIONES:
Identifica las tecnologías principales mencionadas en el proyecto.
Extrae nombres específicos de:
- Lenguajes de programación
- Frameworks
- Bases de datos
- Herramientas de IA/ML
- Plataformas cloud

FORMATO: Lista separada por comas, solo nombres de tecnologías

TECNOLOGÍAS:`;

    try {
      const respuesta = await this.ia.conversar(promptExtraccion, contextoIA);
      return respuesta.split(',').map(t => t.trim()).filter(t => t.length > 0);
    } catch (error) {
      return ['React', 'Python', 'MongoDB']; // Fallback básico
    }
  }

  async determinarRelevanciaContextual(tecnologia) {
    const contextoCompleto = JSON.stringify(this.datosProyecto, null, 2);
    
    if (contextoCompleto.toLowerCase().includes('frontend') && 
        ['react', 'vue', 'angular'].some(f => tecnologia.toLowerCase().includes(f))) {
      return 'Frontend Principal';
    }
    if (contextoCompleto.toLowerCase().includes('backend') && 
        ['python', 'node', 'java'].some(b => tecnologia.toLowerCase().includes(b))) {
      return 'Backend Principal';
    }
    if (contextoCompleto.toLowerCase().includes('ia') || contextoCompleto.toLowerCase().includes('ml')) {
      return 'IA/ML Principal';
    }
    
    return 'Tecnología Secundaria';
  }

  async generarDocumentacionInteligente() {
    console.log('\n📁 GENERANDO DOCUMENTACIÓN INTELIGENTE...');
    console.log('='.repeat(50));
    
    // Generar nombre del proyecto inteligentemente
    const nombreProyecto = await this.extraerNombreProyecto();
    const rutaProyecto = path.join(process.cwd(), 'proyectos-generados', nombreProyecto + '-dinamico');
    
    await fs.mkdir(rutaProyecto, { recursive: true });
    console.log(`📂 Carpeta: ${rutaProyecto}`);
    
    // Generar documentación usando IA
    await this.generarRequisitosDinamicos(rutaProyecto);
    await this.generarArquitecturaDinamica(rutaProyecto);
    await this.generarTareasDinamicas(rutaProyecto);
    await this.generarPRDDinamico(rutaProyecto);
    await this.generarRecursosDinamicos(rutaProyecto);
    await this.generarVersionesVerificadas(rutaProyecto);
    
    console.log('\n🎉 ¡DOCUMENTACIÓN INTELIGENTE GENERADA!');
    console.log(`📍 Ubicación: ${rutaProyecto}`);
    console.log('📄 Archivos generados dinámicamente:');
    console.log('  • requirements-dynamic.md - Requisitos generados por IA');
    console.log('  • architecture-dynamic.md - Arquitectura analizada por IA');  
    console.log('  • tasks-dynamic.md - Tareas específicas generadas por IA');
    console.log('  • PRD-dynamic.md - PRD completo generado por IA');
    console.log('  • resources-dynamic.md - Recursos contextuales');
    console.log('  • versions-verified.md - Versiones de dependencias verificadas');
  }

  async extraerNombreProyecto() {
    const contextoIA = {
      rol: 'extractor_nombre_proyecto',
      datos: this.datosProyecto,
      objetivo: 'identificar_nombre_proyecto'
    };

    const prompt = `
DATOS DEL PROYECTO:
${JSON.stringify(this.datosProyecto, null, 2)}

Extrae o sugiere un nombre apropiado para este proyecto.
Responde solo con el nombre, sin explicaciones.

NOMBRE:`;

    try {
      const nombre = await this.ia.conversar(prompt, contextoIA);
      return this.limpiarNombre(nombre.trim());
    } catch (error) {
      return 'proyecto-dinamico';
    }
  }

  async generarRequisitosDinamicos(ruta) {
    const contextoIA = {
      rol: 'generador_requisitos_tecnicos',
      datos_proyecto: this.datosProyecto,
      objetivo: 'generar_documentacion_requisitos_completa'
    };

    const prompt = `
DATOS COMPLETOS DEL PROYECTO:
${JSON.stringify(this.datosProyecto, null, 2)}

INSTRUCCIONES CRÍTICAS - GENERAR DOCUMENTACIÓN TÉCNICA PROFESIONAL:
Crea un documento de requisitos TÉCNICO y ACTIONABLE que un equipo de desarrollo pueda usar inmediatamente.

DEBE INCLUIR OBLIGATORIAMENTE:
1. **Resumen Ejecutivo** con problema específico y solución técnica
2. **Stack Tecnológico** con versiones, justificaciones y alternativas consideradas
3. **Requisitos Funcionales** con casos de uso paso a paso y ejemplos de datos
4. **Requisitos No Funcionales** con métricas específicas (números, %, tiempos)
5. **Arquitectura** con diagramas ASCII y flujos de datos
6. **APIs y Endpoints** con ejemplos de requests/responses JSON
7. **Esquemas de Base de Datos** con estructuras específicas
8. **Criterios de Aceptación** medibles para cada funcionalidad
9. **Riesgos Técnicos** identificados con mitigaciones
10. **Plan de Testing** con tipos de pruebas específicas

ESTÁNDAR DE CALIDAD:
- Cada sección debe tener EJEMPLOS CONCRETOS
- Incluir NÚMEROS y MÉTRICAS específicas
- Proporcionar CÓDIGO DE EJEMPLO cuando sea relevante
- Usar DIAGRAMAS ASCII para arquitectura
- Especificar TECNOLOGÍAS con versiones exactas

FORMATO: Markdown técnico profesional con secciones detalladas

DOCUMENTO TÉCNICO COMPLETO:`;

    try {
      const contenido = await this.ia.conversar(prompt, contextoIA);
      await fs.writeFile(path.join(ruta, 'requirements-dynamic.md'), contenido);
      console.log('  ✅ requirements-dynamic.md');
    } catch (error) {
      console.log('  ❌ Error generando requisitos');
    }
  }

  async generarArquitecturaDinamica(ruta) {
    const contextoIA = {
      rol: 'arquitecto_software_senior',
      datos_proyecto: this.datosProyecto,
      objetivo: 'generar_documentacion_arquitectura_detallada'
    };

    const prompt = `
DATOS DEL PROYECTO:
${JSON.stringify(this.datosProyecto, null, 2)}

INSTRUCCIONES:
Genera un documento técnico de arquitectura en Markdown que incluya:
1. Visión arquitectónica general
2. Diagramas de componentes (en texto/ASCII)
3. Justificación de decisiones técnicas
4. Patrones de diseño aplicables
5. Consideraciones de escalabilidad
6. Flujos de datos principales
7. Integraciones y dependencias

FORMATO: Markdown técnico y detallado

DOCUMENTO DE ARQUITECTURA:`;

    try {
      const contenido = await this.ia.conversar(prompt, contextoIA);
      await fs.writeFile(path.join(ruta, 'architecture-dynamic.md'), contenido);
      console.log('  ✅ architecture-dynamic.md');
    } catch (error) {
      console.log('  ❌ Error generando arquitectura');
    }
  }

  async generarTareasDinamicas(ruta) {
    const contextoIA = {
      rol: 'project_manager_tecnico',
      datos_proyecto: this.datosProyecto,
      objetivo: 'generar_plan_tareas_actionable'
    };

    const prompt = `
DATOS DEL PROYECTO:
${JSON.stringify(this.datosProyecto, null, 2)}

INSTRUCCIONES:
Genera un plan de tareas específico y actionable en Markdown:
1. Fases de desarrollo con timeline
2. Tareas específicas por componente
3. Dependencias entre tareas
4. Criterios de aceptación
5. Estimaciones de esfuerzo
6. Riesgos técnicos identificados
7. Hitos importantes

FORMATO: Markdown con checkboxes y estructura clara

PLAN DE TAREAS:`;

    try {
      const contenido = await this.ia.conversar(prompt, contextoIA);
      await fs.writeFile(path.join(ruta, 'tasks-dynamic.md'), contenido);
      console.log('  ✅ tasks-dynamic.md');
    } catch (error) {
      console.log('  ❌ Error generando tareas');
    }
  }

  async generarPRDDinamico(ruta) {
    const contextoIA = {
      rol: 'product_manager_senior',
      datos_proyecto: this.datosProyecto,
      objetivo: 'generar_PRD_completo_profesional'
    };

    const prompt = `
DATOS DEL PROYECTO:
${JSON.stringify(this.datosProyecto, null, 2)}

INSTRUCCIONES:
Genera un Product Requirements Document (PRD) completo en Markdown:
1. Executive Summary
2. Problem Statement
3. Goals and Success Metrics
4. User Personas and Use Cases
5. Feature Requirements
6. Technical Specifications
7. Implementation Timeline
8. Risk Assessment
9. Success Criteria

FORMATO: PRD profesional en Markdown

PRODUCT REQUIREMENTS DOCUMENT:`;

    try {
      const contenido = await this.ia.conversar(prompt, contextoIA);
      await fs.writeFile(path.join(ruta, 'PRD-dynamic.md'), contenido);
      console.log('  ✅ PRD-dynamic.md');
    } catch (error) {
      console.log('  ❌ Error generando PRD');
    }
  }

  async generarRecursosDinamicos(ruta) {
    let contenido = `# Recursos Técnicos Contextuales\n\n`;
    
    if (this.datosProyecto.repositorios_contextuales) {
      contenido += `## 📚 Repositorios Oficiales (Context7)\n\n`;
      contenido += `> Recursos obtenidos dinámicamente usando Context7 MCP\n\n`;
      
      for (const [tech, info] of Object.entries(this.datosProyecto.repositorios_contextuales)) {
        contenido += `### ${tech}\n`;
        contenido += `${info.info_completa}\n`; // Información completa con Context7 ID + enlace directo
        contenido += `- **Relevancia**: ${info.relevancia}\n\n`;
        contenido += `---\n\n`;
      }
    }

    contenido += `## 📋 Contexto del Proyecto\n\n`;
    contenido += `### Información Recopilada Dinámicamente\n`;
    
    for (const [fase, datos] of Object.entries(this.datosProyecto)) {
      if (fase !== 'repositorios_contextuales') {
        contenido += `\n#### ${fase.replace(/_/g, ' ').toUpperCase()}\n`;
        
        // Manejar diferentes tipos de datos
        if (typeof datos === 'string') {
          contenido += `${datos.substring(0, 500)}...\n`;
        } else if (typeof datos === 'object' && datos !== null) {
          contenido += `Datos estructurados: ${JSON.stringify(datos, null, 2).substring(0, 500)}...\n`;
        } else {
          contenido += `${String(datos).substring(0, 500)}...\n`;
        }
      }
    }

    contenido += `\n---\n`;
    contenido += `*Recursos generados dinámicamente por IA con Context7 MCP*\n`;
    contenido += `*Fecha: ${new Date().toISOString().split('T')[0]}*\n`;

    await fs.writeFile(path.join(ruta, 'resources-dynamic.md'), contenido);
    console.log('  ✅ resources-dynamic.md');
  }

  async generarVersionesVerificadas(ruta) {
    console.log('📦 Generando documento de versiones verificadas...');
    
    if (!this.datosProyecto.versiones_verificadas) {
      console.log('⚠️ No hay versiones verificadas para documentar');
      return;
    }
    
    try {
      const resultados = JSON.parse(this.datosProyecto.versiones_verificadas.content[0].text);
      
      let contenido = `# Versiones de Dependencias Verificadas\n\n`;
      contenido += `## Información de Versiones\n\n`;
      
      if (resultados.length === 0) {
        contenido += `### No se realizó verificación de versiones\n\n`;
      } else {
        contenido += `### Dependencias Analizadas\n\n`;
        
        let actualizacionesMayores = 0;
        let actualizacionesMenores = 0;
        let actualizacionesPatch = 0;
        
        for (const pkg of resultados) {
          if (pkg.skipped) {
            contenido += `- **${pkg.name}**: ${pkg.skipReason}\n`;
            continue;
          }
          
          if (pkg.latestVersion === 'unknown') {
            contenido += `- **${pkg.name}**: ${pkg.currentVersion} → Versión desconocida\n`;
            continue;
          }
          
          const comparacion = this.compararVersiones(pkg.currentVersion, pkg.latestVersion);
          
          if (comparacion === 'major') {
            contenido += `- **${pkg.name}**: ${pkg.currentVersion} → **${pkg.latestVersion}** (🔴 MAJOR)\n`;
            actualizacionesMayores++;
          } else if (comparacion === 'minor') {
            contenido += `- **${pkg.name}**: ${pkg.currentVersion} → **${pkg.latestVersion}** (🟡 MINOR)\n`;
            actualizacionesMenores++;
          } else if (comparacion === 'patch') {
            contenido += `- **${pkg.name}**: ${pkg.currentVersion} → **${pkg.latestVersion}** (🟢 PATCH)\n`;
            actualizacionesPatch++;
          } else {
            contenido += `- **${pkg.name}**: ${pkg.currentVersion} (✅ Actualizada)\n`;
          }
        }
        
        contenido += `\n## Estadísticas de Actualizaciones\n\n`;
        contenido += `- 🔴 **Actualizaciones mayores**: ${actualizacionesMayores}\n`;
        contenido += `- 🟡 **Actualizaciones menores**: ${actualizacionesMenores}\n`;
        contenido += `- 🟢 **Actualizaciones de parche**: ${actualizacionesPatch}\n`;
      }
      
      contenido += `\n## Recomendaciones de Actualización\n`;
      contenido += `- Revisar regularmente las versiones de dependencias\n`;
      contenido += `- Mantener un proceso de actualización automatizado\n`;
      contenido += `- Documentar cambios importantes en versiones\n`;
      contenido += `- Probar en entorno de desarrollo antes de actualizar producción\n\n`;
      
      contenido += `## Registros Soportados\n`;
      contenido += `- npm (Node.js)\n`;
      contenido += `- PyPI (Python)\n`;
      contenido += `- Maven (Java)\n`;
      contenido += `- Docker Hub\n`;
      
      await fs.writeFile(path.join(ruta, 'versions-verified.md'), contenido);
      console.log('  ✅ versions-verified.md');
    } catch (error) {
      console.log(`❌ Error generando documento de versiones: ${error.message}`);
    }
  }

  limpiarNombre(nombre) {
    return nombre.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }

  async manejarComando(comando) {
    switch (comando.toLowerCase()) {
      case 'salir':
      case 'exit':
        this.conversacionActiva = false;
        console.log('👋 ¡Documentación dinámica lista!');
        break;
      default:
        console.log('❓ Continúa respondiendo o haz una pregunta específica.');
    }
  }

  async preguntarUsuario(pregunta) {
    return new Promise((resolve) => {
      this.rl.question(pregunta, resolve);
    });
  }

  cerrar() {
    this.rl.close();
  }
}

// Función principal para ejecutar directamente
async function main() {
  try {
    const orquestador = new OrquestadorDinamicoReal();
    await orquestador.iniciar();
    orquestador.cerrar();
  } catch (error) {
    console.error('❌ Error en orquestador dinámico:', error.message);
  }
}

// Ejecutar si es llamado directamente
if (require.main === module) {
  main();
}

module.exports = OrquestadorDinamicoReal;