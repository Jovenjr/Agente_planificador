const OrquestadorFlujo = require('./orquestador-flujo');

// Ejemplo de uso del flujo completo
async function ejecutarFlujoEjemplo() {
  const orquestador = new OrquestadorFlujo();

  const datosProyecto = {
    nombre: "Sistema de Gestión de Tours",
    descripcion: "Aplicación web para gestionar tours turísticos con reservas, pagos y administración",
    objetivos: [
      "Permitir a usuarios reservar tours online",
      "Gestionar pagos y confirmaciones",
      "Administrar inventario de tours",
      "Proporcionar dashboard de administración"
    ],
    funcionalidades: [
      "Sistema de autenticación de usuarios",
      "Catálogo de tours con filtros",
      "Sistema de reservas con calendario",
      "Procesamiento de pagos",
      "Dashboard administrativo",
      "Notificaciones por email/SMS"
    ],
    tecnologias: {
      frontend: ["React", "TypeScript", "Next.js", "Tailwind CSS"],
      backend: ["Node.js", "Express", "TypeScript"],
      database: ["PostgreSQL", "Redis"],
      infrastructure: ["Docker", "AWS", "Vercel"],
      testing: ["Jest", "Cypress", "Playwright"]
    },
    arquitectura: "Arquitectura de microservicios con API REST y frontend SPA"
  };

  try {
    await orquestador.ejecutarFlujoCompleto(datosProyecto);
    console.log('\n🎉 ¡Flujo ejecutado exitosamente!');
  } catch (error) {
    console.error('❌ Error ejecutando el flujo:', error);
  }
}

// Función para ejecutar con datos personalizados
async function ejecutarFlujoPersonalizado() {
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const pregunta = (query) => new Promise((resolve) => rl.question(query, resolve));

  console.log('🚀 Configurando nuevo proyecto...\n');

  const datosProyecto = {
    nombre: await pregunta('Nombre del proyecto: '),
    descripcion: await pregunta('Descripción del proyecto: '),
    objetivos: (await pregunta('Objetivos (separados por coma): ')).split(',').map(o => o.trim()),
    funcionalidades: (await pregunta('Funcionalidades (separadas por coma): ')).split(',').map(f => f.trim()),
    tecnologias: {
      frontend: (await pregunta('Tecnologías Frontend (separadas por coma): ')).split(',').map(t => t.trim()),
      backend: (await pregunta('Tecnologías Backend (separadas por coma): ')).split(',').map(t => t.trim()),
      database: (await pregunta('Base de Datos (separadas por coma): ')).split(',').map(t => t.trim()),
      infrastructure: (await pregunta('Infraestructura (separadas por coma): ')).split(',').map(t => t.trim())
    },
    arquitectura: await pregunta('Arquitectura del sistema: ')
  };

  rl.close();

  const orquestador = new OrquestadorFlujo();
  
  try {
    await orquestador.ejecutarFlujoCompleto(datosProyecto);
    console.log('\n🎉 ¡Flujo ejecutado exitosamente!');
  } catch (error) {
    console.error('❌ Error ejecutando el flujo:', error);
  }
}

// Función para mostrar ayuda
function mostrarAyuda() {
  console.log(`
🚀 Agente Orquestador - Flujo de Desarrollo Automatizado

Uso:
  node ejecutar-flujo.js --ejemplo          Ejecutar con proyecto de ejemplo
  node ejecutar-flujo.js --personalizado    Ejecutar con datos personalizados
  node ejecutar-flujo.js --ayuda            Mostrar esta ayuda

Descripción:
  Este sistema automatiza el flujo completo de desarrollo:
  1. Genera archivos de requisitos y diseño
  2. Busca repositorios oficiales de tecnologías
  3. Crea instrucciones específicas para DeepWiki
  4. Genera documentación completa del proyecto

Archivos generados:
  - requirements-[proyecto].md
  - design-[proyecto].md
  - repositorios-oficiales-[fecha].md
  - deepwiki-instructions-[proyecto].md
  - resumen-flujo.md

Ejemplo de proyecto incluido:
  Sistema de Gestión de Tours con React, Node.js, PostgreSQL
`);
}

// Exportar funciones
module.exports = {
  ejecutarFlujoEjemplo,
  ejecutarFlujoPersonalizado,
  mostrarAyuda
};

// Si se ejecuta directamente
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.includes('--ejemplo')) {
    ejecutarFlujoEjemplo();
  } else if (args.includes('--personalizado')) {
    ejecutarFlujoPersonalizado();
  } else if (args.includes('--ayuda') || args.includes('-h') || args.includes('--help')) {
    mostrarAyuda();
  } else {
    console.log('❌ Opción no válida. Usa --ayuda para ver las opciones disponibles.');
    mostrarAyuda();
  }
} 