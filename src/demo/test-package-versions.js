const { MCPHelpers } = require('../config/mcp-config');

async function testPackageVersions() {
  console.log('🧪 PROBANDO SERVIDOR MCP DE VERSIONES DE PAQUETES');
  console.log('='.repeat(60));

  try {
    // Inicializar MCP
    console.log('🔧 Inicializando MCP...');
    await MCPHelpers.initialize();
    
    // Verificar herramientas disponibles
    const availableTools = MCPHelpers.detectAvailableTools();
    console.log('📋 Herramientas disponibles:', availableTools);

    if (!availableTools.packageVersions) {
      console.log('❌ Package Versions MCP no está disponible');
      return;
    }

    console.log('✅ Package Versions MCP está disponible');

    // Probar con dependencias de npm
    console.log('\n📦 Probando con dependencias npm...');
    const npmDependencies = {
      'express': '^4.18.2',
      'react': '^18.2.0',
      'typescript': '~5.0.0',
      'jest': '^29.0.0'
    };

    const npmResult = await MCPHelpers.checkPackageVersions(npmDependencies, 'npm');
    console.log('📊 Resultados npm:');
    console.log(JSON.stringify(npmResult, null, 2));

    // Probar con restricciones
    console.log('\n🔒 Probando con restricciones...');
    const constraints = {
      'react': {
        majorVersion: 18,
        excludePackage: false
      },
      'typescript': {
        majorVersion: 5,
        excludePackage: false
      }
    };

    const constrainedResult = await MCPHelpers.checkPackageVersions(
      npmDependencies, 
      'npm', 
      constraints
    );
    console.log('📊 Resultados con restricciones:');
    console.log(JSON.stringify(constrainedResult, null, 2));

    // Probar con dependencias de Python (PyPI)
    console.log('\n🐍 Probando con dependencias PyPI...');
    const pypiDependencies = {
      'requests': '2.28.0',
      'flask': '2.2.0',
      'pandas': '1.5.0'
    };

    try {
      const pypiResult = await MCPHelpers.checkPackageVersions(pypiDependencies, 'pypi');
      console.log('📊 Resultados PyPI:');
      console.log(JSON.stringify(pypiResult, null, 2));
    } catch (error) {
      console.log('⚠️ Error con PyPI:', error.message);
    }

    // Probar con imágenes de Docker
    console.log('\n🐳 Probando con imágenes Docker...');
    const dockerDependencies = {
      'node': '18-alpine',
      'python': '3.11-slim',
      'postgres': '14-alpine'
    };

    try {
      const dockerResult = await MCPHelpers.checkPackageVersions(dockerDependencies, 'docker');
      console.log('📊 Resultados Docker:');
      console.log(JSON.stringify(dockerResult, null, 2));
    } catch (error) {
      console.log('⚠️ Error con Docker:', error.message);
    }

    // Generar reporte de actualizaciones
    console.log('\n📈 GENERANDO REPORTE DE ACTUALIZACIONES');
    console.log('='.repeat(60));

    const allResults = [npmResult, constrainedResult];
    const updateReport = generateUpdateReport(allResults);
    
    console.log('📊 Reporte de actualizaciones:');
    console.log(JSON.stringify(updateReport, null, 2));

    console.log('\n✅ Pruebas completadas exitosamente!');

  } catch (error) {
    console.error('❌ Error durante las pruebas:', error);
  } finally {
    // Cerrar conexiones
    await MCPHelpers.closeAll();
  }
}

function generateUpdateReport(results) {
  const report = {
    timestamp: new Date().toISOString(),
    totalPackages: 0,
    packagesWithUpdates: 0,
    packagesSkipped: 0,
    packagesWithErrors: 0,
    recommendations: [],
    summary: {}
  };

  for (const result of results) {
    if (result.content && result.content[0] && result.content[0].text) {
      try {
        const packages = JSON.parse(result.content[0].text);
        
        for (const pkg of packages) {
          report.totalPackages++;
          
          if (pkg.skipped) {
            report.packagesSkipped++;
            if (pkg.skipReason && pkg.skipReason.includes('Failed')) {
              report.packagesWithErrors++;
            }
          } else if (pkg.currentVersion && pkg.latestVersion) {
            const current = parseVersion(pkg.currentVersion);
            const latest = parseVersion(pkg.latestVersion);
            
            if (compareVersions(latest, current) > 0) {
              report.packagesWithUpdates++;
              report.recommendations.push({
                package: pkg.name,
                current: pkg.currentVersion,
                latest: pkg.latestVersion,
                registry: pkg.registry,
                priority: getUpdatePriority(current, latest)
              });
            }
          }
        }
      } catch (error) {
        console.error('Error parsing result:', error);
      }
    }
  }

  // Ordenar recomendaciones por prioridad
  report.recommendations.sort((a, b) => b.priority - a.priority);

  // Generar resumen
  report.summary = {
    updateRate: report.totalPackages > 0 ? (report.packagesWithUpdates / report.totalPackages * 100).toFixed(1) : 0,
    criticalUpdates: report.recommendations.filter(r => r.priority === 'critical').length,
    majorUpdates: report.recommendations.filter(r => r.priority === 'major').length,
    minorUpdates: report.recommendations.filter(r => r.priority === 'minor').length
  };

  return report;
}

function parseVersion(version) {
  const match = version.match(/^(\d+)\.(\d+)\.(\d+)/);
  if (match) {
    return {
      major: parseInt(match[1], 10),
      minor: parseInt(match[2], 10),
      patch: parseInt(match[3], 10)
    };
  }
  return { major: 0, minor: 0, patch: 0 };
}

function compareVersions(v1, v2) {
  if (v1.major !== v2.major) return v1.major - v2.major;
  if (v1.minor !== v2.minor) return v1.minor - v2.minor;
  return v1.patch - v2.patch;
}

function getUpdatePriority(current, latest) {
  if (latest.major > current.major) return 'critical';
  if (latest.minor > current.minor) return 'major';
  if (latest.patch > current.patch) return 'minor';
  return 'none';
}

// Ejecutar pruebas si se llama directamente
if (require.main === module) {
  testPackageVersions().catch(console.error);
}

module.exports = {
  testPackageVersions,
  generateUpdateReport
}; 