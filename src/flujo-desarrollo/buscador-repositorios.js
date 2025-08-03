const fs = require('fs').promises;

class BuscadorRepositorios {
  constructor() {
    this.repositoriosEncontrados = [];
    this.tecnologiasComunes = {
      frontend: ['React', 'Vue.js', 'Angular', 'Next.js', 'Nuxt.js', 'Svelte', 'TypeScript'],
      backend: ['Node.js', 'Express', 'FastAPI', 'Django', 'Spring Boot', 'Laravel', 'ASP.NET'],
      database: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'SQLite', 'MariaDB'],
      infrastructure: ['Docker', 'Kubernetes', 'AWS', 'Azure', 'Google Cloud', 'Vercel', 'Netlify'],
      testing: ['Jest', 'Cypress', 'Playwright', 'Vitest', 'Mocha', 'Chai'],
      tools: ['Webpack', 'Vite', 'Babel', 'ESLint', 'Prettier', 'Git']
    };
  }

  async buscarRepositoriosTecnologia(nombreTecnologia) {
    try {
      console.log(`🔍 Buscando repositorios para: ${nombreTecnologia}`);
      
      // Mapeo de tecnologías a sus repositorios reales
      const repositoriosGitHub = this.getGitHubRepository(nombreTecnologia);
      const context7LibraryId = this.getContext7LibraryId(nombreTecnologia);
      
      const repositorioEncontrado = {
        nombre: nombreTecnologia,
        repositorios: [{
          titulo: `${nombreTecnologia} - Documentación Oficial`,
          // Context7 Library ID para documentación
          context7LibraryId: context7LibraryId,
          // GitHub repository para DeepWiki
          githubRepository: repositoriosGitHub,
          descripcion: `Documentación oficial de ${nombreTecnologia}`,
          confianza: 9,
          snippets: 1500,
          // URLs de referencia
          documentationUrl: this.getDocumentationUrl(nombreTecnologia),
          githubUrl: `https://github.com/${repositoriosGitHub}`
        }]
      };
      
      this.repositoriosEncontrados.push(repositorioEncontrado);
      return repositorioEncontrado;
      
    } catch (error) {
      console.error(`❌ Error buscando ${nombreTecnologia}:`, error.message);
      return null;
    }
  }

  // Mapeo de tecnologías a repositorios GitHub reales
  getGitHubRepository(tecnologia) {
    const gitHubMapping = {
      'React': 'facebook/react',
      'TypeScript': 'microsoft/TypeScript',
      'Next.js': 'vercel/next.js',
      'Tailwind CSS': 'tailwindlabs/tailwindcss',
      'Node.js': 'nodejs/node',
      'Express': 'expressjs/express',
      'PostgreSQL': 'postgres/postgres',
      'Redis': 'redis/redis',
      'Docker': 'docker/docs',
      'AWS': 'aws/aws-cli',
      'Vercel': 'vercel/vercel',
      'Jest': 'jestjs/jest',
      'Cypress': 'cypress-io/cypress',
      'Playwright': 'microsoft/playwright',
      'Vue.js': 'vuejs/core',
      'Angular': 'angular/angular',
      'Svelte': 'sveltejs/svelte',
      'FastAPI': 'tiangolo/fastapi',
      'Django': 'django/django',
      'Spring Boot': 'spring-projects/spring-boot',
      'Laravel': 'laravel/framework',
      'MongoDB': 'mongodb/mongo',
      'MySQL': 'mysql/mysql-server',
      'Kubernetes': 'kubernetes/kubernetes',
      'Azure': 'Azure/azure-cli',
      'Google Cloud': 'GoogleCloudPlatform/gcloud-cli'
    };
    
    return gitHubMapping[tecnologia] || `${tecnologia.toLowerCase().replace(/\s+/g, '-')}/docs`;
  }

  // Mapeo de tecnologías a Context7 Library IDs
  getContext7LibraryId(tecnologia) {
    const context7Mapping = {
      'React': '/facebook/react',
      'TypeScript': '/microsoft/typescript',
      'Next.js': '/vercel/next.js',
      'Tailwind CSS': '/tailwindlabs/tailwindcss',
      'Node.js': '/nodejs/node',
      'Express': '/expressjs/express',
      'PostgreSQL': '/postgresql/postgresql',
      'Redis': '/redis/redis',
      'Docker': '/docker/docker',
      'AWS': '/aws/aws-sdk',
      'Vercel': '/vercel/vercel',
      'Jest': '/jestjs/jest',
      'Cypress': '/cypress-io/cypress',
      'Playwright': '/microsoft/playwright',
      'Vue.js': '/vuejs/vue',
      'Angular': '/angular/angular',
      'Svelte': '/sveltejs/svelte',
      'FastAPI': '/tiangolo/fastapi',
      'Django': '/django/django',
      'Spring Boot': '/spring-projects/spring-boot',
      'Laravel': '/laravel/framework',
      'MongoDB': '/mongodb/mongodb',
      'MySQL': '/mysql/mysql',
      'Kubernetes': '/kubernetes/kubernetes',
      'Azure': '/microsoft/azure',
      'Google Cloud': '/google/cloud'
    };
    
    return context7Mapping[tecnologia] || `/${tecnologia.toLowerCase().replace(/\s+/g, '-')}/docs`;
  }

  // URLs de documentación oficial
  getDocumentationUrl(tecnologia) {
    const docUrls = {
      'React': 'https://react.dev',
      'TypeScript': 'https://www.typescriptlang.org',
      'Next.js': 'https://nextjs.org/docs',
      'Tailwind CSS': 'https://tailwindcss.com/docs',
      'Node.js': 'https://nodejs.org/docs',
      'Express': 'https://expressjs.com',
      'PostgreSQL': 'https://www.postgresql.org/docs',
      'Redis': 'https://redis.io/docs',
      'Docker': 'https://docs.docker.com',
      'AWS': 'https://docs.aws.amazon.com',
      'Vercel': 'https://vercel.com/docs',
      'Jest': 'https://jestjs.io/docs',
      'Cypress': 'https://docs.cypress.io',
      'Playwright': 'https://playwright.dev'
    };
    
    return docUrls[tecnologia] || `https://${tecnologia.toLowerCase().replace(/\s+/g, '-')}.org`;
  }

  async buscarRepositoriosPorCategoria(categoria) {
    const tecnologias = this.tecnologiasComunes[categoria] || [];
    const resultados = [];
    
    for (const tecnologia of tecnologias) {
      const resultado = await this.buscarRepositoriosTecnologia(tecnologia);
      if (resultado) {
        resultados.push(resultado);
      }
    }
    
    return resultados;
  }

  async obtenerDocumentacionRepositorio(libraryId, tokens = 3000) {
    try {
      console.log(`📚 Obteniendo documentación para: ${libraryId}`);
      
      // Simular obtención de documentación
      const docs = {
        libraryId: libraryId,
        contenido: `Documentación de ${libraryId} (${tokens} tokens)`,
        timestamp: new Date().toISOString()
      };
      
      return docs;
    } catch (error) {
      console.error(`❌ Error obteniendo documentación para ${libraryId}:`, error.message);
      return null;
    }
  }

  async generarReporteRepositorios() {
    const fecha = new Date().toISOString().split('T')[0];
    
    let contenido = `# Repositorios Oficiales Encontrados

**Fecha de búsqueda:** ${fecha}
**Total de tecnologías encontradas:** ${this.repositoriosEncontrados.length}

## Resumen de Repositorios

`;

    for (const tecnologia of this.repositoriosEncontrados) {
      contenido += `### ${tecnologia.nombre}\n\n`;
      
      for (const repo of tecnologia.repositorios) {
        contenido += `#### ${repo.titulo}\n`;
        contenido += `- **Context7 Library ID:** \`${repo.context7LibraryId}\`\n`;
        contenido += `- **GitHub Repository:** \`${repo.githubRepository}\`\n`;
        contenido += `- **Descripción:** ${repo.descripcion}\n`;
        contenido += `- **Puntuación de Confianza:** ${repo.confianza}/10\n`;
        contenido += `- **Snippets de Código:** ${repo.snippets}\n`;
        contenido += `- **Documentación Oficial:** ${repo.documentationUrl}\n`;
        contenido += `- **GitHub URL:** ${repo.githubUrl}\n\n`;
      }
    }

    contenido += `## Instrucciones para uso con MCP Tools

### 🔍 Context7 - Para documentación específica

Usa los **Context7 Library IDs** para obtener documentación actualizada:

\`\`\`
Ejemplo: Context7 Library ID "/facebook/react"
- Úsalo para obtener documentación técnica específica
- Ideal para APIs, configuración y guías oficiales
\`\`\`

### 🏗️ DeepWiki - Para análisis de código en repositorios

Usa los **GitHub Repositories** para análisis de código y ejemplos:

\`\`\`
Ejemplo: GitHub Repository "facebook/react"
- Úsalo para análisis de código fuente
- Ideal para entender implementaciones y patrones
- Perfecto para ejemplos prácticos
\`\`\`

### 📚 Flujo recomendado:

1. **Context7 primero** - Obtén documentación oficial
2. **DeepWiki después** - Analiza código y ejemplos
3. **Combina ambos** - Documentación + implementación práctica

### Ejemplo completo de uso:

\`\`\`
# Paso 1: Obtener documentación con Context7
Library ID: "/facebook/react"
Pregunta: "¿Cuál es la API oficial para hooks en React?"

# Paso 2: Analizar código con DeepWiki  
GitHub Repo: "facebook/react"
Pregunta: "¿Cómo está implementado useState en el código fuente?"

# Paso 3: Combinar conocimiento
Usar documentación oficial + análisis de código para implementación
\`\`\`

---
**Generado automáticamente por el flujo de desarrollo**
`;

    const nombreArchivo = `repositorios-oficiales-${fecha}.md`;
    await fs.writeFile(nombreArchivo, contenido);
    
    return nombreArchivo;
  }
}

module.exports = BuscadorRepositorios; 