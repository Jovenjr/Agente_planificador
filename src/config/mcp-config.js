// Configuración para herramientas MCP (Model Context Protocol)
// Este archivo centraliza la configuración de todas las herramientas MCP disponibles
// Integración real con SDK de Vercel AI

const { experimental_createMCPClient } = require('ai');
const { Experimental_StdioMCPTransport } = require('ai/mcp-stdio');

const MCP_CONFIG = {
  // Configuración de Context7 - STDIO (según DeepWiki: usar node directamente)
  context7: {
    enabled: true, // Habilitado - es fundamental para obtener repositorios
    transport: {
      type: 'stdio',
      command: 'node',
      args: ['node_modules/@upstash/context7-mcp/dist/index.js'],
      env: {
        DEFAULT_MINIMUM_TOKENS: '10000'
      }
    },
    maxTokens: 10000,
    defaultTopics: ['Getting Started', 'API Reference', 'Examples', 'Best Practices'],
    cacheTimeout: 3600000, // 1 hora en ms
  },

  // Configuración de DeepWiki - SSE
  deepwiki: {
    enabled: true,
    transport: {
      type: 'sse',
      url: 'https://mcp.deepwiki.com/sse'
    },
    maxQuestionsPerSession: 10,
    defaultRepoFormat: 'owner/repo',
    supportedRepos: [
      'facebook/react',
      'vercel/next.js',
      'microsoft/TypeScript',
      'tailwindlabs/tailwindcss',
      'nodejs/node',
      'expressjs/express',
      'postgres/postgres',
      'redis/redis',
      'microsoft/playwright',
      'facebook/jest'
    ]
  },

  // Configuración de Package Versions - Nuevo servidor MCP
  packageVersions: {
    enabled: true,
    transport: {
      type: 'stdio',
      command: 'node',
      args: ['src/mcp/package-versions-server.js'],
      env: {
        NODE_ENV: 'production'
      }
    },
    supportedRegistries: ['npm', 'pypi', 'maven', 'docker'],
    cacheTimeout: 1800000, // 30 minutos en ms
    maxConcurrentRequests: 10
  },

  // Configuración de herramientas adicionales (deshabilitadas por ahora)
  youtube: {
    enabled: false,
    maxResults: 25,
    supportedLanguages: ['es', 'en'],
    maxComments: 50
  },

  tts: {
    enabled: false,
    defaultVoice: 'default',
    defaultSpeed: 1.0
  },

  development: {
    restaurant: {
      enabled: false,
      apiEndpoint: 'http://localhost:3001'
    },
    medical: {
      enabled: false,
      apiEndpoint: 'http://localhost:3002'
    }
  }
};

// Clase para gestionar las herramientas MCP con clientes reales
class MCPManager {
  constructor() {
    this.config = MCP_CONFIG;
    this.clients = {};
    this.availableTools = {};
    this.initialized = false;
  }

  // Inicializar clientes MCP reales
  async initializeClients() {
    if (this.initialized) return;

    console.log('🔧 Inicializando clientes MCP reales...');

    try {
      // Inicializar Context7 (STDIO)
      if (this.config.context7.enabled) {
        console.log('📚 Conectando a Context7 (STDIO)...');
        console.log(`🔧 Ejecutando: ${this.config.context7.transport.command} ${this.config.context7.transport.args.join(' ')}`);
        
        try {
          // Crear transporte STDIO usando node directamente (solución de DeepWiki)
          const stdioTransport = new Experimental_StdioMCPTransport({
            command: this.config.context7.transport.command,
            args: this.config.context7.transport.args,
            env: {
              // Usar variables de entorno esenciales
              ...process.env,
              ...this.config.context7.transport.env
            }
          });
          
          this.clients.context7 = await experimental_createMCPClient({
            transport: stdioTransport
          });
          this.availableTools.context7 = await this.clients.context7.tools();
          console.log('✅ Context7 conectado');
        } catch (error) {
          console.error('❌ Error específico de Context7:', error.message);
          console.log('⚠️ Continuando sin Context7...');
        }
      }

      // Inicializar DeepWiki (SSE)
      if (this.config.deepwiki.enabled) {
        console.log('🔍 Conectando a DeepWiki (SSE)...');
        this.clients.deepwiki = await experimental_createMCPClient({
          name: 'deepwiki-client',
          transport: {
            type: 'sse',
            url: this.config.deepwiki.transport.url,
            headers: {
              'User-Agent': 'Agente-Orquestador-MCP-Client/1.0'
            }
          }
        });
        this.availableTools.deepwiki = await this.clients.deepwiki.tools();
        console.log('✅ DeepWiki conectado');
      }

      // Inicializar Package Versions (STDIO)
      if (this.config.packageVersions.enabled) {
        console.log('📦 Conectando a Package Versions (STDIO)...');
        console.log(`🔧 Ejecutando: ${this.config.packageVersions.transport.command} ${this.config.packageVersions.transport.args.join(' ')}`);
        
        try {
          const stdioTransport = new Experimental_StdioMCPTransport({
            command: this.config.packageVersions.transport.command,
            args: this.config.packageVersions.transport.args,
            env: {
              ...process.env,
              ...this.config.packageVersions.transport.env
            }
          });
          
          this.clients.packageVersions = await experimental_createMCPClient({
            transport: stdioTransport
          });
          this.availableTools.packageVersions = await this.clients.packageVersions.tools();
          console.log('✅ Package Versions conectado');
        } catch (error) {
          console.error('❌ Error específico de Package Versions:', error.message);
          console.log('⚠️ Continuando sin Package Versions...');
        }
      }

      this.initialized = true;
      console.log('🎉 Todos los clientes MCP inicializados correctamente');

    } catch (error) {
      console.error('❌ Error inicializando clientes MCP:', error);
      throw error;
    }
  }

