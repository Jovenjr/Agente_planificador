const https = require('https');
const http = require('http');
const { URL } = require('url');

class PackageVersionsServer {
  constructor() {
    this.registryUrls = {
      npm: 'https://registry.npmjs.org',
      pypi: 'https://pypi.org/pypi',
      maven: 'https://search.maven.org/solrsearch/select',
      docker: 'https://registry.hub.docker.com/v2'
    };
    
    this.cache = new Map();
    this.cacheTimeout = 30 * 60 * 1000; // 30 minutos
  }

  // Obtener la última versión de un paquete
  async getLatestVersion(packageName, registry, constraints = {}) {
    const cacheKey = `${registry}:${packageName}`;
    
    // Verificar caché
    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey);
      if (Date.now() - cached.timestamp < this.cacheTimeout) {
        return this.applyConstraints(cached.version, constraints);
      }
    }

    let latestVersion;
    
    switch (registry) {
      case 'npm':
        latestVersion = await this.getNpmLatestVersion(packageName);
        break;
      case 'pypi':
        latestVersion = await this.getPypiLatestVersion(packageName);
        break;
      case 'maven':
        latestVersion = await this.getMavenLatestVersion(packageName);
        break;
      case 'docker':
        latestVersion = await this.getDockerLatestVersion(packageName);
        break;
      default:
        throw new Error(`Unsupported registry: ${registry}`);
    }

    // Guardar en caché
    this.cache.set(cacheKey, {
      version: latestVersion,
      timestamp: Date.now()
    });

    return this.applyConstraints(latestVersion, constraints);
  }

  // Obtener última versión de npm
  async getNpmLatestVersion(packageName) {
    const url = `${this.registryUrls.npm}/${encodeURIComponent(packageName)}`;
    
    try {
      const data = await this.makeHttpRequest(url);
      const packageInfo = JSON.parse(data);
      
      if (packageInfo['dist-tags'] && packageInfo['dist-tags'].latest) {
        return packageInfo['dist-tags'].latest;
      }
      
      // Si no hay dist-tags, usar la versión más alta
      if (packageInfo.versions) {
        const versions = Object.keys(packageInfo.versions);
        return this.getHighestVersion(versions);
      }
      
      throw new Error('No version information found');
    } catch (error) {
      throw new Error(`Failed to fetch npm package info: ${error.message}`);
    }
  }

  // Obtener última versión de PyPI
  async getPypiLatestVersion(packageName) {
    const url = `${this.registryUrls.pypi}/${encodeURIComponent(packageName)}/json`;
    
    try {
      const data = await this.makeHttpRequest(url);
      const packageInfo = JSON.parse(data);
      
      if (packageInfo.info && packageInfo.info.version) {
        return packageInfo.info.version;
      }
      
      throw new Error('No version information found');
    } catch (error) {
      throw new Error(`Failed to fetch PyPI package info: ${error.message}`);
    }
  }

  // Obtener última versión de Maven
  async getMavenLatestVersion(packageName) {
    // Para Maven, el packageName debe ser groupId:artifactId
    const url = `${this.registryUrls.maven}?q=g:${encodeURIComponent(packageName)}&rows=1&wt=json`;
    
    try {
      const data = await this.makeHttpRequest(url);
      const searchResult = JSON.parse(data);
      
      if (searchResult.response && searchResult.response.docs && searchResult.response.docs.length > 0) {
        return searchResult.response.docs[0].latestVersion || searchResult.response.docs[0].v;
      }
      
      throw new Error('No version information found');
    } catch (error) {
      throw new Error(`Failed to fetch Maven package info: ${error.message}`);
    }
  }

  // Obtener última versión de Docker
  async getDockerLatestVersion(imageName) {
    // Normalizar nombre de imagen para Docker Hub
    let normalizedName = imageName;
    if (!imageName.includes('/')) {
      // Si no tiene namespace, usar 'library/' como prefijo
      normalizedName = `library/${imageName}`;
    }
    
    const url = `${this.registryUrls.docker}/repositories/${encodeURIComponent(normalizedName)}/tags?page_size=100`;
    
    try {
      const data = await this.makeHttpRequest(url);
      const tagsInfo = JSON.parse(data);
      
      if (tagsInfo.results && tagsInfo.results.length > 0) {
        // Buscar la versión más reciente (excluyendo 'latest')
        const versions = tagsInfo.results
          .filter(tag => tag.name !== 'latest')
          .map(tag => tag.name)
          .filter(name => this.isValidVersion(name));
        
        return this.getHighestVersion(versions);
      }
      
      throw new Error('No version information found');
    } catch (error) {
      throw new Error(`Failed to fetch Docker image info: ${error.message}`);
    }
  }

  // Hacer petición HTTP
  makeHttpRequest(url) {
    return new Promise((resolve, reject) => {
      const urlObj = new URL(url);
      const options = {
        hostname: urlObj.hostname,
        port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
        path: urlObj.pathname + urlObj.search,
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'MCP-PackageVersions/1.0.0'
        }
      };

      const client = urlObj.protocol === 'https:' ? https : http;
      
      const req = client.request(options, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(data);
          } else {
            reject(new Error(`HTTP ${res.statusCode}: ${res.statusMessage}`));
          }
        });
      });
      
      req.on('error', (error) => {
        reject(error);
      });
      
      req.setTimeout(30000, () => {
        req.destroy();
        reject(new Error('Request timeout'));
      });
      
      req.end();
    });
  }

  // Aplicar restricciones de versión
  applyConstraints(version, constraints) {
    if (!constraints || !constraints.majorVersion) {
      return version;
    }

    const [major, minor, patch] = this.parseVersion(version);
    const targetMajor = constraints.majorVersion;

    if (major > targetMajor) {
      // En una implementación completa, aquí buscaríamos la versión más alta
      // dentro del major version especificado
      return `${targetMajor}.999.999`; // Placeholder
    }

    return version;
  }

  // Limpiar versión
  cleanVersion(version) {
    if (!version) return '';
    
    // Remover prefijos como ^, ~, >=, etc.
    return version.replace(/^[\^~>=<]+/, '');
  }

  // Parsear versión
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

  // Obtener versión más alta
  getHighestVersion(versions) {
    if (!versions || versions.length === 0) {
      return 'unknown';
    }

    return versions.reduce((highest, current) => {
      const [hMajor, hMinor, hPatch] = this.parseVersion(highest);
      const [cMajor, cMinor, cPatch] = this.parseVersion(current);
      
      if (cMajor > hMajor) return current;
      if (cMajor < hMajor) return highest;
      if (cMinor > hMinor) return current;
      if (cMinor < hMinor) return highest;
      if (cPatch > hPatch) return current;
      return highest;
    });
  }

  // Validar si es una versión válida
  isValidVersion(version) {
    return /^\d+\.\d+\.\d+/.test(version);
  }

  // Ejecutar la herramienta
  async execute(args) {
    const { dependencies, registry = 'npm', constraints = {} } = args;
    
    console.error(`🔍 Checking ${registry} package versions...`);
    
    const results = [];
    
    for (const [packageName, currentVersion] of Object.entries(dependencies)) {
      // Verificar si el paquete debe ser excluido
      if (constraints[packageName]?.excludePackage) {
        results.push({
          name: packageName,
          currentVersion: this.cleanVersion(currentVersion),
          latestVersion: 'skipped',
          registry: registry,
          skipped: true,
          skipReason: 'Package excluded by constraints'
        });
        continue;
      }

      try {
        const latestVersion = await this.getLatestVersion(packageName, registry, constraints[packageName]);
        
        results.push({
          name: packageName,
          currentVersion: this.cleanVersion(currentVersion),
          latestVersion: latestVersion,
          registry: registry,
          skipped: false
        });
      } catch (error) {
        console.error(`❌ Error checking ${packageName}:`, error.message);
        results.push({
          name: packageName,
          currentVersion: this.cleanVersion(currentVersion),
          latestVersion: 'unknown',
          registry: registry,
          skipped: true,
          skipReason: `Failed to fetch package info: ${error.message}`
        });
      }
    }

    // Ordenar resultados por nombre
    results.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(results, null, 2)
        }
      ]
    };
  }
}

