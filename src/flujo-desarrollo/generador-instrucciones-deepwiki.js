const fs = require('fs').promises;

class GeneradorInstruccionesDeepWiki {
  constructor() {
    this.templateInstrucciones = `# Instrucciones para DeepWiki - {{NOMBRE_PROYECTO}}

## Contexto del Proyecto

**Proyecto:** {{NOMBRE_PROYECTO}}
**Fecha de creación:** {{FECHA}}
**Estado:** En desarrollo

## Repositorios Oficiales Disponibles

{{REPOSITORIOS_DISPONIBLES}}

## Guía de Uso con DeepWiki

### 1. Antes de Hacer Preguntas

1. **Revisa los requisitos** en \`requirements-{{NOMBRE_PROYECTO}}.md\`
2. **Consulta el diseño** en \`design-{{NOMBRE_PROYECTO}}.md\`
3. **Identifica la tecnología** específica que necesitas implementar

### 2. Formato de Preguntas Recomendado

#### Para Context7 (Documentación):
\`\`\`
Pregunta: "{{TU_PREGUNTA_ESPECIFICA}}"

Contexto: Estoy implementando {{FUNCIONALIDAD_ESPECIFICA}} para el proyecto {{NOMBRE_PROYECTO}}.

Context7 Library ID: {{CONTEXT7_LIBRARY_ID}}
\`\`\`

#### Para DeepWiki (Análisis de Código):
\`\`\`
Pregunta: "{{TU_PREGUNTA_ESPECIFICA}}"

Contexto: Estoy implementando {{FUNCIONALIDAD_ESPECIFICA}} para el proyecto {{NOMBRE_PROYECTO}}.

GitHub Repository: {{GITHUB_REPOSITORY}}
\`\`\`

### 3. Ejemplos de Preguntas por Tecnología

{{EJEMPLOS_PREGUNTAS}}

### 4. Flujo de Implementación

1. **Setup inicial** - Usar repositorios de configuración
2. **Componentes base** - Usar repositorios de UI/framework
3. **Lógica de negocio** - Usar repositorios de backend
4. **Testing** - Usar repositorios de testing
5. **Despliegue** - Usar repositorios de infraestructura

### 5. Mejores Prácticas

- **Siempre especifica el contexto** del proyecto
- **Menciona la versión** de la tecnología si es relevante
- **Pide ejemplos de código** cuando sea necesario
- **Solicita mejores prácticas** para tu caso específico
- **Pregunta sobre testing** para cada implementación

### 6. Troubleshooting

Si encuentras problemas:
1. Verifica que estés usando el repositorio correcto
2. Revisa la documentación oficial
3. Consulta ejemplos de implementación
4. Pregunta sobre errores específicos

---
**Nota:** Estas instrucciones son específicas para el proyecto {{NOMBRE_PROYECTO}}.
`;
  }

  async generarInstrucciones(nombreProyecto, repositorios, ejemplosPreguntas) {
    const fecha = new Date().toISOString().split('T')[0];
    
    // Formatear repositorios
    let repositoriosFormateados = '';
    for (const repo of repositorios) {
      repositoriosFormateados += `### ${repo.nombre}\n`;
      for (const r of repo.repositorios) {
        repositoriosFormateados += `#### ${r.titulo}\n`;
        repositoriosFormateados += `- **Context7 Library ID:** \`${r.context7LibraryId}\`\n`;
        repositoriosFormateados += `- **GitHub Repository:** \`${r.githubRepository}\`\n`;
        repositoriosFormateados += `- **Documentación:** ${r.documentationUrl}\n`;
        repositoriosFormateados += `- **GitHub URL:** ${r.githubUrl}\n\n`;
      }
      repositoriosFormateados += '\n';
    }

    // Formatear ejemplos de preguntas
    let ejemplosFormateados = '';
    for (const [tecnologia, preguntas] of Object.entries(ejemplosPreguntas)) {
      ejemplosFormateados += `#### ${tecnologia}\n`;
      for (const pregunta of preguntas) {
        ejemplosFormateados += `- ${pregunta}\n`;
      }
      ejemplosFormateados += '\n';
    }

    let contenido = this.templateInstrucciones
      .replace(/{{NOMBRE_PROYECTO}}/g, nombreProyecto)
      .replace(/{{FECHA}}/g, fecha)
      .replace(/{{REPOSITORIOS_DISPONIBLES}}/g, repositoriosFormateados)
      .replace(/{{EJEMPLOS_PREGUNTAS}}/g, ejemplosFormateados);

    const nombreArchivo = `deepwiki-instructions-${nombreProyecto.toLowerCase().replace(/\s+/g, '-')}.md`;
    await fs.writeFile(nombreArchivo, contenido);
    
    return nombreArchivo;
  }

  generarEjemplosPreguntas() {
    return {
      'React': [
        '**Context7:** ¿Cuál es la API oficial para useState hook? (Library ID: /facebook/react)',
        '**DeepWiki:** ¿Cómo está implementado el componente Button en el repo? (GitHub: facebook/react)',
        '**Context7:** ¿Cuáles son las mejores prácticas para performance? (Library ID: /facebook/react)',
        '**DeepWiki:** ¿Cómo manejan el estado en los ejemplos del repo? (GitHub: facebook/react)'
      ],
      'TypeScript': [
        '**Context7:** ¿Cómo configurar tipos para interfaces? (Library ID: /microsoft/typescript)',
        '**DeepWiki:** ¿Cómo implementan tipos genéricos en el código? (GitHub: microsoft/TypeScript)',
        '**Context7:** ¿Cuál es la sintaxis para decoradores? (Library ID: /microsoft/typescript)',
        '**DeepWiki:** ¿Cómo organizan los tipos en archivos grandes? (GitHub: microsoft/TypeScript)'
      ],
      'Next.js': [
        '**Context7:** ¿Cómo configurar API routes? (Library ID: /vercel/next.js)',
        '**DeepWiki:** ¿Cómo implementan SSR en ejemplos reales? (GitHub: vercel/next.js)',
        '**Context7:** ¿Cuál es la configuración para middleware? (Library ID: /vercel/next.js)',
        '**DeepWiki:** ¿Cómo optimizan las imágenes en el código? (GitHub: vercel/next.js)'
      ],
      'Node.js': [
        '**Context7:** ¿Cómo configurar un servidor HTTP? (Library ID: /nodejs/node)',
        '**DeepWiki:** ¿Cómo manejan errores en módulos internos? (GitHub: nodejs/node)',
        '**Context7:** ¿Cuál es la API para streams? (Library ID: /nodejs/node)',
        '**DeepWiki:** ¿Cómo implementan el sistema de módulos? (GitHub: nodejs/node)'
      ]
    };
  }
}

module.exports = GeneradorInstruccionesDeepWiki; 