  // Obtener cliente específico
  getClient(toolName) {
    if (!this.initialized) {
      throw new Error('MCPManager no ha sido inicializado. Llama a initializeClients() primero.');
    }
    return this.clients[toolName] || null;
  }

  // Obtener herramientas de un cliente específico
  getClientTools(toolName) {
    if (!this.initialized) {
      throw new Error('MCPManager no ha sido inicializado. Llama a initializeClients() primero.');
    }
    return this.availableTools[toolName] || {};
  }

  // Obtener todas las herramientas disponibles
  getAllTools() {
    if (!this.initialized) {
      throw new Error('MCPManager no ha sido inicializado. Llama a initializeClients() primero.');
    }
    
    const allTools = {};
    Object.keys(this.availableTools).forEach(clientName => {
      Object.assign(allTools, this.availableTools[clientName]);
    });
    return allTools;
  }

  // Detectar herramientas MCP disponibles (método legacy actualizado)
  detectAvailableTools() {
    const tools = {
      context7: this.config.context7.enabled && !!this.clients.context7,
      deepwiki: this.config.deepwiki.enabled && !!this.clients.deepwiki,
      packageVersions: this.config.packageVersions.enabled && !!this.clients.packageVersions,
      youtube: false,
      tts: false,
      restaurant: false,
      medical: false
    };

    return tools;
  }

  // Cerrar todas las conexiones
  async closeAll() {
    console.log('🔌 Cerrando conexiones MCP...');
    
    for (const [name, client] of Object.entries(this.clients)) {
      try {
        if (client && typeof client.close === 'function') {
          await client.close();
          console.log(`✅ Conexión ${name} cerrada`);
        }
      } catch (error) {
        console.error(`❌ Error cerrando conexión ${name}:`, error.message);
      }
    }
    
    this.clients = {};
    this.availableTools = {};
    this.initialized = false;
  }

  // Método específico para verificar versiones de paquetes
  async checkPackageVersions(dependencies, registry = 'npm', constraints = {}) {
    if (!this.clients.packageVersions) {
      throw new Error('Package Versions MCP no está disponible');
    }

    try {
      const result = await this.clients.packageVersions.callTool('check_package_versions', {
        dependencies,
        registry,
        constraints
      });

      return result;
    } catch (error) {
      console.error('❌ Error verificando versiones de paquetes:', error.message);
      throw error;
    }
  }

  // Método para obtener información de repositorios (Context7)
  async getRepositoryInfo(libraryName) {
    if (!this.clients.context7) {
      throw new Error('Context7 MCP no está disponible');
    }

    try {
      const result = await this.clients.context7.callTool('mcp_context7_resolve-library-id', {
        libraryName
      });

      return result;
    } catch (error) {
      console.error('❌ Error obteniendo información de repositorio:', error.message);
      throw error;
    }
  }

  // Método para buscar en DeepWiki
  async searchDeepWiki(repo, question) {
    if (!this.clients.deepwiki) {
      throw new Error('DeepWiki MCP no está disponible');
    }

    try {
      const result = await this.clients.deepwiki.callTool('mcp_deepwiki_ask_question', {
        repo,
        question
      });

      return result;
    } catch (error) {
      console.error('❌ Error buscando en DeepWiki:', error.message);
      throw error;
    }
  }
}

// Instancia singleton del MCPManager
const mcpManager = new MCPManager();

// Helpers para uso directo
const MCPHelpers = {
  // Inicializar todos los clientes MCP
  async initialize() {
    return await mcpManager.initializeClients();
  },

  // Obtener el manager
  getManager() {
    return mcpManager;
  },

  // Verificar versiones de paquetes
  async checkPackageVersions(dependencies, registry = 'npm', constraints = {}) {
    return await mcpManager.checkPackageVersions(dependencies, registry, constraints);
  },

  // Obtener información de repositorios
  async getRepositoryInfo(libraryName) {
    return await mcpManager.getRepositoryInfo(libraryName);
  },

  // Buscar en DeepWiki
  async searchDeepWiki(repo, question) {
    return await mcpManager.searchDeepWiki(repo, question);
  },

  // Detectar herramientas disponibles
  detectAvailableTools() {
    return mcpManager.detectAvailableTools();
  },

  // Cerrar todas las conexiones
  async closeAll() {
    return await mcpManager.closeAll();
  }
};

module.exports = {
  MCP_CONFIG,
  MCPManager,
  MCPHelpers
};

// Ejemplo de uso:
/*
const { MCPManager, MCPHelpers } = require('./mcp-config');

const manager = new MCPManager();

// Verificar herramientas disponibles
console.log('Herramientas disponibles:', manager.listAvailableTools());

// Generar reporte
const report = manager.generateToolsReport();
console.log('Reporte de herramientas:', report);

// Usar helpers
const library = await MCPHelpers.resolveLibrary('React');
const answer = await MCPHelpers.askDeepWikiQuestion('facebook/react', 'How to create a component?');
*/ 