// Servidor MCP simple que implementa el protocolo básico
class SimpleMCPServer {
  constructor() {
    this.packageVersions = new PackageVersionsServer();
    this.requestId = 0;
  }

  // Enviar respuesta MCP
  sendResponse(id, result, error = null) {
    const response = {
      jsonrpc: '2.0',
      id: id
    };

    if (error) {
      response.error = error;
    } else {
      response.result = result;
    }

    console.log(JSON.stringify(response));
  }

  // Manejar petición MCP
  async handleRequest(request) {
    try {
      const { method, params, id } = request;

      switch (method) {
        case 'initialize':
          this.sendResponse(id, {
            server: {
              name: 'package-versions-server',
              version: '1.0.0'
            },
            capabilities: {
              tools: {}
            }
          });
          break;

        case 'tools/list':
          this.sendResponse(id, {
            tools: [
              {
                name: 'check_package_versions',
                description: 'Check latest stable versions for packages from various registries (npm, PyPI, Maven, Docker)',
                inputSchema: {
                  type: 'object',
                  properties: {
                    dependencies: {
                      type: 'object',
                      description: 'Dependencies object from package.json, requirements.txt, pom.xml, etc.',
                      additionalProperties: {
                        type: 'string'
                      }
                    },
                    registry: {
                      type: 'string',
                      description: 'Package registry to check (npm, pypi, maven, docker)',
                      enum: ['npm', 'pypi', 'maven', 'docker'],
                      default: 'npm'
                    },
                    constraints: {
                      type: 'object',
                      description: 'Optional constraints for specific packages',
                      additionalProperties: {
                        type: 'object',
                        properties: {
                          majorVersion: {
                            type: 'number',
                            description: 'Maximum major version to consider'
                          },
                          excludePackage: {
                            type: 'boolean',
                            description: 'Whether to exclude this package from updates'
                          }
                        }
                      }
                    }
                  },
                  required: ['dependencies']
                }
              }
            ]
          });
          break;

        case 'tools/call':
          const { name, arguments: args } = params;
          if (name === 'check_package_versions') {
            const result = await this.packageVersions.execute(args);
            this.sendResponse(id, result);
          } else {
            this.sendResponse(id, null, {
              code: -32601,
              message: `Method not found: ${name}`
            });
          }
          break;

        default:
          this.sendResponse(id, null, {
            code: -32601,
            message: `Method not found: ${method}`
          });
      }
    } catch (error) {
      this.sendResponse(request.id, null, {
        code: -32603,
        message: error.message
      });
    }
  }

  // Iniciar servidor MCP
  start() {
    console.error('🚀 Package Versions MCP Server started');
    console.error('📦 Available registries: npm, pypi, maven, docker');

    // Leer desde stdin
    process.stdin.setEncoding('utf8');
    let buffer = '';

    process.stdin.on('data', (chunk) => {
      buffer += chunk;
      
      // Buscar líneas completas
      const lines = buffer.split('\n');
      buffer = lines.pop(); // Mantener la línea incompleta en el buffer
      
      for (const line of lines) {
        if (line.trim()) {
          try {
            const request = JSON.parse(line);
            this.handleRequest(request);
          } catch (error) {
            console.error('Error parsing request:', error.message);
          }
        }
      }
    });

    process.stdin.on('end', () => {
      console.error('Server shutting down');
    });
  }
}

// Iniciar servidor si se ejecuta directamente
if (require.main === module) {
  const server = new SimpleMCPServer();
  server.start();
}

module.exports = {
  PackageVersionsServer,
  SimpleMCPServer
}; 