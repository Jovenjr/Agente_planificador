const fs = require('fs').promises;
const path = require('path');

class GeneradorRequisitos {
  constructor() {
    this.templateRequisitos = `# Requisitos del Proyecto: {{NOMBRE_PROYECTO}}

## 1. Descripción General
{{DESCRIPCION_GENERAL}}

## 2. Objetivos del Proyecto
{{OBJETIVOS}}

## 3. Funcionalidades Principales
{{FUNCIONALIDADES}}

## 4. Requisitos Técnicos
### 4.1 Tecnologías Frontend
{{TECNOLOGIAS_FRONTEND}}

### 4.2 Tecnologías Backend
{{TECNOLOGIAS_BACKEND}}

### 4.3 Base de Datos
{{BASE_DATOS}}

### 4.4 Infraestructura
{{INFRAESTRUCTURA}}

## 5. Requisitos No Funcionales
{{REQUISITOS_NO_FUNCIONALES}}

## 6. Criterios de Aceptación
{{CRITERIOS_ACEPTACION}}

## 7. Entregables
{{ENTREGABLES}}

---
**Fecha de Creación:** {{FECHA}}
**Versión:** 1.0
`;

    this.templateDiseno = `# Diseño del Proyecto: {{NOMBRE_PROYECTO}}

## 1. Arquitectura del Sistema
{{ARQUITECTURA}}

## 2. Diagrama de Componentes
{{DIAGRAMA_COMPONENTES}}

## 3. Estructura de Base de Datos
{{ESTRUCTURA_DB}}

## 4. APIs y Endpoints
{{APIS_ENDPOINTS}}

## 5. Flujo de Usuario
{{FLUJO_USUARIO}}

## 6. Tecnologías Específicas
{{TECNOLOGIAS_ESPECIFICAS}}

## 7. Consideraciones de Seguridad
{{SEGURIDAD}}

## 8. Plan de Implementación
{{PLAN_IMPLEMENTACION}}

---
**Fecha de Creación:** {{FECHA}}
**Versión:** 1.0
`;
  }

  async generarRequisitos(nombreProyecto, descripcion, objetivos, funcionalidades, tecnologias) {
    const fecha = new Date().toISOString().split('T')[0];
    
    let contenido = this.templateRequisitos
      .replace(/{{NOMBRE_PROYECTO}}/g, nombreProyecto)
      .replace(/{{DESCRIPCION_GENERAL}}/g, descripcion)
      .replace(/{{OBJETIVOS}}/g, objetivos)
      .replace(/{{FUNCIONALIDADES}}/g, funcionalidades)
      .replace(/{{TECNOLOGIAS_FRONTEND}}/g, tecnologias.frontend || 'Por definir')
      .replace(/{{TECNOLOGIAS_BACKEND}}/g, tecnologias.backend || 'Por definir')
      .replace(/{{BASE_DATOS}}/g, tecnologias.database || 'Por definir')
      .replace(/{{INFRAESTRUCTURA}}/g, tecnologias.infrastructure || 'Por definir')
      .replace(/{{REQUISITOS_NO_FUNCIONALES}}/g, '- Rendimiento\n- Escalabilidad\n- Seguridad\n- Usabilidad')
      .replace(/{{CRITERIOS_ACEPTACION}}/g, '- Funcionalidades implementadas\n- Tests pasando\n- Documentación completa')
      .replace(/{{ENTREGABLES}}/g, '- Código fuente\n- Documentación\n- Tests\n- Manual de usuario')
      .replace(/{{FECHA}}/g, fecha);

    const nombreArchivo = `requirements-${nombreProyecto.toLowerCase().replace(/\s+/g, '-')}.md`;
    await fs.writeFile(nombreArchivo, contenido);
    
    return nombreArchivo;
  }

  async generarDiseno(nombreProyecto, arquitectura, tecnologias) {
    const fecha = new Date().toISOString().split('T')[0];
    
    let contenido = this.templateDiseno
      .replace(/{{NOMBRE_PROYECTO}}/g, nombreProyecto)
      .replace(/{{ARQUITECTURA}}/g, arquitectura)
      .replace(/{{DIAGRAMA_COMPONENTES}}/g, '```mermaid\ngraph TD\n  A[Frontend] --> B[API Gateway]\n  B --> C[Backend Services]\n  C --> D[Database]\n```')
      .replace(/{{ESTRUCTURA_DB}}/g, 'Por definir según requisitos')
      .replace(/{{APIS_ENDPOINTS}}/g, 'Por definir según funcionalidades')
      .replace(/{{FLUJO_USUARIO}}/g, 'Por definir según casos de uso')
      .replace(/{{TECNOLOGIAS_ESPECIFICAS}}/g, JSON.stringify(tecnologias, null, 2))
      .replace(/{{SEGURIDAD}}/g, '- Autenticación JWT\n- Validación de entrada\n- HTTPS obligatorio')
      .replace(/{{PLAN_IMPLEMENTACION}}/g, '1. Setup inicial\n2. Desarrollo por fases\n3. Testing\n4. Despliegue')
      .replace(/{{FECHA}}/g, fecha);

    const nombreArchivo = `design-${nombreProyecto.toLowerCase().replace(/\s+/g, '-')}.md`;
    await fs.writeFile(nombreArchivo, contenido);
    
    return nombreArchivo;
  }
}

module.exports = GeneradorRequisitos; 