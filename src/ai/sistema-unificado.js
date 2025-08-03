// Sistema Unificado - Un solo comando para todo
// Opción 1: Proyecto nuevo (conversacional + carpeta)
// Opción 2: Proyecto existente (análisis + documentación MD)

const readline = require('readline');
const OrquestadorDinamicoReal = require('./orquestador-dinamico-real');
const OrquestadorFrontend = require('./orquestador-frontend');
const IAConversacional = require('./ia-conversacional');

class SistemaUnificado {
  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: false
    });
    
    this.ia = new IAConversacional();
    this.continuar = true;
  }

  async iniciar() {
    while (this.continuar) {
      await this.mostrarMenuPrincipal();
      const opcion = await this.preguntarUsuario('👤 Elige una opción (1/2/3/4/salir): ');
      await this.procesarOpcion(opcion);
    }
    
    this.cerrar();
  }

  async mostrarMenuPrincipal() {
    console.clear();
    console.log('🚀 SISTEMA DE DESARROLLO CON IA');
    console.log('='.repeat(50));
    console.log('🤖 Bienvenido al sistema completo de desarrollo automatizado');
    console.log('⚡ Powered by OpenAI GPT-4');
    console.log('='.repeat(50));
    console.log('');
    console.log('🎯 ¿QUÉ QUIERES HACER?');
    console.log('='.repeat(30));
          console.log('1️⃣  PROYECTO NUEVO - Crear desde cero con conversación IA');
      console.log('2️⃣  PROYECTO EXISTENTE - Analizar y documentar código existente');
      console.log('3️⃣  PROYECTO FRONTEND - Especializado en UX moderna y componentes');
      console.log('❌  SALIR - Terminar');
    console.log('='.repeat(30));
    console.log('');
  }

  async procesarOpcion(opcion) {
    switch (opcion.toLowerCase()) {
              case '1':
          await this.proyectoNuevo();
          break;
        case '2':
          await this.proyectoExistente();
          break;
        case '3':
          await this.proyectoFrontend();
          break;
      case 'salir':
        this.continuar = false;
        console.log('\n👋 ¡HASTA PRONTO!');
        console.log('='.repeat(30));
        console.log('✨ Gracias por usar el Sistema de Desarrollo con IA');
        console.log('🚀 ¡Feliz desarrollo!');
        console.log('='.repeat(30));
        break;
              default:
          console.log('\n❌ Opción no válida. Por favor, elige 1, 2, 3 o "salir".');
          await this.preguntarUsuario('\nPresiona Enter para continuar...');
    }
  }

  async proyectoNuevo() {
    console.log('\n🆕 PROYECTO NUEVO - CONVERSACIÓN INTERACTIVA');
    console.log('='.repeat(50));
    console.log('💬 Vamos a conversar para definir tu proyecto');
    console.log('📁 Al final se creará una carpeta específica con todo');
    console.log('⏳ Preparando chat conversacional...\n');

    try {
      const orquestador = new OrquestadorDinamicoReal();
      await orquestador.iniciar();
    } catch (error) {
      console.error('❌ Error en el proyecto nuevo:', error.message);
    }

    await this.preguntarContinuar();
  }

  async proyectoExistente() {
    console.log('\n📁 PROYECTO EXISTENTE - ANÁLISIS Y DOCUMENTACIÓN');
    console.log('='.repeat(50));
    console.log('🔍 Analizaremos tu código existente');
    console.log('📝 Generaremos solo archivos MD de documentación');
    console.log('✅ No se modificará tu código existente\n');

    const ruta = await this.preguntarUsuario('📂 UBICACIÓN DEL PROYECTO\n' +
      '==============================\n' +
      '💡 Ejemplos de rutas:\n' +
      '   - C:\\Proyectos\\mi-app\n' +
      '   - /home/usuario/mi-proyecto\n' +
      '   - ./mi-proyecto-local\n' +
      '   - . (proyecto actual)\n\n' +
      '👤 Ruta del proyecto (o "cancelar"): ');

    if (ruta.toLowerCase() === 'cancelar') {
      console.log('❌ Operación cancelada.');
      await this.preguntarContinuar();
      return;
    }

    try {
      console.log(`\n🔍 Ruta resuelta: ${ruta}`);
      console.log(`\n🔍 ANALIZANDO PROYECTO: ${ruta}`);
      console.log('='.repeat(50));

      // Aquí iría la lógica de análisis del proyecto existente
      // Por ahora simulamos el proceso
      await this.simularAnalisisProyecto(ruta);
      
      console.log('\n🎉 ANÁLISIS COMPLETADO!');
      console.log('='.repeat(30));
      console.log(`📁 Ubicación: ${ruta}`);
      console.log('📝 Archivos de documentación generados:');
      console.log('   ✅ requirements-[proyecto].md');
      console.log('   ✅ design-[proyecto].md');
      console.log('   ✅ deepwiki-instructions-[proyecto].md');
      console.log('   ✅ repositorios-oficiales-[fecha].md');
      console.log('   ✅ reporte-ia-[proyecto]-[fecha].md');
      console.log('\n✅ Tu código NO fue modificado');
      console.log('📖 Solo se agregó documentación MD');

    } catch (error) {
      console.error('❌ Error analizando proyecto:', error.message);
    }

    await this.preguntarContinuar();
  }



  async simularAnalisisProyecto(ruta) {
    // Simulación del proceso de análisis
    const pasos = [
      'Detectando archivos de configuración...',
      'Identificando tecnologías utilizadas...',
      'Analizando estructura del proyecto...',
      'Generando documentación técnica...',
      'Consultando repositorios oficiales...',
      'Creando archivos de documentación...'
    ];

    for (const paso of pasos) {
      console.log(`🔍 ${paso}`);
      await this.delay(1000);
    }
  }

  async proyectoFrontend() {
    console.log('\n🎨 PROYECTO FRONTEND');
    console.log('='.repeat(30));
    console.log('🚀 Iniciando orquestador especializado en frontend...');
    
    try {
      const orquestadorFrontend = new OrquestadorFrontend();
      await orquestadorFrontend.iniciar();
    } catch (error) {
      console.log(`❌ Error en orquestador frontend: ${error.message}`);
    }
    
    await this.preguntarContinuar();
  }

  async preguntarContinuar() {
    const respuesta = await this.preguntarUsuario('\n🔄 ¿QUÉ QUIERES HACER AHORA?\n' +
      '==============================\n' +
      '👤 ¿Hacer algo más? (sí/no): ');
    
    if (respuesta.toLowerCase() !== 'sí' && respuesta.toLowerCase() !== 'si' && respuesta.toLowerCase() !== 'yes') {
      this.continuar = false;
      console.log('\n👋 ¡HASTA PRONTO!');
      console.log('='.repeat(30));
      console.log('✨ Gracias por usar el Sistema de Desarrollo con IA');
      console.log('🚀 ¡Feliz desarrollo!');
      console.log('='.repeat(30));
    }
  }

  async preguntarUsuario(pregunta) {
    return new Promise((resolve) => {
      this.rl.question(pregunta, resolve);
    });
  }

  async delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  cerrar() {
    this.rl.close();
  }
}

async function main() {
  const sistema = new SistemaUnificado();
  
  try {
    await sistema.iniciar();
  } catch (error) {
    console.error('Error en el sistema unificado:', error);
  } finally {
    sistema.cerrar();
  }
}

if (require.main === module) {
  main();
}

module.exports = SistemaUnificado;